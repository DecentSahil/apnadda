package com.apnadda.order.client;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "inventory-service", url = "${services.inventory.url:http://localhost:8085}", fallbackFactory = InventoryClientFallbackFactory.class)
public interface InventoryClient {

    @PostMapping("/api/v1/inventory/listings/{id}/reserve")
    ApiResponse<Boolean> reserveStock(@RequestHeader("Authorization") String token, @PathVariable("id") UUID id, @RequestParam("quantity") int quantity);

    @PostMapping("/api/v1/inventory/listings/{id}/release")
    ApiResponse<Void> releaseStock(@RequestHeader("Authorization") String token, @PathVariable("id") UUID id, @RequestParam("quantity") int quantity);

    @PostMapping("/api/v1/inventory/listings/{id}/commit")
    ApiResponse<Void> commitStock(@RequestHeader("Authorization") String token, @PathVariable("id") UUID id, @RequestParam("quantity") int quantity);

    @PostMapping("/api/v1/inventory/listings/{id}/restore")
    ApiResponse<Void> restoreStock(@RequestHeader("Authorization") String token, @PathVariable("id") UUID id, @RequestParam("quantity") int quantity);
}
