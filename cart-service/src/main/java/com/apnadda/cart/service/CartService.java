package com.apnadda.cart.service;

import java.util.UUID;
import com.apnadda.cart.client.CatalogClient;
import com.apnadda.cart.client.InventoryClient;
import com.apnadda.cart.client.SellerClient;
import com.apnadda.cart.entity.CartItem;
import com.apnadda.cart.repository.CartItemRepository;
import com.apnadda.common.dto.*;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartRepository;
    private final InventoryClient inventoryClient;
    private final CatalogClient catalogClient;
    private final SellerClient sellerClient;

    public CartSummaryDto getCartSummary(UUID userId) {
        List<CartItem> items = cartRepository.findByUserId(userId);
        CartSummaryDto summary = new CartSummaryDto();
        summary.setCustomerUserId(userId);

        if (items.isEmpty()) {
            return summary;
        }

        Map<UUID, CartSellerGroupDto> groupsMap = new LinkedHashMap<>();
        Map<UUID, CanonicalProductDto> productCache = new HashMap<>();
        Map<UUID, ShopDto> shopCache = new HashMap<>();
        int totalItems = 0;
        BigDecimal grandItemsPrice = BigDecimal.ZERO;
        BigDecimal grandDeliveryFees = BigDecimal.ZERO;

        for (CartItem ci : items) {
            ApiResponse<SellerListingDto> listingResp = inventoryClient.getListingById(ci.getListingId());
            if (listingResp == null || listingResp.getData() == null) continue;
            SellerListingDto listing = listingResp.getData();

            CanonicalProductDto prod = productCache.computeIfAbsent(listing.getCanonicalProductId(), pid -> {
                ApiResponse<CanonicalProductDto> prodResp = catalogClient.getProductById(pid);
                return prodResp != null ? prodResp.getData() : null;
            });

            ShopDto shop = shopCache.computeIfAbsent(listing.getShopId(), sid -> {
                ApiResponse<ShopDto> shopResp = sellerClient.getShopById(sid);
                return shopResp != null ? shopResp.getData() : null;
            });

            ProductVariantDto matchedVariant = null;
            if (prod != null && prod.getVariants() != null && listing.getVariantId() != null) {
                matchedVariant = prod.getVariants().stream()
                        .filter(v -> listing.getVariantId().equals(v.getId()))
                        .findFirst()
                        .orElse(null);
            }

            CartItemDto itemDto = new CartItemDto();
            itemDto.setId(ci.getId());
            itemDto.setListingId(listing.getId());
            itemDto.setCanonicalProductId(listing.getCanonicalProductId());
            itemDto.setVariantId(listing.getVariantId());
            itemDto.setVariantLabel(matchedVariant != null ? matchedVariant.getLabel() : null);
            itemDto.setProductName(prod != null ? prod.getName() : "Product");
            itemDto.setBrand(prod != null ? prod.getBrand() : "");
            itemDto.setUnit(matchedVariant != null ? matchedVariant.getUnit() : (prod != null ? prod.getUnit() : "pcs"));
            itemDto.setPackageSize(matchedVariant != null ? matchedVariant.getPackageSize() : (prod != null ? prod.getPackageSize() : BigDecimal.ONE));
            itemDto.setImageUrl(matchedVariant != null && matchedVariant.getImageUrl() != null
                    ? matchedVariant.getImageUrl()
                    : (prod != null ? prod.getImageUrl() : ""));
            itemDto.setShopId(listing.getShopId());
            itemDto.setShopName(shop != null ? shop.getShopName() : "Shop #" + listing.getShopId());
            itemDto.setUnitPrice(listing.getSellingPrice());
            itemDto.setQuantity(ci.getQuantity());

            BigDecimal subtotal = listing.getSellingPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            itemDto.setSubtotal(subtotal);
            int avail = listing.getAvailableStock() != null ? listing.getAvailableStock() : 0;
            itemDto.setAvailableStock(avail);
            itemDto.setInStock(listing.getStatus() == com.apnadda.common.enums.ListingStatus.ACTIVE && avail >= ci.getQuantity());

            totalItems += ci.getQuantity();
            grandItemsPrice = grandItemsPrice.add(subtotal);

            CartSellerGroupDto group = groupsMap.computeIfAbsent(listing.getShopId(), k -> {
                CartSellerGroupDto g = new CartSellerGroupDto();
                g.setShopId(k);
                g.setShopName(shop != null ? shop.getShopName() : "Shop #" + k);
                g.setMinOrderAmount(shop != null && shop.getMinOrderAmount() != null ? shop.getMinOrderAmount() : BigDecimal.ZERO);
                g.setBaseDeliveryFee(shop != null && shop.getBaseDeliveryFee() != null ? shop.getBaseDeliveryFee() : BigDecimal.valueOf(30.00));
                g.setFreeDeliveryThreshold(shop != null && shop.getFreeDeliveryThreshold() != null ? shop.getFreeDeliveryThreshold() : BigDecimal.valueOf(499.00));
                g.setDeliveryAvailable(shop == null || shop.isDeliveryAvailable());
                g.setPickupAvailable(shop == null || shop.isPickupAvailable());
                return g;
            });

            group.getItems().add(itemDto);
            group.setGroupSubtotal(group.getGroupSubtotal().add(subtotal));
        }

        List<CartSellerGroupDto> groupsList = new ArrayList<>();
        for (CartSellerGroupDto g : groupsMap.values()) {
            boolean meetsMin = g.getMinOrderAmount() == null || g.getGroupSubtotal().compareTo(g.getMinOrderAmount()) >= 0;
            g.setMeetsMinOrder(meetsMin);

            BigDecimal deliveryFee = BigDecimal.ZERO;
            if (g.isDeliveryAvailable()) {
                deliveryFee = g.getBaseDeliveryFee() != null ? g.getBaseDeliveryFee() : BigDecimal.valueOf(30.00);
                if (g.getFreeDeliveryThreshold() != null && g.getGroupSubtotal().compareTo(g.getFreeDeliveryThreshold()) >= 0) {
                    deliveryFee = BigDecimal.ZERO;
                }
            }
            g.setDeliveryFee(deliveryFee);
            g.setGroupTotal(g.getGroupSubtotal().add(deliveryFee));

            grandDeliveryFees = grandDeliveryFees.add(deliveryFee);
            groupsList.add(g);
        }

        summary.setSellerGroups(groupsList);
        summary.setTotalItemCount(totalItems);
        summary.setTotalItemsPrice(grandItemsPrice);
        summary.setTotalDeliveryFees(grandDeliveryFees);
        summary.setGrandTotal(grandItemsPrice.add(grandDeliveryFees));

        return summary;
    }

    @Transactional
    public CartItem addItem(UUID userId, UUID listingId, int quantity) {
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero");
        }

        ApiResponse<SellerListingDto> listingResp = inventoryClient.getListingById(listingId);
        if (listingResp == null || listingResp.getData() == null) {
            throw new ResourceNotFoundException("Listing not found: " + listingId);
        }
        SellerListingDto listing = listingResp.getData();
        if (listing.getStatus() != com.apnadda.common.enums.ListingStatus.ACTIVE) {
            throw new BadRequestException("This product listing is currently unavailable.");
        }

        CartItem cartItem = cartRepository.findByUserIdAndListingId(userId, listingId)
                .orElseGet(() -> CartItem.builder()
                        .userId(userId)
                        .listingId(listingId)
                        .quantity(0)
                        .build());

        int newQty = cartItem.getQuantity() + quantity;
        int avail = listing.getAvailableStock() != null ? listing.getAvailableStock() : 0;
        if (newQty > avail) {
            throw new BadRequestException("Only " + avail + " unit(s) available in stock.");
        }
        if (listing.getMaxOrderQuantity() != null && newQty > listing.getMaxOrderQuantity()) {
            throw new BadRequestException("Maximum order quantity for this item is " + listing.getMaxOrderQuantity());
        }

        cartItem.setQuantity(newQty);
        cartItem.setUpdatedAt(LocalDateTime.now());
        return cartRepository.save(cartItem);
    }

    @Transactional
    public CartItem updateQuantity(UUID userId, UUID cartItemId, int quantity) {
        CartItem cartItem = cartRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found: " + cartItemId));

        if (!cartItem.getUserId().equals(userId)) {
            throw new BadRequestException("Unauthorized access to cart item");
        }

        if (quantity <= 0) {
            cartRepository.delete(cartItem);
            return null;
        }

        ApiResponse<SellerListingDto> listingResp = inventoryClient.getListingById(cartItem.getListingId());
        if (listingResp != null && listingResp.getData() != null) {
            SellerListingDto listing = listingResp.getData();
            int avail = listing.getAvailableStock() != null ? listing.getAvailableStock() : 0;
            if (quantity > avail) {
                throw new BadRequestException("Only " + avail + " unit(s) available in stock.");
            }
            if (listing.getMaxOrderQuantity() != null && quantity > listing.getMaxOrderQuantity()) {
                throw new BadRequestException("Maximum order quantity for this item is " + listing.getMaxOrderQuantity());
            }
        }

        cartItem.setQuantity(quantity);
        cartItem.setUpdatedAt(LocalDateTime.now());
        return cartRepository.save(cartItem);
    }

    @Transactional
    public void removeItem(UUID userId, UUID cartItemId) {
        CartItem cartItem = cartRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found: " + cartItemId));

        if (!cartItem.getUserId().equals(userId)) {
            throw new BadRequestException("Unauthorized access to cart item");
        }

        cartRepository.delete(cartItem);
    }

    @Transactional
    public void clearCart(UUID userId) {
        cartRepository.deleteByUserId(userId);
    }
}
