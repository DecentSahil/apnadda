package com.apnadda.common.dto;

import java.util.UUID;
import com.apnadda.common.enums.ListingStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SellerListingDto {
    private UUID id;
    private UUID shopId;
    private String shopName;
    private UUID canonicalProductId;
    private UUID variantId;
    private String variantLabel;
    private CanonicalProductDto canonicalProduct;
    private BigDecimal mrp;
    private BigDecimal sellingPrice;
    private BigDecimal discountPercentage;
    private Integer stockQuantity;
    private Integer reservedQuantity;
    private Integer availableStock;
    private Integer minOrderQuantity;
    private Integer maxOrderQuantity;
    private ListingStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
