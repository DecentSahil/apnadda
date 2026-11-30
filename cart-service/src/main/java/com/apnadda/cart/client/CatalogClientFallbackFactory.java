package com.apnadda.cart.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CanonicalProductDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class CatalogClientFallbackFactory implements FallbackFactory<CatalogClient> {

    @Override
    public CatalogClient create(Throwable cause) {
        return id -> {
            log.warn("Fallback triggered for cart CatalogClient.getProductById({}): {}", id, cause.getMessage());
            return ApiResponse.error("Catalog service temporarily unavailable");
        };
    }
}
