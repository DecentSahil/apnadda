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
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ComparisonEngineServiceTest {

    private static final UUID PROD_ID = UUID.fromString("00000000-0000-0000-0000-000000000010");
    private static final UUID SHOP_A_ID = UUID.fromString("00000000-0000-0000-0000-000000000101");
    private static final UUID SHOP_B_ID = UUID.fromString("00000000-0000-0000-0000-000000000102");
    private static final UUID LISTING_A_ID = UUID.fromString("00000000-0000-0000-0000-000000000501");
    private static final UUID LISTING_B_ID = UUID.fromString("00000000-0000-0000-0000-000000000502");
    private static final UUID VARIANT_500_ID = UUID.fromString("00000000-0000-0000-0000-000000000074");
    private static final UUID VARIANT_1KG_ID = UUID.fromString("00000000-0000-0000-0000-000000000013");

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
                .id(PROD_ID)
                .name("Aashirvaad Superior MP Sharbati Atta 5 kg")
                .brand("Aashirvaad")
                .category("Atta, Flours & Sooji")
                .packageSize(BigDecimal.valueOf(5.0))
                .unit("kg")
                .build();

        shopA = ShopDto.builder()
                .id(SHOP_A_ID)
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
                .id(SHOP_B_ID)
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
                .id(LISTING_A_ID)
                .shopId(SHOP_A_ID)
                .canonicalProductId(PROD_ID)
                .mrp(BigDecimal.valueOf(350.00))
                .sellingPrice(BigDecimal.valueOf(310.00))
                .stockQuantity(20)
                .reservedQuantity(0)
                .availableStock(20)
                .status(ListingStatus.ACTIVE)
                .build();

        listingB = SellerListingDto.builder()
                .id(LISTING_B_ID)
                .shopId(SHOP_B_ID)
                .canonicalProductId(PROD_ID)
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
        when(catalogClient.getProductById(PROD_ID)).thenReturn(ApiResponse.success(canonicalAtta));
        when(inventoryClient.getProductListings(PROD_ID)).thenReturn(ApiResponse.success(Arrays.asList(listingA, listingB)));
        when(sellerClient.getShops(any(), any(), any(), any(), any())).thenReturn(ApiResponse.success(Arrays.asList(shopA, shopB)));

        PriceComparisonResultDto result = comparisonService.compareOffers(
                PROD_ID, null, 28.6139, 77.2090, "110001", 10.0, "LOWEST_PRICE"
        );

        assertNotNull(result);
        assertEquals(2, result.getTotalEligibleOffers());

        assertEquals(0, new BigDecimal("295.00").compareTo(result.getLowestProductPrice()));
        assertEquals(SHOP_B_ID, result.getBestPriceOffer().getShopId());
        assertTrue(result.getBestPriceOffer().isLowestProductPrice());

        assertEquals(SHOP_A_ID, result.getBestTotalCostOffer().getShopId());
        assertEquals(0, new BigDecimal("310.00").compareTo(result.getLowestEstimatedTotalCost()));
        assertTrue(result.getBestTotalCostOffer().isLowestTotalCost());

        assertEquals(SHOP_A_ID, result.getNearestOffer().getShopId());
        assertTrue(result.getNearestOffer().isNearestShop());
    }

    @Test
    void compareOffers_RespectsDistanceRadius() {
        when(catalogClient.getProductById(PROD_ID)).thenReturn(ApiResponse.success(canonicalAtta));
        when(inventoryClient.getProductListings(PROD_ID)).thenReturn(ApiResponse.success(Arrays.asList(listingA, listingB)));
        when(sellerClient.getShops(any(), any(), any(), any(), any())).thenReturn(ApiResponse.success(Arrays.asList(shopA, shopB)));

        PriceComparisonResultDto result = comparisonService.compareOffers(
                PROD_ID, null, 28.6139, 77.2090, "110001", 2.0, "LOWEST_PRICE"
        );

        assertNotNull(result);
        assertEquals(1, result.getTotalEligibleOffers());
        assertEquals(SHOP_A_ID, result.getOffers().get(0).getShopId());
    }

    @Test
    void compareOffers_FiltersBySelectedVariantId() {
        ProductVariantDto variant500 = ProductVariantDto.builder()
                .id(VARIANT_500_ID).label("500 gm").packageSize(BigDecimal.valueOf(500)).unit("gm").active(true).build();
        ProductVariantDto variant1Kg = ProductVariantDto.builder()
                .id(VARIANT_1KG_ID).label("1 kg").packageSize(BigDecimal.valueOf(1)).unit("kg").active(true).build();
        canonicalAtta.setVariants(Arrays.asList(variant500, variant1Kg));

        listingA.setVariantId(VARIANT_500_ID);
        listingB.setVariantId(VARIANT_1KG_ID);

        when(catalogClient.getProductById(PROD_ID)).thenReturn(ApiResponse.success(canonicalAtta));
        when(inventoryClient.getProductListings(PROD_ID)).thenReturn(ApiResponse.success(Arrays.asList(listingA, listingB)));
        when(sellerClient.getShops(any(), any(), any(), any(), any())).thenReturn(ApiResponse.success(Arrays.asList(shopA, shopB)));

        PriceComparisonResultDto result = comparisonService.compareOffers(
                PROD_ID, VARIANT_500_ID, 28.6139, 77.2090, "110001", 10.0, "LOWEST_PRICE"
        );

        assertNotNull(result);
        assertEquals(1, result.getTotalEligibleOffers());
        assertEquals(VARIANT_500_ID, result.getOffers().get(0).getVariantId());
        assertEquals(SHOP_A_ID, result.getOffers().get(0).getShopId());
    }
}
