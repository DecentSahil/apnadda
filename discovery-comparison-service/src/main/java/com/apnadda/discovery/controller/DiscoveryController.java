package com.apnadda.discovery.controller;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.PriceComparisonResultDto;
import com.apnadda.common.dto.ProductSearchHighlightDto;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.discovery.client.SellerClient;
import com.apnadda.discovery.service.ComparisonEngineService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/discovery")
@RequiredArgsConstructor
public class DiscoveryController {

    private final ComparisonEngineService comparisonService;
    private final SellerClient sellerClient;

    @GetMapping("/compare/{canonicalProductId}")
    public ResponseEntity<ApiResponse<PriceComparisonResultDto>> compareProduct(
            @PathVariable UUID canonicalProductId,
            @RequestParam(required = false) UUID variantId,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) String postalCode,
            @RequestParam(required = false, defaultValue = "15.0") Double radiusKm,
            @RequestParam(required = false, defaultValue = "LOWEST_PRICE") String sortBy) {

        PriceComparisonResultDto result = comparisonService.compareOffers(
                canonicalProductId, variantId, lat, lng, postalCode, radiusKm, sortBy
        );
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ProductSearchHighlightDto>>> searchProducts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) String postalCode,
            @RequestParam(required = false, defaultValue = "15.0") Double radiusKm,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        List<ProductSearchHighlightDto> results = comparisonService.searchCanonicalWithPriceHighlights(
                query, category, brand, lat, lng, postalCode, radiusKm, page, size
        );
        return ResponseEntity.ok(ApiResponse.success(results));
    }

    @GetMapping("/nearby-shops")
    public ResponseEntity<ApiResponse<List<ShopDto>>> getNearbyShops(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String postalCode,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false, defaultValue = "15.0") Double radiusKm) {

        return ResponseEntity.ok(sellerClient.getShops(category, postalCode, lat, lng, radiusKm));
    }
}
