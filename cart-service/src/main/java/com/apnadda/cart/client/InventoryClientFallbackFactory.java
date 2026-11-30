package com.apnadda.cart.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.SellerListingDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class InventoryClientFallbackFactory implements FallbackFactory<InventoryClient> {

    @Override
    public InventoryClient create(Throwable cause) {
        return id -> {
            log.warn("Fallback triggered for cart InventoryClient.getListingById({}): {}", id, cause.getMessage());
            return ApiResponse.error("Inventory service temporarily unavailable");
        };
    }
}
