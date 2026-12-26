package com.apnadda.common.dto;

import java.util.UUID;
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
    private UUID id;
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
    private Boolean active;
    private LocalDateTime createdAt;

    public boolean isActive() {
        return Boolean.TRUE.equals(active);
    }
}
