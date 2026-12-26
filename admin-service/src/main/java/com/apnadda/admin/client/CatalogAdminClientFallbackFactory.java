package com.apnadda.admin.client;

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
public class CatalogAdminClientFallbackFactory implements FallbackFactory<CatalogAdminClient> {

    @Override
    public CatalogAdminClient create(Throwable cause) {
        return new CatalogAdminClient() {
            @Override
            public ApiResponse<PageResponse<CanonicalProductDto>> getProducts(
                    String query, String category, String brand, int page, int size) {
                log.warn("Fallback triggered for admin CatalogAdminClient.getProducts(): {}", cause.getMessage());
                PageResponse<CanonicalProductDto> empty = new PageResponse<>(
                        Collections.emptyList(), page, size, 0L, 0, true);
                return ApiResponse.success("Fallback: catalog service temporarily unavailable", empty);
            }

            @Override
            public ApiResponse<CanonicalProductDto> createProduct(CanonicalProductDto dto) {
                log.warn("Fallback triggered for admin CatalogAdminClient.createProduct(): {}", cause.getMessage());
                return ApiResponse.error("Catalog service temporarily unavailable");
            }

            @Override
            public ApiResponse<CanonicalProductDto> updateProduct(UUID id, CanonicalProductDto dto) {
                log.warn("Fallback triggered for admin CatalogAdminClient.updateProduct({}): {}", id, cause.getMessage());
                return ApiResponse.error("Catalog service temporarily unavailable");
            }
        };
    }
}
