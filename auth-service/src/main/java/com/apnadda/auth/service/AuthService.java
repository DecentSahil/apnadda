package com.apnadda.auth.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import com.apnadda.auth.dto.AuthResponse;
import com.apnadda.auth.dto.LoginRequest;
import com.apnadda.auth.dto.RegisterRequest;
import com.apnadda.auth.entity.RefreshToken;
import com.apnadda.auth.entity.User;
import com.apnadda.auth.repository.RefreshTokenRepository;
import com.apnadda.auth.repository.UserRepository;
import com.apnadda.common.dto.UserDto;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.common.exception.UnauthorizedException;
import com.apnadda.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    @Value("${app.seed.enabled:false}")
    private boolean seedEnabled;

    @Value("${jwt.refresh-expiration-ms:604800000}")
    private long refreshExpirationMs = 604800000L;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("Email is already registered: " + normalizedEmail);
        }

        Role assignedRole = request.getRole() != null ? request.getRole() : Role.CUSTOMER;
        if (assignedRole == Role.ADMIN) {
            throw new BadRequestException("Public registration as ADMIN is not permitted.");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(request.getPhone())
                .role(assignedRole)
                .active(true)
                .build();

        User savedUser;
        try {
            savedUser = userRepository.save(user);
        } catch (DataIntegrityViolationException ex) {
            throw new BadRequestException("Email is already registered: " + normalizedEmail);
        }
        String token = jwtUtils.generateToken(savedUser.getId(), savedUser.getEmail(), savedUser.getRole());
        String refreshToken = createRefreshToken(savedUser);
        return AuthResponse.builder()
                .token(token)
                .refreshToken(refreshToken)
                .user(mapToDto(savedUser))
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        if (!user.isActive()) {
            throw new UnauthorizedException("Account is deactivated. Please contact support.");
        }

        String token = jwtUtils.generateToken(user.getId(), user.getEmail(), user.getRole());
        String refreshToken = createRefreshToken(user);
        return AuthResponse.builder()
                .token(token)
                .refreshToken(refreshToken)
                .user(mapToDto(user))
                .build();
    }

    @Transactional(noRollbackFor = UnauthorizedException.class)
    public AuthResponse refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new UnauthorizedException("Refresh token is required");
        }

        String hash = hashToken(rawRefreshToken.trim());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        User user = existing.getUser();
        if (existing.isRevoked()) {
            // Token reuse detected: revoke all active refresh tokens for this user
            refreshTokenRepository.revokeAllByUserId(user.getId());
            throw new UnauthorizedException("Refresh token has been revoked");
        }

        if (existing.getExpiresAt().isBefore(LocalDateTime.now())) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Refresh token has expired");
        }

        if (!user.isActive()) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Account is deactivated. Please contact support.");
        }

        existing.setRevoked(true);
        refreshTokenRepository.save(existing);

        String newAccessToken = jwtUtils.generateToken(user.getId(), user.getEmail(), user.getRole());
        String newRefreshToken = createRefreshToken(user);

        return AuthResponse.builder()
                .token(newAccessToken)
                .refreshToken(newRefreshToken)
                .user(mapToDto(user))
                .build();
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        String hash = hashToken(rawRefreshToken.trim());
        refreshTokenRepository.findByTokenHash(hash).ifPresent(rt -> {
            rt.setRevoked(true);
            refreshTokenRepository.save(rt);
        });
    }

    private String createRefreshToken(User user) {
        byte[] bytes = new byte[48];
        SECURE_RANDOM.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken entity = RefreshToken.builder()
                .tokenHash(hashToken(rawToken))
                .user(user)
                .expiresAt(LocalDateTime.now().plus(refreshExpirationMs, ChronoUnit.MILLIS))
                .revoked(false)
                .build();
        refreshTokenRepository.save(entity);
        return rawToken;
    }

    private String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }

    public UserDto getMe(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return mapToDto(user);
    }

    @Transactional
    public UserDto seedAdminIfAbsent(String adminEmail, String adminPassword, String adminName) {
        if (!seedEnabled) {
            throw new ForbiddenException("Admin seeding endpoint is disabled in this environment.");
        }

        if (userRepository.countByRole(Role.ADMIN) > 0) {
            throw new ForbiddenException("An admin account already exists.");
        }

        User admin = User.builder()
                .email(adminEmail.toLowerCase().trim())
                .password(passwordEncoder.encode(adminPassword))
                .fullName(adminName.trim())
                .phone("9999999999")
                .role(Role.ADMIN)
                .active(true)
                .build();
        User savedAdmin = userRepository.save(admin);
        return mapToDto(savedAdmin);
    }

    private UserDto mapToDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .role(user.getRole())
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
