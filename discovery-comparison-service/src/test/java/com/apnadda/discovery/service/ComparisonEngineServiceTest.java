package com.apnadda.discovery.service;

import com.apnadda.common.dto.*;
import com.apnadda.common.enums.ListingStatus;
import com.apnadda.common.enums.SellerStatus;
import com.apnadda.discovery.client.CatalogClient;
import com.apnadda.discovery.client.InventoryClient;
import com.apnadda.discovery.client.SellerClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ComparisonEngineServiceTest {

    @Mock
    private CatalogClient catalogClient;

    @Mock
    private SellerClient sellerClient;

    @Mock
    private InventoryClient inventoryClient;

    @InjectMocks
    private ComparisonEngineService comparisonService;

    private CanonicalProductDto canonicalAtta;
    private ShopDto shopA;
    private ShopDto shopB;
    private SellerListingDto listingA;
    private SellerListingDto listingB;

    @BeforeEach
    void setUp() {
        canonicalAtta = CanonicalProductDto.builder()
                .id(10L)
                .name("Aashirvaad Superior MP Sharbati Atta 5 kg")
                .brand("Aashirvaad")
                .category("Atta, Flours & Sooji")
                .packageSize(BigDecimal.valueOf(5.0))
                .unit("kg")
                .build();

        shopA = ShopDto.builder()
                .id(101L)
                .shopName("Gupta Kirana Store")
                .status(SellerStatus.ACTIVE)
                .latitude(28.6139)
                .longitude(77.2090)
                .postalCode("110001")
                .baseDeliveryFee(BigDecimal.valueOf(20.00))
                .freeDeliveryThreshold(BigDecimal.valueOf(250.00))
                .deliveryAvailable(true)
                .build();

        shopB = ShopDto.builder()
                .id(102L)
                .shopName("Aggarwal Super Mart")
                .status(SellerStatus.ACTIVE)
                .latitude(28.6500)
                .longitude(77.2300)
                .postalCode("110006")
                .baseDeliveryFee(BigDecimal.valueOf(30.00))
                .freeDeliveryThreshold(BigDecimal.valueOf(1000.00))
                .deliveryAvailable(true)
                .build();

        listingA = SellerListingDto.builder()
                .id(501L)
                .shopId(101L)
                .canonicalProductId(10L)
                .mrp(BigDecimal.valueOf(350.00))
                .sellingPrice(BigDecimal.valueOf(310.00))
                .stockQuantity(20)
                .reservedQuantity(0)
                .availableStock(20)
                .status(ListingStatus.ACTIVE)
                .build();

        listingB = SellerListingDto.builder()
                .id(502L)
                .shopId(102L)
                .canonicalProductId(10L)
                .mrp(BigDecimal.valueOf(350.00))
                .sellingPrice(BigDecimal.valueOf(295.00))
                .stockQuantity(15)
                .reservedQuantity(0)
                .availableStock(15)
                .status(ListingStatus.ACTIVE)
                .build();
    }

    @Test
    void compareOffers_DifferentiatesLowestProductPriceVsLowestTotalCost() {
        when(catalogClient.getProductById(10L)).thenReturn(ApiResponse.success(canonicalAtta));
        when(inventoryClient.getProductListings(10L)).thenReturn(ApiResponse.success(Arrays.asList(listingA, listingB)));
        when(sellerClient.getShops(any(), any(), any(), any(), any())).thenReturn(ApiResponse.success(Arrays.asList(shopA, shopB)));

        PriceComparisonResultDto result = comparisonService.compareOffers(
                10L, null, 28.6139, 77.2090, "110001", 10.0, "LOWEST_PRICE"
        );

        assertNotNull(result);
        assertEquals(2, result.getTotalEligibleOffers());

        assertEquals(0, new BigDecimal("295.00").compareTo(result.getLowestProductPrice()));
        assertEquals(102L, result.getBestPriceOffer().getShopId());
        assertTrue(result.getBestPriceOffer().isLowestProductPrice());

        assertEquals(101L, result.getBestTotalCostOffer().getShopId());
        assertEquals(0, new BigDecimal("310.00").compareTo(result.getLowestEstimatedTotalCost()));
        assertTrue(result.getBestTotalCostOffer().isLowestTotalCost());

        assertEquals(101L, result.getNearestOffer().getShopId());
        assertTrue(result.getNearestOffer().isNearestShop());
    }

    @Test
    void compareOffers_RespectsDistanceRadius() {
        when(catalogClient.getProductById(10L)).thenReturn(ApiResponse.success(canonicalAtta));
        when(inventoryClient.getProductListings(10L)).thenReturn(ApiResponse.success(Arrays.asList(listingA, listingB)));
        when(sellerClient.getShops(any(), any(), any(), any(), any())).thenReturn(ApiResponse.success(Arrays.asList(shopA, shopB)));

        PriceComparisonResultDto result = comparisonService.compareOffers(
                10L, null, 28.6139, 77.2090, "110001", 2.0, "LOWEST_PRICE"
        );

        assertNotNull(result);
        assertEquals(1, result.getTotalEligibleOffers());
        assertEquals(101L, result.getOffers().get(0).getShopId());
    }

    @Test
    void compareOffers_FiltersBySelectedVariantId() {
        ProductVariantDto variant500 = ProductVariantDto.builder()
                .id(74L).label("500 gm").packageSize(BigDecimal.valueOf(500)).unit("gm").active(true).build();
        ProductVariantDto variant1Kg = ProductVariantDto.builder()
                .id(13L).label("1 kg").packageSize(BigDecimal.valueOf(1)).unit("kg").active(true).build();
        canonicalAtta.setVariants(Arrays.asList(variant500, variant1Kg));

        listingA.setVariantId(74L);
        listingB.setVariantId(13L);

        when(catalogClient.getProductById(10L)).thenReturn(ApiResponse.success(canonicalAtta));
        when(inventoryClient.getProductListings(10L)).thenReturn(ApiResponse.success(Arrays.asList(listingA, listingB)));
        when(sellerClient.getShops(any(), any(), any(), any(), any())).thenReturn(ApiResponse.success(Arrays.asList(shopA, shopB)));

        PriceComparisonResultDto result = comparisonService.compareOffers(
                10L, 74L, 28.6139, 77.2090, "110001", 10.0, "LOWEST_PRICE"
        );

        assertNotNull(result);
        assertEquals(1, result.getTotalEligibleOffers());
        assertEquals(74L, result.getOffers().get(0).getVariantId());
        assertEquals(101L, result.getOffers().get(0).getShopId());
    }
}
