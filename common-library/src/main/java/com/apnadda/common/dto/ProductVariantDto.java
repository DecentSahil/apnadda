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
public class ProductVariantDto {
    private Long id;
    private Long canonicalProductId;
    private String label;
    private String unit;
    private BigDecimal packageSize;
    private String barcode;
    private String imageUrl;
    @Builder.Default
    private boolean active = true;
}
