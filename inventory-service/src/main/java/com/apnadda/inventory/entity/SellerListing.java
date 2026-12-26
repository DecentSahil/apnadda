package com.apnadda.inventory.entity;

import java.util.UUID;
import com.apnadda.common.enums.ListingStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Entity
@Table(name = "seller_listings", uniqueConstraints = {
        @UniqueConstraint(name = "uk_shop_variant", columnNames = {"shop_id", "variant_id"})
}, indexes = {
        @Index(name = "idx_listing_canonical_product", columnList = "canonical_product_id"),
        @Index(name = "idx_listing_variant", columnList = "variant_id"),
        @Index(name = "idx_listing_shop", columnList = "shop_id"),
        @Index(name = "idx_listing_status", columnList = "status")
})
@Getter
@Setter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SellerListing {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(name = "shop_id", nullable = false)
    private UUID shopId;

    @Column(name = "canonical_product_id", nullable = false)
    private UUID canonicalProductId;

    @Column(name = "variant_id")
    private UUID variantId;

    @Column(nullable = false)
    private BigDecimal mrp;

    @Column(name = "selling_price", nullable = false)
    private BigDecimal sellingPrice;

    @Builder.Default
    @Column(name = "discount_percentage")
    private BigDecimal discountPercentage = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "stock_quantity", nullable = false)
    private Integer stockQuantity = 0;

    @Builder.Default
    @Column(name = "reserved_quantity", nullable = false)
    private Integer reservedQuantity = 0;

    @Builder.Default
    @Column(name = "min_order_quantity")
    private Integer minOrderQuantity = 1;

    @Builder.Default
    @Column(name = "max_order_quantity")
    private Integer maxOrderQuantity = 20;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ListingStatus status = ListingStatus.ACTIVE;

    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PrePersist
    @PreUpdate
    public void calculateDiscount() {
        if (mrp != null && sellingPrice != null && mrp.compareTo(BigDecimal.ZERO) > 0 && mrp.compareTo(sellingPrice) > 0) {
            BigDecimal diff = mrp.subtract(sellingPrice);
            this.discountPercentage = diff.divide(mrp, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(1, RoundingMode.HALF_UP);
        } else {
            this.discountPercentage = BigDecimal.ZERO;
        }
    }

    public int getAvailableStock() {
        return Math.max(0, (stockQuantity != null ? stockQuantity : 0) - (reservedQuantity != null ? reservedQuantity : 0));
    }

    public void setMrp(BigDecimal mrp) {
        this.mrp = mrp;
        calculateDiscount();
    }

    public void setSellingPrice(BigDecimal sellingPrice) {
        this.sellingPrice = sellingPrice;
        calculateDiscount();
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
        if (getAvailableStock() <= 0 && this.status == ListingStatus.ACTIVE) {
            this.status = ListingStatus.OUT_OF_STOCK;
        } else if (getAvailableStock() > 0 && this.status == ListingStatus.OUT_OF_STOCK) {
            this.status = ListingStatus.ACTIVE;
        }
    }
}
