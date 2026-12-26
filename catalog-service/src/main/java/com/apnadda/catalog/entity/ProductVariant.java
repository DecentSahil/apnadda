package com.apnadda.catalog.entity;

import java.util.UUID;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_variants", indexes = {
        @Index(name = "idx_variant_canonical_product", columnList = "canonical_product_id"),
        @Index(name = "idx_variant_barcode", columnList = "barcode")
})
@Getter
@Setter
@ToString(exclude = "canonicalProduct")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "canonical_product_id", nullable = false)
    private CanonicalProduct canonicalProduct;

    @Column(nullable = false)
    private String label;

    @Column(nullable = false)
    private String unit;

    @Column(name = "package_size", nullable = false)
    private BigDecimal packageSize;

    private String barcode;

    @Column(name = "image_url")
    private String imageUrl;

    @Builder.Default
    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
}
