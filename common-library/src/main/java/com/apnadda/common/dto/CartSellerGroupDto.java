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
public class CartSellerGroupDto {
    private UUID shopId;
    private String shopName;
    @Builder.Default
    private List<CartItemDto> items = new ArrayList<>();
    @Builder.Default
    private BigDecimal groupSubtotal = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal deliveryFee = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal groupTotal = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal minOrderAmount = BigDecimal.ZERO;
    @Builder.Default
    private boolean meetsMinOrder = true;
    @Builder.Default
    private BigDecimal baseDeliveryFee = BigDecimal.valueOf(30.00);
    @Builder.Default
    private BigDecimal freeDeliveryThreshold = BigDecimal.valueOf(499.00);
    @Builder.Default
    private boolean deliveryAvailable = true;
    @Builder.Default
    private boolean pickupAvailable = true;
}
