package com.apnadda.discovery.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CanonicalProductDto;
import com.apnadda.common.dto.PageResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

import java.util.Collections;

@Slf4j
@Component
public class CatalogClientFallbackFactory implements FallbackFactory<CatalogClient> {

    @Override
    public CatalogClient create(Throwable cause) {
        return new CatalogClient() {
            @Override
            public ApiResponse<CanonicalProductDto> getProductById(UUID id) {
                log.warn("Fallback triggered for CatalogClient.getProductById({}): {}", id, cause.getMessage());
                return ApiResponse.error("Catalog service temporarily unavailable");
            }

            @Override
            public ApiResponse<PageResponse<CanonicalProductDto>> getProducts(
                    String query, String category, String brand, int page, int size) {
                log.warn("Fallback triggered for CatalogClient.getProducts(): {}", cause.getMessage());
                PageResponse<CanonicalProductDto> empty = new PageResponse<>(
                        Collections.emptyList(), page, size, 0L, 0, true);
                return ApiResponse.success("Fallback: catalog service temporarily unavailable", empty);
            }
        };
    }
}
