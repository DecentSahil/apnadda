package com.apnadda.admin.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CanonicalProductDto;
import com.apnadda.common.dto.PageResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "catalog-service", url = "${services.catalog.url:http://localhost:8084}", fallbackFactory = CatalogAdminClientFallbackFactory.class)
public interface CatalogAdminClient {

    @GetMapping("/api/v1/catalog/products")
    ApiResponse<PageResponse<CanonicalProductDto>> getProducts(
            @RequestParam(value = "query", required = false) String query,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "brand", required = false) String brand,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size
    );

    @PostMapping("/api/v1/catalog/products")
    ApiResponse<CanonicalProductDto> createProduct(@RequestBody CanonicalProductDto dto);

    @PutMapping("/api/v1/catalog/products/{id}")
    ApiResponse<CanonicalProductDto> updateProduct(@PathVariable("id") UUID id, @RequestBody CanonicalProductDto dto);
}
