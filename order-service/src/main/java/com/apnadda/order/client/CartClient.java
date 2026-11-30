package com.apnadda.order.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CartSummaryDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "cart-service", url = "${services.cart.url:http://localhost:8087}", fallbackFactory = CartClientFallbackFactory.class)
public interface CartClient {

    @GetMapping("/api/v1/cart")
    ApiResponse<CartSummaryDto> getCart(@RequestHeader("Authorization") String token);

    @DeleteMapping("/api/v1/cart/clear")
    ApiResponse<Void> clearCart(@RequestHeader("Authorization") String token);
}
