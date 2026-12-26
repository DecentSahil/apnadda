package com.apnadda.cart.controller;

import java.util.UUID;
import com.apnadda.cart.entity.CartItem;
import com.apnadda.cart.service.CartService;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CartSummaryDto;
import com.apnadda.common.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartSummaryDto>> getCart(@AuthenticationPrincipal UserPrincipal principal) {
        CartSummaryDto summary = cartService.getCartSummary(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartItem>> addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam UUID listingId,
            @RequestParam(defaultValue = "1") int quantity) {
        CartItem item = cartService.addItem(principal.getId(), listingId, quantity);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Item added to cart", item));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<ApiResponse<CartItem>> updateQuantity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestParam int quantity) {
        CartItem item = cartService.updateQuantity(principal.getId(), id, quantity);
        return ResponseEntity.ok(ApiResponse.success("Cart item updated", item));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<ApiResponse<Void>> removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        cartService.removeItem(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Item removed from cart", null));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart(@AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Cart cleared", null));
    }
}
