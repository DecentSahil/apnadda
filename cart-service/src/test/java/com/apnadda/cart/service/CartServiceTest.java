package com.apnadda.cart.service;

import com.apnadda.cart.client.CatalogClient;
import com.apnadda.cart.client.InventoryClient;
import com.apnadda.cart.client.SellerClient;
import com.apnadda.cart.entity.CartItem;
import com.apnadda.cart.repository.CartItemRepository;
import com.apnadda.common.dto.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock
    private CartItemRepository cartRepository;

    @Mock
    private InventoryClient inventoryClient;

    @Mock
    private CatalogClient catalogClient;

    @Mock
    private SellerClient sellerClient;

    @InjectMocks
    private CartService cartService;

    @Test
    @DisplayName("getCartSummary groups items by seller and computes subtotals and delivery charges")
    void testGetCartSummaryGroupsBySeller() {
        Long userId = 100L;
        CartItem item1 = CartItem.builder().id(1L).userId(userId).listingId(10L).quantity(2).build();
        CartItem item2 = CartItem.builder().id(2L).userId(userId).listingId(20L).quantity(1).build();

        when(cartRepository.findByUserId(userId)).thenReturn(List.of(item1, item2));

        SellerListingDto listing1 = SellerListingDto.builder()
                .id(10L)
                .shopId(1L)
                .canonicalProductId(50L)
                .sellingPrice(BigDecimal.valueOf(280.00))
                .availableStock(10)
                .build();
        when(inventoryClient.getListingById(10L)).thenReturn(ApiResponse.success(listing1));

        SellerListingDto listing2 = SellerListingDto.builder()
                .id(20L)
                .shopId(2L)
                .canonicalProductId(51L)
                .sellingPrice(BigDecimal.valueOf(150.00))
                .availableStock(5)
                .build();
        when(inventoryClient.getListingById(20L)).thenReturn(ApiResponse.success(listing2));

        CanonicalProductDto prod1 = CanonicalProductDto.builder()
                .id(50L)
                .name("Atta 5kg")
                .packageSize(BigDecimal.valueOf(5))
                .unit("kg")
                .build();
        when(catalogClient.getProductById(50L)).thenReturn(ApiResponse.success(prod1));

        CanonicalProductDto prod2 = CanonicalProductDto.builder()
                .id(51L)
                .name("Sugar 1kg")
                .packageSize(BigDecimal.valueOf(1))
                .unit("kg")
                .build();
        when(catalogClient.getProductById(51L)).thenReturn(ApiResponse.success(prod2));

        ShopDto shop1 = ShopDto.builder()
                .id(1L)
                .shopName("Gupta Kirana")
                .baseDeliveryFee(BigDecimal.valueOf(30.00))
                .freeDeliveryThreshold(BigDecimal.valueOf(500.00))
                .build();
        when(sellerClient.getShopById(1L)).thenReturn(ApiResponse.success(shop1));

        ShopDto shop2 = ShopDto.builder()
                .id(2L)
                .shopName("Sharma Mart")
                .baseDeliveryFee(BigDecimal.valueOf(25.00))
                .freeDeliveryThreshold(BigDecimal.valueOf(400.00))
                .build();
        when(sellerClient.getShopById(2L)).thenReturn(ApiResponse.success(shop2));

        CartSummaryDto summary = cartService.getCartSummary(userId);

        assertNotNull(summary);
        assertEquals(2, summary.getSellerGroups().size(), "Cart should group into 2 seller fulfillment groups");
        assertEquals(3, summary.getTotalItemCount(), "Total item quantity should be 2 + 1 = 3");

        CartSellerGroupDto group1 = summary.getSellerGroups().stream().filter(g -> g.getShopId().equals(1L)).findFirst().orElseThrow();
        assertEquals(0, BigDecimal.valueOf(560.00).compareTo(group1.getGroupSubtotal()));
        assertEquals(0, BigDecimal.ZERO.compareTo(group1.getDeliveryFee()), "Delivery should be free over threshold");

        CartSellerGroupDto group2 = summary.getSellerGroups().stream().filter(g -> g.getShopId().equals(2L)).findFirst().orElseThrow();
        assertEquals(0, BigDecimal.valueOf(150.00).compareTo(group2.getGroupSubtotal()));
        assertEquals(0, BigDecimal.valueOf(25.00).compareTo(group2.getDeliveryFee()));
    }
}
