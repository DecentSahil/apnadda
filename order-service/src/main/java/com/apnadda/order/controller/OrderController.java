package com.apnadda.order.controller;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CreateOrderRequest;
import com.apnadda.common.dto.FulfillmentGroupDto;
import com.apnadda.common.dto.OrderDto;
import com.apnadda.common.enums.OrderStatus;
import com.apnadda.common.enums.PaymentStatus;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<OrderDto>> checkout(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader("Authorization") String bearerToken,
            @Valid @RequestBody CreateOrderRequest request) {

        OrderDto order = orderService.checkout(principal.getId(), principal.getUsername(), request, bearerToken);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Order placed successfully", order));
    }

    @GetMapping("/customer")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getCustomerOrders(@AuthenticationPrincipal UserPrincipal principal) {
        List<OrderDto> orders = orderService.getCustomerOrders(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<OrderDto>> getOrderById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID orderId) {
        OrderDto order = orderService.getOrderById(orderId, principal.getId());
        return ResponseEntity.ok(ApiResponse.success(order));
    }

    @GetMapping("/seller/fulfillment-groups")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<FulfillmentGroupDto>>> getSellerOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam UUID shopId) {
        List<FulfillmentGroupDto> groups = orderService.getSellerFulfillmentGroups(shopId, principal);
        return ResponseEntity.ok(ApiResponse.success(groups));
    }

    @PatchMapping("/fulfillment-groups/{groupId}/status")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<FulfillmentGroupDto>> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID groupId,
            @RequestParam OrderStatus status,
            @RequestParam UUID shopId) {
        FulfillmentGroupDto updated = orderService.updateFulfillmentGroupStatus(groupId, status, shopId, principal);
        return ResponseEntity.ok(ApiResponse.success("Fulfillment status updated", updated));
    }

    @PatchMapping("/{orderId}/cancel")
    public ResponseEntity<ApiResponse<OrderDto>> cancelOrder(
            @RequestHeader("Authorization") String bearerToken,
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID orderId,
            @RequestParam(defaultValue = "Customer requested cancellation") String reason) {
        OrderDto cancelled = orderService.cancelOrder(orderId, principal.getId(), reason, bearerToken);
        return ResponseEntity.ok(ApiResponse.success("Order cancelled", cancelled));
    }

    @PatchMapping("/{orderId}/payment-status")
    public ResponseEntity<ApiResponse<OrderDto>> updatePaymentStatus(
            @RequestHeader("Authorization") String bearerToken,
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID orderId,
            @RequestParam PaymentStatus paymentStatus) {
        OrderDto updated = orderService.updatePaymentStatus(orderId, principal, paymentStatus, bearerToken);
        return ResponseEntity.ok(ApiResponse.success("Payment status updated", updated));
    }
}
