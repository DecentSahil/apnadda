package com.apnadda.auth.controller;

import com.apnadda.auth.dto.AuthResponse;
import com.apnadda.auth.dto.LoginRequest;
import com.apnadda.auth.dto.RegisterRequest;
import com.apnadda.auth.service.AuthService;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.UserDto;
import com.apnadda.common.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Registration successful", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDto>> getMe(@AuthenticationPrincipal UserPrincipal principal) {
        UserDto userDto = authService.getMe(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(userDto));
    }

    @PostMapping("/seed-admin")
    public ResponseEntity<ApiResponse<UserDto>> seedAdmin(
            @RequestParam(defaultValue = "admin@example.test") String email,
            @RequestParam(defaultValue = "Admin@123") String password,
            @RequestParam(defaultValue = "ApnaDda Super Admin") String name) {
        UserDto admin = authService.seedAdminIfAbsent(email, password, name);
        return ResponseEntity.ok(ApiResponse.success("Admin ensured", admin));
    }
}
