package com.apnadda.order.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class InventoryClientFallbackFactory implements FallbackFactory<InventoryClient> {

    @Override
    public InventoryClient create(Throwable cause) {
        return new InventoryClient() {
            @Override
            public ApiResponse<Boolean> reserveStock(String token, UUID id, int quantity) {
                log.warn("Fallback triggered for order InventoryClient.reserveStock({}): {}", id, cause.getMessage());
                return ApiResponse.<Boolean>builder()
                        .success(false)
                        .message("Inventory service temporarily unavailable")
                        .data(false)
                        .build();
            }

            @Override
            public ApiResponse<Void> releaseStock(String token, UUID id, int quantity) {
                log.warn("Fallback triggered for order InventoryClient.releaseStock({}): {}", id, cause.getMessage());
                return ApiResponse.error("Inventory service temporarily unavailable");
            }

            @Override
            public ApiResponse<Void> commitStock(String token, UUID id, int quantity) {
                log.warn("Fallback triggered for order InventoryClient.commitStock({}): {}", id, cause.getMessage());
                return ApiResponse.error("Inventory service temporarily unavailable");
            }

            @Override
            public ApiResponse<Void> restoreStock(String token, UUID id, int quantity) {
                log.warn("Fallback triggered for order InventoryClient.restoreStock({}): {}", id, cause.getMessage());
                return ApiResponse.error("Inventory service temporarily unavailable");
            }
        };
    }
}
