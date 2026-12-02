package com.apnadda.order.service;

import com.apnadda.common.dto.*;
import com.apnadda.common.enums.FulfillmentType;
import com.apnadda.common.enums.OrderStatus;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.common.enums.PaymentStatus;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.order.client.CartClient;
import com.apnadda.order.client.InventoryClient;
import com.apnadda.order.client.SellerClient;
import com.apnadda.order.client.UserClient;
import feign.FeignException;
import com.apnadda.order.entity.FulfillmentGroup;
import com.apnadda.order.entity.Order;
import com.apnadda.order.entity.OrderItem;
import com.apnadda.order.repository.FulfillmentGroupRepository;
import com.apnadda.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final FulfillmentGroupRepository fulfillmentGroupRepository;
    private final CartClient cartClient;
    private final UserClient userClient;
    private final InventoryClient inventoryClient;
    private final SellerClient sellerClient;

    private void verifyShopOwnership(Long shopId, UserPrincipal principal) {
        if (principal == null) {
            throw new ForbiddenException("Authentication required to access shop orders.");
        }
        if (principal.getRole() == Role.ADMIN) {
            return;
        }
        try {
            ApiResponse<ShopDto> response = sellerClient.getShopById(shopId);
            ShopDto shop = response != null ? response.getData() : null;
            if (shop == null) {
                throw new ResourceNotFoundException("Shop not found with id: " + shopId);
            }
            if (!principal.getId().equals(shop.getSellerUserId())) {
                throw new ForbiddenException("You are not authorized to access orders for shop #" + shopId);
            }
        } catch (FeignException.NotFound e) {
            throw new ResourceNotFoundException("Shop not found with id: " + shopId);
        } catch (FeignException e) {
            log.error("Failed to verify shop ownership for shopId={} userId={}", shopId, principal.getId(), e);
            throw new ForbiddenException("Unable to verify shop ownership right now.");
        }
    }

    @Transactional
    public OrderDto checkout(Long userId, String email, CreateOrderRequest request, String bearerToken) {
        ApiResponse<CartSummaryDto> cartResp = cartClient.getCart(bearerToken);
        if (cartResp == null || cartResp.getData() == null || cartResp.getData().getSellerGroups().isEmpty()) {
            throw new BadRequestException("Your cart is empty. Please add items before checkout.");
        }
        CartSummaryDto cart = cartResp.getData();

        ApiResponse<AddressDto> addrResp = userClient.getAddressById(bearerToken, request.getAddressId());
        if (addrResp == null || addrResp.getData() == null) {
            throw new BadRequestException("Invalid delivery address selected.");
        }
        AddressDto address = addrResp.getData();

        for (CartSellerGroupDto group : cart.getSellerGroups()) {
            if (!group.isMeetsMinOrder()) {
                throw new BadRequestException("Shop '" + group.getShopName() + "' requires a minimum order of ₹" + group.getMinOrderAmount());
            }
            for (CartItemDto item : group.getItems()) {
                if (!item.isInStock()) {
                    throw new BadRequestException("Item '" + item.getProductName() + "' is out of stock in requested quantity.");
                }
            }
        }

        List<Map.Entry<Long, Integer>> reservedListings = new ArrayList<>();
        try {
            for (CartSellerGroupDto group : cart.getSellerGroups()) {
                for (CartItemDto item : group.getItems()) {
                    ApiResponse<Boolean> reserveResp = inventoryClient.reserveStock(bearerToken, item.getListingId(), item.getQuantity());
                    if (reserveResp == null || !Boolean.TRUE.equals(reserveResp.getData())) {
                        throw new BadRequestException("Stock reservation failed for item: " + item.getProductName());
                    }
                    reservedListings.add(new AbstractMap.SimpleEntry<>(item.getListingId(), item.getQuantity()));
                }
            }
        } catch (Exception e) {
            for (Map.Entry<Long, Integer> entry : reservedListings) {
                try {
                    inventoryClient.releaseStock(bearerToken, entry.getKey(), entry.getValue());
                } catch (Exception ignored) {}
            }
            throw new BadRequestException("Checkout aborted: " + e.getMessage());
        }

        String orderNum = "ORD-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                + "-" + (1000 + new Random().nextInt(9000));

        Order order = Order.builder()
                .orderNumber(orderNum)
                .customerUserId(userId)
                .customerName(address.getRecipientName())
                .customerPhone(address.getPhone())
                .deliveryAddressId(address.getId())
                .addressSnapshot(String.format("%s, %s, %s, %s - %s (Phone: %s)",
                        address.getStreetAddress(), address.getLocality(), address.getCity(),
                        address.getState(), address.getPostalCode(), address.getPhone()))
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .overallStatus(OrderStatus.CONFIRMED)
                .totalItemsAmount(cart.getTotalItemsPrice())
                .totalDeliveryAmount(cart.getTotalDeliveryFees())
                .grandTotal(cart.getGrandTotal())
                .build();

        List<FulfillmentGroup> fgList = new ArrayList<>();
        for (CartSellerGroupDto group : cart.getSellerGroups()) {
            FulfillmentType pref = (request.getFulfillmentPreferences() != null && request.getFulfillmentPreferences().containsKey(group.getShopId()))
                    ? request.getFulfillmentPreferences().get(group.getShopId()) : FulfillmentType.DELIVERY;

            FulfillmentGroup fg = FulfillmentGroup.builder()
                    .order(order)
                    .shopId(group.getShopId())
                    .shopName(group.getShopName())
                    .status(OrderStatus.CONFIRMED)
                    .subtotal(group.getGroupSubtotal())
                    .deliveryFee(group.getDeliveryFee())
                    .groupTotal(group.getGroupTotal())
                    .fulfillmentType(pref)
                    .estimatedDeliveryTime(LocalDateTime.now().plusHours(2))
                    .build();

            List<OrderItem> items = new ArrayList<>();
            for (CartItemDto ci : group.getItems()) {
                OrderItem oi = OrderItem.builder()
                        .fulfillmentGroup(fg)
                        .listingId(ci.getListingId())
                        .canonicalProductId(ci.getCanonicalProductId())
                        .variantId(ci.getVariantId())
                        .variantLabel(ci.getVariantLabel())
                        .productName(ci.getProductName())
                        .brand(ci.getBrand())
                        .unit(ci.getUnit())
                        .packageSize(ci.getPackageSize())
                        .imageUrl(ci.getImageUrl())
                        .unitPriceSnapshot(ci.getUnitPrice())
                        .quantity(ci.getQuantity())
                        .itemSubtotal(ci.getSubtotal())
                        .build();
                items.add(oi);
            }
            fg.setItems(items);
            fgList.add(fg);
        }
        order.setFulfillmentGroups(fgList);

        Order savedOrder = orderRepository.save(order);

        for (Map.Entry<Long, Integer> entry : reservedListings) {
            try {
                inventoryClient.commitStock(bearerToken, entry.getKey(), entry.getValue());
            } catch (Exception ignored) {}
        }

        try {
            cartClient.clearCart(bearerToken);
        } catch (Exception ignored) {}

        return mapToDto(savedOrder, address);
    }

    public List<OrderDto> getCustomerOrders(Long userId) {
        return orderRepository.findByCustomerUserIdOrderByCreatedAtDesc(userId).stream()
                .map(o -> mapToDto(o, null))
                .collect(Collectors.toList());
    }

    public OrderDto getOrderById(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getCustomerUserId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to view this order.");
        }
        return mapToDto(order, null);
    }

    public List<FulfillmentGroupDto> getSellerFulfillmentGroups(Long shopId, UserPrincipal principal) {
        verifyShopOwnership(shopId, principal);
        return fulfillmentGroupRepository.findByShopIdOrderByCreatedAtDesc(shopId).stream()
                .map(this::mapFgToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public FulfillmentGroupDto updateFulfillmentGroupStatus(Long groupId, OrderStatus status, Long shopId, UserPrincipal principal) {
        verifyShopOwnership(shopId, principal);
        FulfillmentGroup fg = fulfillmentGroupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Fulfillment group not found: " + groupId));

        if (!fg.getShopId().equals(shopId)) {
            throw new ForbiddenException("Unauthorized to modify order for another shop.");
        }

        fg.setStatus(status);
        fg.setUpdatedAt(LocalDateTime.now());
        FulfillmentGroup saved = fulfillmentGroupRepository.save(fg);

        Order parent = fg.getOrder();
        boolean allDelivered = parent.getFulfillmentGroups().stream().allMatch(g -> g.getStatus() == OrderStatus.DELIVERED);
        boolean allCancelled = parent.getFulfillmentGroups().stream().allMatch(g -> g.getStatus() == OrderStatus.CANCELLED);

        if (allDelivered) {
            parent.setOverallStatus(OrderStatus.DELIVERED);
            parent.setPaymentStatus(PaymentStatus.COMPLETED);
            orderRepository.save(parent);
        } else if (allCancelled) {
            parent.setOverallStatus(OrderStatus.CANCELLED);
            orderRepository.save(parent);
        }

        return mapFgToDto(saved);
    }

    @Transactional
    public OrderDto cancelOrder(Long orderId, Long userId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getCustomerUserId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to cancel this order.");
        }

        if (order.getOverallStatus() == OrderStatus.DELIVERED || order.getOverallStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order cannot be cancelled in state: " + order.getOverallStatus());
        }

        order.setOverallStatus(OrderStatus.CANCELLED);
        order.setCancellationReason(reason);
        order.setUpdatedAt(LocalDateTime.now());

        for (FulfillmentGroup fg : order.getFulfillmentGroups()) {
            fg.setStatus(OrderStatus.CANCELLED);
            fg.setUpdatedAt(LocalDateTime.now());
        }

        Order saved = orderRepository.save(order);
        return mapToDto(saved, null);
    }

    @Transactional
    public OrderDto updatePaymentStatus(Long orderId, Long userId, PaymentStatus paymentStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getCustomerUserId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to update payment status for this order.");
        }

        order.setPaymentStatus(paymentStatus);
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);
        return mapToDto(saved, null);
    }

    private OrderDto mapToDto(Order o, AddressDto address) {
        AddressDto deliveryAddress = address != null ? address : AddressDto.builder()
                .recipientName(o.getCustomerName())
                .phone(o.getCustomerPhone())
                .streetAddress(o.getAddressSnapshot())
                .build();

        return OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .customerUserId(o.getCustomerUserId())
                .customerName(o.getCustomerName())
                .customerPhone(o.getCustomerPhone())
                .overallStatus(o.getOverallStatus())
                .paymentMethod(o.getPaymentMethod())
                .paymentStatus(o.getPaymentStatus())
                .totalItemsAmount(o.getTotalItemsAmount())
                .totalDeliveryAmount(o.getTotalDeliveryAmount())
                .grandTotal(o.getGrandTotal())
                .cancellationReason(o.getCancellationReason())
                .createdAt(o.getCreatedAt())
                .updatedAt(o.getUpdatedAt())
                .deliveryAddress(deliveryAddress)
                .fulfillmentGroups(o.getFulfillmentGroups().stream().map(this::mapFgToDto).collect(Collectors.toList()))
                .build();
    }

    private FulfillmentGroupDto mapFgToDto(FulfillmentGroup fg) {
        List<OrderItemDto> items = fg.getItems().stream().map(oi -> OrderItemDto.builder()
                .id(oi.getId())
                .listingId(oi.getListingId())
                .canonicalProductId(oi.getCanonicalProductId())
                .variantId(oi.getVariantId())
                .variantLabel(oi.getVariantLabel())
                .productName(oi.getProductName())
                .brand(oi.getBrand())
                .unit(oi.getUnit())
                .packageSize(oi.getPackageSize())
                .imageUrl(oi.getImageUrl())
                .unitPriceSnapshot(oi.getUnitPriceSnapshot())
                .quantity(oi.getQuantity())
                .itemSubtotal(oi.getItemSubtotal())
                .build()
        ).collect(Collectors.toList());

        return FulfillmentGroupDto.builder()
                .id(fg.getId())
                .orderId(fg.getOrder() != null ? fg.getOrder().getId() : null)
                .shopId(fg.getShopId())
                .shopName(fg.getShopName())
                .shopContactPhone(fg.getShopContactPhone())
                .fulfillmentType(fg.getFulfillmentType())
                .status(fg.getStatus())
                .subtotal(fg.getSubtotal())
                .deliveryFee(fg.getDeliveryFee())
                .groupTotal(fg.getGroupTotal())
                .estimatedDeliveryTime(fg.getEstimatedDeliveryTime())
                .createdAt(fg.getCreatedAt())
                .updatedAt(fg.getUpdatedAt())
                .items(items)
                .build();
    }
}
