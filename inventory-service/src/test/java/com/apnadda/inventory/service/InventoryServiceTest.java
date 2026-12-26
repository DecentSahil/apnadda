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
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    private static final UUID SHOP_ID = UUID.fromString("00000000-0000-0000-0000-000000000010");
    private static final UUID OTHER_SHOP_ID = UUID.fromString("00000000-0000-0000-0000-000000000099");
    private static final UUID PROD_ID = UUID.fromString("00000000-0000-0000-0000-000000000016");
    private static final UUID VARIANT_ID = UUID.fromString("00000000-0000-0000-0000-000000000074");
    private static final UUID LISTING_ID = UUID.fromString("00000000-0000-0000-0000-000000000100");
    private static final UUID OWNER_ID = UUID.fromString("00000000-0000-0000-0000-000000000042");
    private static final UUID ATTACKER_ID = UUID.fromString("00000000-0000-0000-0000-000000000999");

    @Mock
    private SellerListingRepository listingRepository;

    @Mock
    private SellerClient sellerClient;

    @InjectMocks
    private InventoryService inventoryService;

    private UserPrincipal sellerPrincipal(UUID userId) {
        return new UserPrincipal(userId, "seller@example.com", "", Role.SELLER, true);
    }

    private void mockShopOwner(UUID shopId, UUID ownerUserId) {
        ShopDto shop = ShopDto.builder().id(shopId).sellerUserId(ownerUserId).build();
        when(sellerClient.getShopById(shopId)).thenReturn(ApiResponse.success(shop));
    }

    @Test
    void createListing_ForVariant_Success() {
        UserPrincipal principal = sellerPrincipal(OWNER_ID);
        mockShopOwner(SHOP_ID, OWNER_ID);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(SHOP_ID)
                .canonicalProductId(PROD_ID)
                .variantId(VARIANT_ID)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(25)
                .build();

        when(listingRepository.findByShopIdAndVariantId(SHOP_ID, VARIANT_ID)).thenReturn(Optional.empty());
        when(listingRepository.save(any(SellerListing.class))).thenAnswer(inv -> {
            SellerListing l = inv.getArgument(0);
            l.setId(LISTING_ID);
            return l;
        });

        SellerListingDto saved = inventoryService.createListing(req, SHOP_ID, principal);

        assertNotNull(saved);
        assertEquals(LISTING_ID, saved.getId());
        assertEquals(VARIANT_ID, saved.getVariantId());
        assertEquals(ListingStatus.ACTIVE, saved.getStatus());
        assertEquals(25, saved.getAvailableStock());
    }

    @Test
    void createListing_DuplicateVariant_ThrowsBadRequest() {
        UserPrincipal principal = sellerPrincipal(OWNER_ID);
        mockShopOwner(SHOP_ID, OWNER_ID);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(SHOP_ID)
                .canonicalProductId(PROD_ID)
                .variantId(VARIANT_ID)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(10)
                .build();

        when(listingRepository.findByShopIdAndVariantId(SHOP_ID, VARIANT_ID))
                .thenReturn(Optional.of(SellerListing.builder().id(LISTING_ID).build()));

        assertThrows(BadRequestException.class, () -> inventoryService.createListing(req, SHOP_ID, principal));
    }

    @Test
    void createListing_DifferentShop_ThrowsForbidden() {
        UserPrincipal principal = sellerPrincipal(OWNER_ID);
        mockShopOwner(SHOP_ID, OWNER_ID);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(OTHER_SHOP_ID)
                .canonicalProductId(PROD_ID)
                .build();

        assertThrows(ForbiddenException.class, () -> inventoryService.createListing(req, SHOP_ID, principal));
    }

    @Test
    void createListing_UnownedShop_ThrowsForbidden() {
        UserPrincipal attacker = sellerPrincipal(ATTACKER_ID);
        mockShopOwner(SHOP_ID, OWNER_ID);

        SellerListingDto req = SellerListingDto.builder()
                .shopId(SHOP_ID)
                .canonicalProductId(PROD_ID)
                .build();

        assertThrows(ForbiddenException.class, () -> inventoryService.createListing(req, SHOP_ID, attacker));
    }

    @Test
    void reserveStock_SuccessAndInsufficientCheck() {
        SellerListing listing = SellerListing.builder()
                .id(LISTING_ID)
                .shopId(SHOP_ID)
                .canonicalProductId(PROD_ID)
                .variantId(VARIANT_ID)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(10)
                .reservedQuantity(3)
                .status(ListingStatus.ACTIVE)
                .build();

        when(listingRepository.findByIdWithLock(LISTING_ID)).thenReturn(Optional.of(listing));

        assertFalse(inventoryService.reserveStock(LISTING_ID, 8));
        assertTrue(inventoryService.reserveStock(LISTING_ID, 4));
        assertEquals(7, listing.getReservedQuantity());
        verify(listingRepository, times(1)).save(listing);
    }

    @Test
    void releaseAndCommitStock_UpdatesQuantities() {
        SellerListing listing = SellerListing.builder()
                .id(LISTING_ID)
                .shopId(SHOP_ID)
                .canonicalProductId(PROD_ID)
                .mrp(BigDecimal.valueOf(285))
                .sellingPrice(BigDecimal.valueOf(270))
                .stockQuantity(10)
                .reservedQuantity(5)
                .status(ListingStatus.ACTIVE)
                .build();

        when(listingRepository.findByIdWithLock(LISTING_ID)).thenReturn(Optional.of(listing));

        inventoryService.releaseStock(LISTING_ID, 2);
        assertEquals(3, listing.getReservedQuantity());
        assertEquals(10, listing.getStockQuantity());

        inventoryService.commitStock(LISTING_ID, 3);
        assertEquals(0, listing.getReservedQuantity());
        assertEquals(7, listing.getStockQuantity());
    }
}
