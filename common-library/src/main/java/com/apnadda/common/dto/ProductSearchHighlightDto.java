package com.apnadda.common.dto;

import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductSearchHighlightDto {
    private CanonicalProductDto product;
    private Integer eligibleOffersCount;
    private BigDecimal lowestPrice;
    private BigDecimal bestOfferMrp;
    private BigDecimal bestDiscountPercentage;
    private BigDecimal lowestTotalCost;
    private UUID bestPriceListingId;
    private UUID bestPriceVariantId;
    private UUID bestPriceShopId;
    private String bestPriceShopName;
    private Double nearestDistanceKm;
    private boolean inStock;
    @Builder.Default
    private List<ProductVariantDto> variants = new ArrayList<>();
}
