package com.apnadda.admin.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.common.enums.SellerStatus;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "seller-service", url = "${services.seller.url:http://localhost:8083}", fallbackFactory = SellerAdminClientFallbackFactory.class)
public interface SellerAdminClient {

    @GetMapping("/api/v1/sellers/admin/pending")
    ApiResponse<List<ShopDto>> getPendingShops();

    @GetMapping("/api/v1/sellers/admin/all")
    ApiResponse<List<ShopDto>> getAllShops();

    @PatchMapping("/api/v1/sellers/admin/{id}/approve")
    ApiResponse<ShopDto> approveShop(@PathVariable("id") UUID id);

    @PatchMapping("/api/v1/sellers/admin/{id}/reject")
    ApiResponse<ShopDto> rejectShop(@PathVariable("id") UUID id, @RequestParam("reason") String reason);

    @PatchMapping("/api/v1/sellers/admin/{id}/status")
    ApiResponse<ShopDto> updateStatus(@PathVariable("id") UUID id, @RequestParam("status") SellerStatus status);
}
