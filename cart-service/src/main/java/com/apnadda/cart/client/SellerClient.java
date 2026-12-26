package com.apnadda.cart.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "seller-service", url = "${services.seller.url:http://localhost:8083}", fallbackFactory = SellerClientFallbackFactory.class)
public interface SellerClient {

    @GetMapping("/api/v1/sellers/shops/{id}")
    ApiResponse<ShopDto> getShopById(@PathVariable("id") UUID id);
}
