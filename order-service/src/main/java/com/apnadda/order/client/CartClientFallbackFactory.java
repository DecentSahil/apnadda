package com.apnadda.order.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CartSummaryDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class CartClientFallbackFactory implements FallbackFactory<CartClient> {

    @Override
    public CartClient create(Throwable cause) {
        return new CartClient() {
            @Override
            public ApiResponse<CartSummaryDto> getCart(String token) {
                log.warn("Fallback triggered for order CartClient.getCart(): {}", cause.getMessage());
                return ApiResponse.error("Cart service temporarily unavailable");
            }

            @Override
            public ApiResponse<Void> clearCart(String token) {
                log.warn("Fallback triggered for order CartClient.clearCart(): {}", cause.getMessage());
                return ApiResponse.error("Cart service temporarily unavailable");
            }
        };
    }
}
