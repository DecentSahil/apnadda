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
public class OrderItemDto {
    private Long id;
    private Long listingId;
    private Long canonicalProductId;
    private Long variantId;
    private String variantLabel;
    private String productName;
    private String brand;
    private String unit;
    private BigDecimal packageSize;
    private String imageUrl;
    private BigDecimal unitPriceSnapshot;
    private Integer quantity;
    private BigDecimal itemSubtotal;
}
