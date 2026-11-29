package com.apnadda.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CanonicalProductDto {
    private Long id;
    private String name;
    private String brand;
    private String category;
    private String subcategory;
    private String description;
    private String unit;
    private BigDecimal packageSize;
    private String barcode;
    private String imageUrl;
    @Builder.Default
    private List<ProductVariantDto> variants = new ArrayList<>();
    private boolean active;
    private LocalDateTime createdAt;
}
