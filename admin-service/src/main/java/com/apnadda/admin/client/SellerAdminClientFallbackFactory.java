package com.apnadda.admin.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.common.enums.SellerStatus;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Slf4j
@Component
public class SellerAdminClientFallbackFactory implements FallbackFactory<SellerAdminClient> {

    @Override
    public SellerAdminClient create(Throwable cause) {
        return new SellerAdminClient() {
            @Override
            public ApiResponse<List<ShopDto>> getPendingShops() {
                log.warn("Fallback triggered for admin SellerAdminClient.getPendingShops(): {}", cause.getMessage());
                return ApiResponse.success("Fallback: seller service temporarily unavailable", Collections.emptyList());
            }

            @Override
            public ApiResponse<List<ShopDto>> getAllShops() {
                log.warn("Fallback triggered for admin SellerAdminClient.getAllShops(): {}", cause.getMessage());
                return ApiResponse.success("Fallback: seller service temporarily unavailable", Collections.emptyList());
            }

            @Override
            public ApiResponse<ShopDto> approveShop(UUID id) {
                log.warn("Fallback triggered for admin SellerAdminClient.approveShop({}): {}", id, cause.getMessage());
                return ApiResponse.error("Seller service temporarily unavailable");
            }

            @Override
            public ApiResponse<ShopDto> rejectShop(UUID id, String reason) {
                log.warn("Fallback triggered for admin SellerAdminClient.rejectShop({}): {}", id, cause.getMessage());
                return ApiResponse.error("Seller service temporarily unavailable");
            }

            @Override
            public ApiResponse<ShopDto> updateStatus(UUID id, SellerStatus status) {
                log.warn("Fallback triggered for admin SellerAdminClient.updateStatus({}): {}", id, cause.getMessage());
                return ApiResponse.error("Seller service temporarily unavailable");
            }
        };
    }
}
