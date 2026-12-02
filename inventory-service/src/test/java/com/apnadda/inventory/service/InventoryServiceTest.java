package com.apnadda.inventory.service;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.SellerListingDto;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.common.enums.ListingStatus;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.inventory.client.SellerClient;
import com.apnadda.inventory.entity.SellerListing;
import com.apnadda.inventory.repository.SellerListingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock
    private SellerListingRepository listingRepository;

    @Mock
    private SellerClient sellerClient;

    @InjectMocks
    private InventoryService inventoryService;

    private UserPrincipal sellerPrincipal(long userId) {
        return new UserPrincipal(userId, "seller" + userId + "@example.com", "", Role.SELLER, true);
    }

    private void mockShopOwner(long shopId, long ownerUserId) {
        ShopDto shop = ShopDto.builder().id(shopId).sellerUserId(ownerUserId).build();
        when(sellerClient.getShopById(shopId)).thenReturn(ApiResponse.success(shop));
    }

    @Test
    void createListing_ForVariant_Success() {
        UserPrincipal principal = sellerPrincipal(42L);
        mockShopOwner(10L, 42L);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(10L)
                .canonicalProductId(16L)
                .variantId(74L)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(25)
                .build();

        when(listingRepository.findByShopIdAndVariantId(10L, 74L)).thenReturn(Optional.empty());
        when(listingRepository.save(any(SellerListing.class))).thenAnswer(inv -> {
            SellerListing l = inv.getArgument(0);
            l.setId(100L);
            return l;
        });

        SellerListingDto saved = inventoryService.createListing(req, 10L, principal);

        assertNotNull(saved);
        assertEquals(100L, saved.getId());
        assertEquals(74L, saved.getVariantId());
        assertEquals(ListingStatus.ACTIVE, saved.getStatus());
        assertEquals(25, saved.getAvailableStock());
    }

    @Test
    void createListing_DuplicateVariant_ThrowsBadRequest() {
        UserPrincipal principal = sellerPrincipal(42L);
        mockShopOwner(10L, 42L);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(10L)
                .canonicalProductId(16L)
                .variantId(74L)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(10)
                .build();

        when(listingRepository.findByShopIdAndVariantId(10L, 74L))
                .thenReturn(Optional.of(SellerListing.builder().id(1L).build()));

        assertThrows(BadRequestException.class, () -> inventoryService.createListing(req, 10L, principal));
    }

    @Test
    void createListing_DifferentShop_ThrowsForbidden() {
        UserPrincipal principal = sellerPrincipal(42L);
        mockShopOwner(10L, 42L);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(99L)
                .canonicalProductId(16L)
                .build();

        assertThrows(ForbiddenException.class, () -> inventoryService.createListing(req, 10L, principal));
    }

    @Test
    void createListing_UnownedShop_ThrowsForbidden() {
        UserPrincipal attacker = sellerPrincipal(999L);
        mockShopOwner(10L, 42L);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(10L)
                .canonicalProductId(16L)
                .build();

        assertThrows(ForbiddenException.class, () -> inventoryService.createListing(req, 10L, attacker));
    }

    @Test
    void reserveStock_SuccessAndInsufficientCheck() {
        SellerListing listing = SellerListing.builder()
                .id(5L)
                .shopId(10L)
                .canonicalProductId(16L)
                .variantId(74L)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(10)
                .reservedQuantity(3)
                .status(ListingStatus.ACTIVE)
                .build();

        when(listingRepository.findByIdWithLock(5L)).thenReturn(Optional.of(listing));

        assertFalse(inventoryService.reserveStock(5L, 8));
        assertTrue(inventoryService.reserveStock(5L, 4));
        assertEquals(7, listing.getReservedQuantity());
        verify(listingRepository, times(1)).save(listing);
    }

    @Test
    void releaseAndCommitStock_UpdatesQuantities() {
        SellerListing listing = SellerListing.builder()
                .id(5L)
                .shopId(10L)
                .canonicalProductId(16L)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(10)
                .reservedQuantity(5)
                .status(ListingStatus.ACTIVE)
                .build();

        when(listingRepository.findByIdWithLock(5L)).thenReturn(Optional.of(listing));

        inventoryService.releaseStock(5L, 2);
        assertEquals(3, listing.getReservedQuantity());
        assertEquals(10, listing.getStockQuantity());

        inventoryService.commitStock(5L, 3);
        assertEquals(0, listing.getReservedQuantity());
        assertEquals(7, listing.getStockQuantity());
    }
}
