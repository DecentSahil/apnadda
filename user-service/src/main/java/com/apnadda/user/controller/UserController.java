package com.apnadda.user.controller;

import java.util.UUID;
import com.apnadda.common.dto.AddressDto;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.user.entity.UserProfile;
import com.apnadda.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        UserProfile profile = userService.getOrCreateProfile(principal.getId(), principal.getUsername(), "");
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> updateProfile(@AuthenticationPrincipal UserPrincipal principal,
                                                                 @RequestBody UserProfile updateRequest) {
        UserProfile updated = userService.updateProfile(principal.getId(), principal.getUsername(), updateRequest);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<AddressDto>>> getAddresses(@AuthenticationPrincipal UserPrincipal principal) {
        List<AddressDto> addresses = userService.getUserAddresses(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(addresses));
    }

    @GetMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<AddressDto>> getAddressById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        AddressDto address = userService.getAddressById(id, principal.getId(), principal.getRole());
        return ResponseEntity.ok(ApiResponse.success(address));
    }

    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<AddressDto>> addAddress(@AuthenticationPrincipal UserPrincipal principal,
                                                              @Valid @RequestBody AddressDto addressDto) {
        AddressDto created = userService.addAddress(principal.getId(), addressDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Address added", created));
    }

    @PatchMapping("/addresses/{id}/default")
    public ResponseEntity<ApiResponse<AddressDto>> setDefaultAddress(@AuthenticationPrincipal UserPrincipal principal,
                                                                     @PathVariable UUID id) {
        AddressDto updated = userService.setDefaultAddress(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Default address updated", updated));
    }

    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@AuthenticationPrincipal UserPrincipal principal,
                                                           @PathVariable UUID id) {
        userService.deleteAddress(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Address deleted successfully", null));
    }
}
