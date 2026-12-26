package com.apnadda.seller.controller;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.common.enums.SellerStatus;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.seller.service.SellerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sellers")
@RequiredArgsConstructor
public class SellerController {

    private final SellerService sellerService;

    @GetMapping("/shop/me")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<ShopDto>> getMyShop(@AuthenticationPrincipal UserPrincipal principal) {
        ShopDto shop = sellerService.getMyShop(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(shop));
    }

    @PostMapping("/shop")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<ShopDto>> createOrUpdateShop(@AuthenticationPrincipal UserPrincipal principal,
                                                                   @RequestBody ShopDto shopDto) {
        ShopDto saved = sellerService.createOrUpdateMyShop(principal.getId(), shopDto);
        return ResponseEntity.ok(ApiResponse.success("Shop profile saved successfully", saved));
    }

    @PostMapping("/shop/me/submit-verification")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<ShopDto>> submitForVerification(@AuthenticationPrincipal UserPrincipal principal) {
        ShopDto submitted = sellerService.submitForVerification(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Shop submitted for admin verification", submitted));
    }

    @GetMapping("/shops/{id}")
    public ResponseEntity<ApiResponse<ShopDto>> getShopById(@PathVariable UUID id,
                                                            @RequestParam(required = false) Double lat,
                                                            @RequestParam(required = false) Double lng) {
        ShopDto shop = sellerService.getShopById(id, lat, lng);
        return ResponseEntity.ok(ApiResponse.success(shop));
    }

    @GetMapping("/shops")
    public ResponseEntity<ApiResponse<List<ShopDto>>> getShops(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String postalCode,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false, defaultValue = "15.0") Double radiusKm) {
        List<ShopDto> shops = sellerService.getPublicShops(category, postalCode, lat, lng, radiusKm);
        return ResponseEntity.ok(ApiResponse.success(shops));
    }

    @GetMapping("/admin/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ShopDto>>> getPendingShops() {
        return ResponseEntity.ok(ApiResponse.success(sellerService.getPendingShops()));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ShopDto>>> getAllShopsAdmin() {
        return ResponseEntity.ok(ApiResponse.success(sellerService.getAllShopsForAdmin()));
    }

    @PatchMapping("/admin/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ShopDto>> approveShop(@PathVariable UUID id) {
        ShopDto approved = sellerService.adminApproveShop(id);
        return ResponseEntity.ok(ApiResponse.success("Shop approved and activated", approved));
    }

    @PatchMapping("/admin/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ShopDto>> rejectShop(@PathVariable UUID id,
                                                           @RequestParam(defaultValue = "Documentation incomplete or invalid") String reason) {
        ShopDto rejected = sellerService.adminRejectShop(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Shop rejected", rejected));
    }

    @PatchMapping("/admin/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ShopDto>> updateStatus(@PathVariable UUID id,
                                                             @RequestParam SellerStatus status) {
        ShopDto updated = sellerService.adminUpdateStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Shop status updated", updated));
    }
}
