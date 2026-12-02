package com.apnadda.order.service;

import com.apnadda.common.dto.*;
import com.apnadda.common.enums.OrderStatus;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.order.client.CartClient;
import com.apnadda.order.client.InventoryClient;
import com.apnadda.order.client.SellerClient;
import com.apnadda.order.client.UserClient;
import com.apnadda.order.entity.Order;
import com.apnadda.order.repository.FulfillmentGroupRepository;
import com.apnadda.order.repository.OrderRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private FulfillmentGroupRepository fulfillmentGroupRepository;

    @Mock
    private CartClient cartClient;

    @Mock
    private UserClient userClient;

    @Mock
    private InventoryClient inventoryClient;

    @Mock
    private SellerClient sellerClient;

    @InjectMocks
    private OrderService orderService;

    @Test
    @DisplayName("checkout successfully creates order with fulfillment groups when stock is reserved")
    void testCheckoutSuccessful() {
        Long userId = 100L;
        String token = "Bearer sample-jwt-token";

        CartSummaryDto cart = new CartSummaryDto();
        cart.setCustomerUserId(userId);
        cart.setTotalItemsPrice(BigDecimal.valueOf(500.00));
        cart.setTotalDeliveryFees(BigDecimal.valueOf(30.00));
        cart.setGrandTotal(BigDecimal.valueOf(530.00));

        CartSellerGroupDto group = new CartSellerGroupDto();
        group.setShopId(10L);
        group.setShopName("Gupta General Store");
        group.setGroupSubtotal(BigDecimal.valueOf(500.00));
        group.setDeliveryFee(BigDecimal.valueOf(30.00));
        group.setGroupTotal(BigDecimal.valueOf(530.00));
        group.setMeetsMinOrder(true);

        CartItemDto item = new CartItemDto();
        item.setListingId(200L);
        item.setCanonicalProductId(50L);
        item.setProductName("Aashirvaad Shudh Chakki Atta 5kg");
        item.setUnitPrice(BigDecimal.valueOf(250.00));
        item.setQuantity(2);
        item.setSubtotal(BigDecimal.valueOf(500.00));
        item.setInStock(true);
        group.setItems(List.of(item));

        cart.setSellerGroups(List.of(group));
        when(cartClient.getCart(token)).thenReturn(ApiResponse.success(cart));

        AddressDto addr = new AddressDto();
        addr.setId(1L);
        addr.setRecipientName("Rahul Kumar");
        addr.setPhone("9876543210");
        addr.setStreetAddress("Flat 402, Sunshine Apts");
        addr.setLocality("Mayur Vihar");
        addr.setCity("New Delhi");
        addr.setState("Delhi");
        addr.setPostalCode("110091");
        when(userClient.getAddressById(token, 1L)).thenReturn(ApiResponse.success(addr));

        when(inventoryClient.reserveStock(token, 200L, 2)).thenReturn(ApiResponse.success(true));

        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order o = invocation.getArgument(0);
            o.setId(1001L);
            return o;
        });

        CreateOrderRequest req = new CreateOrderRequest();
        req.setAddressId(1L);
        req.setPaymentMethod(PaymentMethod.CASH_ON_DELIVERY);

        OrderDto result = orderService.checkout(userId, "rahul@example.com", req, token);

        assertNotNull(result);
        assertEquals(OrderStatus.CONFIRMED, result.getOverallStatus());
        assertEquals(0, BigDecimal.valueOf(530.00).compareTo(result.getGrandTotal()));
        assertEquals(1, result.getFulfillmentGroups().size());

        verify(inventoryClient).commitStock(token, 200L, 2);
        verify(cartClient).clearCart(token);
    }

    @Test
    @DisplayName("checkout rejects if cart is empty")
    void testCheckoutRejectsEmptyCart() {
        Long userId = 100L;
        String token = "Bearer token";

        CartSummaryDto emptyCart = new CartSummaryDto();
        emptyCart.setSellerGroups(Collections.emptyList());
        when(cartClient.getCart(token)).thenReturn(ApiResponse.success(emptyCart));

        CreateOrderRequest req = new CreateOrderRequest();
        req.setAddressId(1L);

        assertThrows(BadRequestException.class, () -> orderService.checkout(userId, "test@test.com", req, token));
    }

    @Test
    @DisplayName("seller cannot view fulfillment groups of an unowned shop")
    void testGetSellerOrdersUnownedShopThrowsForbidden() {
        UserPrincipal attacker = new UserPrincipal(999L, "attacker@test.com", "", Role.SELLER, true);
        ShopDto shop = ShopDto.builder().id(10L).sellerUserId(42L).build();
        when(sellerClient.getShopById(10L)).thenReturn(ApiResponse.success(shop));

        assertThrows(ForbiddenException.class, () -> orderService.getSellerFulfillmentGroups(10L, attacker));
    }
}
