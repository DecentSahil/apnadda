package com.apnadda.discovery.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CanonicalProductDto;
import com.apnadda.common.dto.PageResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "catalog-service", url = "${services.catalog.url:http://localhost:8084}", fallbackFactory = CatalogClientFallbackFactory.class)
public interface CatalogClient {

    @GetMapping("/api/v1/catalog/products/{id}")
    ApiResponse<CanonicalProductDto> getProductById(@PathVariable("id") UUID id);

    @GetMapping("/api/v1/catalog/products")
    ApiResponse<PageResponse<CanonicalProductDto>> getProducts(
            @RequestParam(value = "query", required = false) String query,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "brand", required = false) String brand,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size
    );
}
