package com.apnadda.cart.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class SellerClientFallbackFactory implements FallbackFactory<SellerClient> {

    @Override
    public SellerClient create(Throwable cause) {
        return id -> {
            log.warn("Fallback triggered for cart SellerClient.getShopById({}): {}", id, cause.getMessage());
            return ApiResponse.error("Seller service temporarily unavailable");
        };
    }
}
