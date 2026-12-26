package com.apnadda.discovery.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.SellerListingDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Slf4j
@Component
public class InventoryClientFallbackFactory implements FallbackFactory<InventoryClient> {

    @Override
    public InventoryClient create(Throwable cause) {
        return new InventoryClient() {
            @Override
            public ApiResponse<List<SellerListingDto>> getProductListings(UUID canonicalProductId) {
                log.warn("Fallback triggered for InventoryClient.getProductListings({}): {}", canonicalProductId, cause.getMessage());
                return ApiResponse.success("Fallback: inventory service temporarily unavailable", Collections.emptyList());
            }

            @Override
            public ApiResponse<SellerListingDto> getListingById(UUID id) {
                log.warn("Fallback triggered for InventoryClient.getListingById({}): {}", id, cause.getMessage());
                return ApiResponse.error("Inventory service temporarily unavailable");
            }
        };
    }
}
