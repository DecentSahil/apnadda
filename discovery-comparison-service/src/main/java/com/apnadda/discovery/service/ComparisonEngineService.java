package com.apnadda.discovery.service;

import java.util.UUID;
import com.apnadda.common.dto.*;
import com.apnadda.common.enums.ListingStatus;
import com.apnadda.common.enums.SellerStatus;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.common.geo.GeoUtils;
import com.apnadda.discovery.client.CatalogClient;
import com.apnadda.discovery.client.InventoryClient;
import com.apnadda.discovery.client.SellerClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ComparisonEngineService {

    private final CatalogClient catalogClient;
    private final SellerClient sellerClient;
    private final InventoryClient inventoryClient;

    public PriceComparisonResultDto compareOffers(UUID canonicalProductId,
                                                  UUID variantId,
                                                  Double userLat,
                                                  Double userLng,
                                                  String postalCode,
                                                  Double radiusKm,
                                                  String sortBy) {
        ApiResponse<CanonicalProductDto> productResp = catalogClient.getProductById(canonicalProductId);
        if (productResp == null || productResp.getData() == null) {
            throw new ResourceNotFoundException("Canonical product not found: " + canonicalProductId);
        }
        CanonicalProductDto canonicalProduct = productResp.getData();

        ApiResponse<List<SellerListingDto>> listingsResp = inventoryClient.getProductListings(canonicalProductId);
        List<SellerListingDto> listings = (listingsResp != null && listingsResp.getData() != null)
                ? listingsResp.getData() : Collections.emptyList();

        ApiResponse<List<ShopDto>> shopsResp = sellerClient.getShops(null, null, null, null, null);
        Map<UUID, ShopDto> shopMap = (shopsResp != null && shopsResp.getData() != null)
                ? shopsResp.getData().stream().collect(Collectors.toMap(ShopDto::getId, Function.identity(), (a, b) -> a))
                : Collections.emptyMap();

        double effectiveRadius = radiusKm != null ? radiusKm : 15.0;

        List<ProductVariantDto> productVariants = canonicalProduct.getVariants() != null
                ? canonicalProduct.getVariants()
                : Collections.emptyList();

        UUID selectedVariantId = variantId;
        if (selectedVariantId == null && !productVariants.isEmpty()) {
            selectedVariantId = productVariants.stream()
                    .filter(v -> listings.stream().anyMatch(l -> v.getId().equals(l.getVariantId())))
                    .map(ProductVariantDto::getId)
                    .findFirst()
                    .orElse(productVariants.get(0).getId());
        }
        UUID defaultVariantId = !productVariants.isEmpty() ? productVariants.get(0).getId() : null;
        Map<UUID, ProductVariantDto> variantMap = productVariants.stream()
                .collect(Collectors.toMap(ProductVariantDto::getId, Function.identity(), (a, b) -> a));

        List<ProductOfferDto> offers = new ArrayList<>();
        for (SellerListingDto listing : listings) {
            if (listing.getStatus() != ListingStatus.ACTIVE) continue;

            if (selectedVariantId != null) {
                if (listing.getVariantId() != null && !selectedVariantId.equals(listing.getVariantId())) {
                    continue;
                }
                if (listing.getVariantId() == null && !selectedVariantId.equals(defaultVariantId)) {
                    continue;
                }
            }

            ShopDto shop = shopMap.get(listing.getShopId());
            if (shop == null) continue;
            if (shop.getStatus() != SellerStatus.ACTIVE && shop.getStatus() != SellerStatus.APPROVED) continue;

            Double distanceKm = null;
            if (userLat != null && userLng != null && shop.getLatitude() != null && shop.getLongitude() != null) {
                distanceKm = GeoUtils.calculateDistanceKm(userLat, userLng, shop.getLatitude(), shop.getLongitude());
            }

            boolean hasPostalCode = postalCode != null && !postalCode.isBlank();
            boolean pinMatches = hasPostalCode &&
                    (postalCode.equals(shop.getPostalCode()) ||
                     (shop.getServiceablePostalCodes() != null && shop.getServiceablePostalCodes().contains(postalCode)));

            boolean geoMatches = distanceKm != null && distanceKm <= effectiveRadius;

            if (hasPostalCode) {
                if (!pinMatches && !geoMatches) {
                    continue;
                }
            } else if (userLat != null && userLng != null) {
                if (!geoMatches) {
                    continue;
                }
            }

            int avail = listing.getAvailableStock() != null ? listing.getAvailableStock() : 0;
            boolean meetsMin = shop.getMinOrderAmount() == null ||
                    listing.getSellingPrice().compareTo(shop.getMinOrderAmount()) >= 0;

            BigDecimal deliveryFee = shop.isDeliveryAvailable()
                    ? GeoUtils.computeDeliveryFee(
                            distanceKm,
                            shop.getBaseDeliveryFee(),
                            shop.getFreeDeliveryThreshold(),
                            listing.getSellingPrice())
                    : BigDecimal.ZERO;

            UUID effVariantId = listing.getVariantId() != null ? listing.getVariantId() : selectedVariantId;
            ProductVariantDto matchedVar = effVariantId != null ? variantMap.get(effVariantId) : null;

            ProductOfferDto offer = ProductOfferDto.builder()
                    .listingId(listing.getId())
                    .variantId(effVariantId)
                    .variantLabel(matchedVar != null ? matchedVar.getLabel() : listing.getVariantLabel())
                    .shopId(shop.getId())
                    .shopName(shop.getShopName())
                    .shopLocality(shop.getLocality())
                    .shopCity(shop.getCity())
                    .mrp(listing.getMrp())
                    .productPrice(listing.getSellingPrice())
                    .discountPercentage(listing.getDiscountPercentage())
                    .availableStock(avail)
                    .inStock(avail > 0)
                    .distanceKm(distanceKm)
                    .minOrderAmount(shop.getMinOrderAmount())
                    .deliveryAvailable(shop.isDeliveryAvailable())
                    .pickupAvailable(shop.isPickupAvailable())
                    .meetsMinOrder(meetsMin)
                    .deliveryFee(deliveryFee)
                    .freeDeliveryApplied(deliveryFee.compareTo(BigDecimal.ZERO) == 0)
                    .estimatedTotalCost(listing.getSellingPrice().add(deliveryFee))
                    .build();

            offers.add(offer);
        }

        if (!offers.isEmpty()) {
            ProductOfferDto lowestPriceOffer = offers.stream()
                    .filter(ProductOfferDto::isInStock)
                    .min(Comparator.comparing(ProductOfferDto::getProductPrice))
                    .orElseGet(() -> offers.stream()
                            .min(Comparator.comparing(ProductOfferDto::getProductPrice))
                            .orElse(offers.get(0)));
            lowestPriceOffer.setLowestProductPrice(true);

            ProductOfferDto lowestTotalCostOffer = offers.stream()
                    .filter(ProductOfferDto::isInStock)
                    .min(Comparator.comparing(ProductOfferDto::getEstimatedTotalCost))
                    .orElseGet(() -> offers.stream()
                            .min(Comparator.comparing(ProductOfferDto::getEstimatedTotalCost))
                            .orElse(offers.get(0)));
            lowestTotalCostOffer.setLowestTotalCost(true);

            ProductOfferDto nearestOffer = offers.stream()
                    .filter(o -> o.getDistanceKm() != null)
                    .min(Comparator.comparing(ProductOfferDto::getDistanceKm))
                    .orElse(null);
            if (nearestOffer != null) {
                nearestOffer.setNearestShop(true);
            }

            ProductOfferDto bestOffer = offers.stream()
                    .filter(o -> o.isInStock() && o.isMeetsMinOrder())
                    .min(Comparator.comparing(ProductOfferDto::getEstimatedTotalCost))
                    .orElse(lowestTotalCostOffer);
            bestOffer.setBestOverallOffer(true);

            if ("LOWEST_TOTAL_COST".equalsIgnoreCase(sortBy)) {
                offers.sort(Comparator.comparing(ProductOfferDto::getEstimatedTotalCost));
            } else if ("NEAREST".equalsIgnoreCase(sortBy)) {
                offers.sort(Comparator.comparing(o -> o.getDistanceKm() != null ? o.getDistanceKm() : Double.MAX_VALUE));
            } else {
                offers.sort(Comparator.comparing(ProductOfferDto::getProductPrice));
            }

            String locInfo = "Standard Area";
            if (postalCode != null && !postalCode.isBlank()) {
                locInfo = "PIN " + postalCode;
            } else if (userLat != null && userLng != null) {
                locInfo = String.format("Location (%.3f, %.3f) within %.1f km", userLat, userLng, effectiveRadius);
            }

            return PriceComparisonResultDto.builder()
                    .canonicalProduct(canonicalProduct)
                    .selectedVariantId(selectedVariantId)
                    .offers(offers)
                    .totalEligibleOffers(offers.size())
                    .lowestProductPrice(lowestPriceOffer.getProductPrice())
                    .lowestEstimatedTotalCost(lowestTotalCostOffer.getEstimatedTotalCost())
                    .bestPriceOffer(lowestPriceOffer)
                    .bestTotalCostOffer(lowestTotalCostOffer)
                    .nearestOffer(nearestOffer)
                    .searchLocationInfo(locInfo)
                    .build();
        }

        return PriceComparisonResultDto.builder()
                .canonicalProduct(canonicalProduct)
                .selectedVariantId(selectedVariantId)
                .offers(Collections.emptyList())
                .totalEligibleOffers(0)
                .searchLocationInfo("No eligible sellers found in your area")
                .build();
    }

    public List<ProductSearchHighlightDto> searchCanonicalWithPriceHighlights(String query,
                                                                            String category,
                                                                            String brand,
                                                                            Double userLat,
                                                                            Double userLng,
                                                                            String postalCode,
                                                                            Double radiusKm,
                                                                            int page,
                                                                            int size) {
        ApiResponse<PageResponse<CanonicalProductDto>> productsResp =
                catalogClient.getProducts(query, category, brand, page, size);

        if (productsResp == null || productsResp.getData() == null || productsResp.getData().getContent() == null) {
            return Collections.emptyList();
        }

        List<CanonicalProductDto> products = productsResp.getData().getContent();
        List<ProductSearchHighlightDto> enrichedResults = new ArrayList<>();

        for (CanonicalProductDto prod : products) {
            ProductSearchHighlightDto.ProductSearchHighlightDtoBuilder builder = ProductSearchHighlightDto.builder()
                    .product(prod)
                    .eligibleOffersCount(0)
                    .inStock(false);

            try {
                PriceComparisonResultDto comp = compareOffers(prod.getId(), null, userLat, userLng, postalCode, radiusKm, "LOWEST_PRICE");
                ProductOfferDto best = comp.getBestPriceOffer();
                boolean anyInStock = comp.getOffers() != null && comp.getOffers().stream().anyMatch(ProductOfferDto::isInStock);
                builder
                        .eligibleOffersCount(comp.getTotalEligibleOffers())
                        .lowestPrice(comp.getLowestProductPrice())
                        .bestOfferMrp(best != null ? best.getMrp() : null)
                        .bestDiscountPercentage(best != null ? best.getDiscountPercentage() : null)
                        .lowestTotalCost(comp.getLowestEstimatedTotalCost())
                        .bestPriceListingId(best != null ? best.getListingId() : null)
                        .bestPriceVariantId(best != null ? best.getVariantId() : comp.getSelectedVariantId())
                        .bestPriceShopId(best != null ? best.getShopId() : null)
                        .bestPriceShopName(best != null ? best.getShopName() : null)
                        .nearestDistanceKm(comp.getNearestOffer() != null ? comp.getNearestOffer().getDistanceKm() : null)
                        .inStock(anyInStock)
                        .variants(prod.getVariants() != null ? prod.getVariants() : Collections.emptyList());
            } catch (Exception e) {
                log.debug("Failed to enrich search highlight for product {}: {}", prod.getId(), e.getMessage());
            }

            enrichedResults.add(builder.build());
        }

        return enrichedResults;
    }
}
