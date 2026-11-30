package com.apnadda.discovery.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.SellerListingDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "inventory-service", url = "${services.inventory.url:http://localhost:8085}", fallbackFactory = InventoryClientFallbackFactory.class)
public interface InventoryClient {

    @GetMapping("/api/v1/inventory/listings/product/{canonicalProductId}")
    ApiResponse<List<SellerListingDto>> getProductListings(@PathVariable("canonicalProductId") Long canonicalProductId);

    @GetMapping("/api/v1/inventory/listings/{id}")
    ApiResponse<SellerListingDto> getListingById(@PathVariable("id") Long id);
}
