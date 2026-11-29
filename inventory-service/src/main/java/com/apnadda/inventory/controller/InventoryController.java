package com.apnadda.inventory.controller;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.SellerListingDto;
import com.apnadda.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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
            @RequestBody SellerListingDto dto,
            @RequestParam Long shopId) {
        SellerListingDto created = inventoryService.createListing(dto, shopId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Listing created", created));
    }

    @PutMapping("/listings/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<SellerListingDto>> updateListing(
            @PathVariable Long id,
            @RequestBody SellerListingDto dto,
            @RequestParam Long shopId) {
        SellerListingDto updated = inventoryService.updateListing(id, dto, shopId);
        return ResponseEntity.ok(ApiResponse.success("Listing updated", updated));
    }

    @PatchMapping("/listings/{id}/stock")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<SellerListingDto>> updateStock(
            @PathVariable Long id,
            @RequestParam int stock,
            @RequestParam Long shopId) {
        SellerListingDto updated = inventoryService.updateStock(id, stock, shopId);
        return ResponseEntity.ok(ApiResponse.success("Stock updated", updated));
    }

    @GetMapping("/listings/shop/{shopId}")
    public ResponseEntity<ApiResponse<List<SellerListingDto>>> getShopListings(@PathVariable Long shopId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getShopListings(shopId)));
    }

    @GetMapping("/listings/product/{canonicalProductId}")
    public ResponseEntity<ApiResponse<List<SellerListingDto>>> getProductListings(@PathVariable Long canonicalProductId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getActiveListingsForCanonicalProduct(canonicalProductId)));
    }

    @GetMapping("/listings/{id}")
    public ResponseEntity<ApiResponse<SellerListingDto>> getListingById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getListingById(id)));
    }

    @PostMapping("/listings/{id}/reserve")
    public ResponseEntity<ApiResponse<Boolean>> reserveStock(@PathVariable Long id, @RequestParam int quantity) {
        boolean reserved = inventoryService.reserveStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success(reserved));
    }

    @PostMapping("/listings/{id}/release")
    public ResponseEntity<ApiResponse<Void>> releaseStock(@PathVariable Long id, @RequestParam int quantity) {
        inventoryService.releaseStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock released", null));
    }

    @PostMapping("/listings/{id}/commit")
    public ResponseEntity<ApiResponse<Void>> commitStock(@PathVariable Long id, @RequestParam int quantity) {
        inventoryService.commitStock(id, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock committed", null));
    }
}
