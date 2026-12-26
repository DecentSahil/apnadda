package com.apnadda.cart.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CanonicalProductDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "catalog-service", url = "${services.catalog.url:http://localhost:8084}", fallbackFactory = CatalogClientFallbackFactory.class)
public interface CatalogClient {

    @GetMapping("/api/v1/catalog/products/{id}")
    ApiResponse<CanonicalProductDto> getProductById(@PathVariable("id") UUID id);
}
