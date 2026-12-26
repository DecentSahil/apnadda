package com.apnadda.discovery.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "seller-service", url = "${services.seller.url:http://localhost:8083}", fallbackFactory = SellerClientFallbackFactory.class)
public interface SellerClient {

    @GetMapping("/api/v1/sellers/shops/{id}")
    ApiResponse<ShopDto> getShopById(
            @PathVariable("id") UUID id,
            @RequestParam(value = "lat", required = false) Double lat,
            @RequestParam(value = "lng", required = false) Double lng
    );

    @GetMapping("/api/v1/sellers/shops")
    ApiResponse<List<ShopDto>> getShops(
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "postalCode", required = false) String postalCode,
            @RequestParam(value = "lat", required = false) Double lat,
            @RequestParam(value = "lng", required = false) Double lng,
            @RequestParam(value = "radiusKm", required = false) Double radiusKm
    );
}
