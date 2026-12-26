package com.apnadda.common.dto;

import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PriceComparisonResultDto {
    private CanonicalProductDto canonicalProduct;
    private UUID selectedVariantId;
    private List<ProductOfferDto> offers;
    private int totalEligibleOffers;
    private BigDecimal lowestProductPrice;
    private BigDecimal lowestEstimatedTotalCost;
    private ProductOfferDto bestPriceOffer;
    private ProductOfferDto bestTotalCostOffer;
    private ProductOfferDto nearestOffer;
    private String searchLocationInfo;
}
