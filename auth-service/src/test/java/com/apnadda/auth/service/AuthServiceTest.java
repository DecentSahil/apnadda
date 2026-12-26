package com.apnadda.auth.service;

import com.apnadda.auth.dto.AuthResponse;
import com.apnadda.auth.dto.LoginRequest;
import com.apnadda.auth.dto.RegisterRequest;
import com.apnadda.auth.entity.RefreshToken;
import com.apnadda.auth.entity.User;
import com.apnadda.auth.repository.RefreshTokenRepository;
import com.apnadda.auth.repository.UserRepository;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.UnauthorizedException;
import com.apnadda.common.security.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtils jwtUtils;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;
    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        sampleUser = User.builder()
                .id(userId)
                .email("customer@apnadda.com")
                .password("encodedPass")
                .fullName("Rahul Sharma")
                .phone("9876543210")
                .role(Role.CUSTOMER)
                .active(true)
                .build();
    }

    @Test
    void register_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("customer@apnadda.com");
        req.setPassword("Secret@123");
        req.setFullName("Rahul Sharma");
        req.setRole(Role.CUSTOMER);

        when(userRepository.existsByEmail("customer@apnadda.com")).thenReturn(false);
        when(passwordEncoder.encode("Secret@123")).thenReturn("encodedPass");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(jwtUtils.generateToken(eq(userId), eq("customer@apnadda.com"), eq(Role.CUSTOMER))).thenReturn("mockJwtToken");

        AuthResponse resp = authService.register(req);

        assertNotNull(resp);
        assertEquals("mockJwtToken", resp.getToken());
        assertNotNull(resp.getRefreshToken());
        assertEquals("Rahul Sharma", resp.getUser().getFullName());
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    void register_DisallowAdminRole() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("fakeadmin@apnadda.com");
        req.setPassword("Secret@123");
        req.setRole(Role.ADMIN);

        assertThrows(BadRequestException.class, () -> authService.register(req));
    }

    @Test
    void login_Success() {
        LoginRequest req = new LoginRequest();
        req.setEmail("customer@apnadda.com");
        req.setPassword("Secret@123");

        when(userRepository.findByEmail("customer@apnadda.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("Secret@123", "encodedPass")).thenReturn(true);
        when(jwtUtils.generateToken(eq(userId), eq("customer@apnadda.com"), eq(Role.CUSTOMER))).thenReturn("mockJwtToken");

        AuthResponse resp = authService.login(req);

        assertNotNull(resp);
        assertEquals("mockJwtToken", resp.getToken());
        assertNotNull(resp.getRefreshToken());
    }

    @Test
    void login_InvalidPassword_ThrowsUnauthorized() {
        LoginRequest req = new LoginRequest();
        req.setEmail("customer@apnadda.com");
        req.setPassword("WrongPassword");

        when(userRepository.findByEmail("customer@apnadda.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("WrongPassword", "encodedPass")).thenReturn(false);

        assertThrows(UnauthorizedException.class, () -> authService.login(req));
    }

    @Test
    void refresh_Success_RotatesToken() {
        RefreshToken existing = RefreshToken.builder()
                .id(UUID.randomUUID())
                .tokenHash("ignored")
                .user(sampleUser)
                .expiresAt(java.time.LocalDateTime.now().plusDays(1))
                .revoked(false)
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(existing));
        when(jwtUtils.generateToken(eq(userId), eq("customer@apnadda.com"), eq(Role.CUSTOMER))).thenReturn("newAccessJwt");

        AuthResponse resp = authService.refresh("raw-refresh-token");

        assertNotNull(resp);
        assertEquals("newAccessJwt", resp.getToken());
        assertNotNull(resp.getRefreshToken());
        assertTrue(existing.isRevoked());
        verify(refreshTokenRepository, times(2)).save(any(RefreshToken.class));
    }

    @Test
    void refresh_RevokedToken_RevokesAllAndThrows() {
        RefreshToken revoked = RefreshToken.builder()
                .id(UUID.randomUUID())
                .tokenHash("ignored")
                .user(sampleUser)
                .expiresAt(java.time.LocalDateTime.now().plusDays(1))
                .revoked(true)
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(revoked));

        assertThrows(UnauthorizedException.class, () -> authService.refresh("reused-token"));
        verify(refreshTokenRepository).revokeAllByUserId(userId);
    }

    @Test
    void refresh_ExpiredToken_ThrowsUnauthorized() {
        RefreshToken expired = RefreshToken.builder()
                .id(UUID.randomUUID())
                .tokenHash("ignored")
                .user(sampleUser)
                .expiresAt(java.time.LocalDateTime.now().minusMinutes(5))
                .revoked(false)
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(expired));

        assertThrows(UnauthorizedException.class, () -> authService.refresh("expired-token"));
        assertTrue(expired.isRevoked());
    }

    @Test
    void logout_RevokesToken() {
        RefreshToken active = RefreshToken.builder()
                .id(UUID.randomUUID())
                .tokenHash("ignored")
                .user(sampleUser)
                .expiresAt(java.time.LocalDateTime.now().plusDays(1))
                .revoked(false)
                .build();

        when(refreshTokenRepository.findByTokenHash(anyString())).thenReturn(Optional.of(active));

        authService.logout("raw-token");

        assertTrue(active.isRevoked());
        verify(refreshTokenRepository).save(active);
    }
}
