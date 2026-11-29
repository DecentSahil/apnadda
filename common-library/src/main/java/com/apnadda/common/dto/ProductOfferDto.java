package com.apnadda.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductOfferDto {
    private Long listingId;
    private Long variantId;
    private String variantLabel;
    private Long shopId;
    private String shopName;
    private String shopLocality;
    private String shopCity;
    private BigDecimal mrp;
    private BigDecimal productPrice;
    private BigDecimal discountPercentage;
    private Integer availableStock;
    private boolean inStock;

    private Double distanceKm;
    private BigDecimal deliveryFee;
    private boolean freeDeliveryApplied;
    private BigDecimal minOrderAmount;
    private boolean meetsMinOrder;
    private boolean deliveryAvailable;
    private boolean pickupAvailable;

    private BigDecimal estimatedTotalCost;

    private boolean lowestProductPrice;
    private boolean lowestTotalCost;
    private boolean nearestShop;
    private boolean bestOverallOffer;
}
