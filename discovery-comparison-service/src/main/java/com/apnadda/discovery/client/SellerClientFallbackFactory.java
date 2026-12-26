package com.apnadda.discovery.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Slf4j
@Component
public class SellerClientFallbackFactory implements FallbackFactory<SellerClient> {

    @Override
    public SellerClient create(Throwable cause) {
        return new SellerClient() {
            @Override
            public ApiResponse<ShopDto> getShopById(UUID id, Double lat, Double lng) {
                log.warn("Fallback triggered for SellerClient.getShopById({}): {}", id, cause.getMessage());
                return ApiResponse.error("Seller service temporarily unavailable");
            }

            @Override
            public ApiResponse<List<ShopDto>> getShops(
                    String category, String postalCode, Double lat, Double lng, Double radiusKm) {
                log.warn("Fallback triggered for SellerClient.getShops(): {}", cause.getMessage());
                return ApiResponse.success("Fallback: seller service temporarily unavailable", Collections.emptyList());
            }
        };
    }
}
