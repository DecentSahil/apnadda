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
public class CartSummaryDto {
    private UUID customerUserId;
    @Builder.Default
    private List<CartSellerGroupDto> sellerGroups = new ArrayList<>();
    private int totalItemCount;
    @Builder.Default
    private BigDecimal totalItemsPrice = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal totalDeliveryFees = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal grandTotal = BigDecimal.ZERO;
}
