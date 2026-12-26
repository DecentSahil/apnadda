package com.apnadda.admin.controller;

import java.util.UUID;
import com.apnadda.admin.entity.AuditLog;
import com.apnadda.admin.service.AdminService;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.common.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOverview() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getOverviewMetrics()));
    }

    @GetMapping("/sellers/pending")
    public ResponseEntity<ApiResponse<List<ShopDto>>> getPendingSellers() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getPendingSellers()));
    }

    @GetMapping("/sellers/all")
    public ResponseEntity<ApiResponse<List<ShopDto>>> getAllSellers() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllSellers()));
    }

    @PatchMapping("/sellers/{shopId}/approve")
    public ResponseEntity<ApiResponse<ShopDto>> approveSeller(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID shopId) {
        ShopDto approved = adminService.approveSeller(principal.getId(), principal.getUsername(), shopId);
        return ResponseEntity.ok(ApiResponse.success("Seller approved successfully", approved));
    }

    @PatchMapping("/sellers/{shopId}/reject")
    public ResponseEntity<ApiResponse<ShopDto>> rejectSeller(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID shopId,
            @RequestParam(defaultValue = "Documentation or shop address could not be verified") String reason) {
        ShopDto rejected = adminService.rejectSeller(principal.getId(), principal.getUsername(), shopId, reason);
        return ResponseEntity.ok(ApiResponse.success("Seller rejected", rejected));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAuditLogs()));
    }
}
