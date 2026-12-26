package com.apnadda.common.dto;

import java.util.UUID;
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
public class CartItemDto {
    private UUID id;
    private UUID listingId;
    private UUID canonicalProductId;
    private UUID variantId;
    private String variantLabel;
    private String productName;
    private String brand;
    private String unit;
    private BigDecimal packageSize;
    private String imageUrl;
    private UUID shopId;
    private String shopName;
    private BigDecimal unitPrice;
    private Integer quantity;
    private BigDecimal subtotal;
    private Integer availableStock;
    private boolean inStock;
}
