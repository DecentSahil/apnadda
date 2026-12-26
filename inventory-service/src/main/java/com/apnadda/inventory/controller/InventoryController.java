package com.apnadda.inventory.controller;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.SellerListingDto;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping("/listings")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<SellerListingDto>> createListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody SellerListingDto dto,
            @RequestParam UUID shopId) {
        SellerListingDto created = inventoryService.createListing(dto, shopId, principal);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Listing created", created));
    }

    @PutMapping("/listings/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<SellerListingDto>> updateListing(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody SellerListingDto dto,
            @RequestParam UUID shopId) {
        SellerListingDto updated = inventoryService.updateListing(id, dto, shopId, principal);
        return ResponseEntity.ok(ApiResponse.success("Listing updated", updated));
    }

    @PatchMapping("/listings/{id}/stock")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<SellerListingDto>> updateStock(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestParam int stock,
            @RequestParam UUID shopId) {
        SellerListingDto updated = inventoryService.updateStock(id, stock, shopId, principal);
        return ResponseEntity.ok(ApiResponse.success("Stock updated", updated));
    }

    @GetMapping("/listings/shop/{shopId}")
    public ResponseEntity<ApiResponse<List<SellerListingDto>>> getShopListings(@PathVariable UUID shopId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getShopListings(shopId)));
    }

    @GetMapping("/listings/product/{canonicalProductId}")
    public ResponseEntity<ApiResponse<List<SellerListingDto>>> getProductListings(@PathVariable UUID canonicalProductId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getActiveListingsForCanonicalProduct(canonicalProductId)));
    }

    @GetMapping("/listings/{id}")
    public ResponseEntity<ApiResponse<SellerListingDto>> getListingById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getListingById(id)));
    }

    @PostMapping("/listings/{id}/reserve")
    public ResponseEntity<ApiResponse<Boolean>> reserveStock(@PathVariable UUID id, @RequestParam int quantity) {
        boolean reserved = inventoryService.reserveStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(reserved));
    }

    @PostMapping("/listings/{id}/release")
    public ResponseEntity<ApiResponse<Void>> releaseStock(@PathVariable UUID id, @RequestParam int quantity) {
        inventoryService.releaseStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock released", null));
    }

    @PostMapping("/listings/{id}/commit")
    public ResponseEntity<ApiResponse<Void>> commitStock(@PathVariable UUID id, @RequestParam int quantity) {
        inventoryService.commitStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock committed", null));
    }

    @PostMapping("/listings/{id}/restore")
    public ResponseEntity<ApiResponse<Void>> restoreStock(@PathVariable UUID id, @RequestParam int quantity) {
        inventoryService.restoreStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock restored", null));
    }
}
