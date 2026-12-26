package com.apnadda.catalog.entity;

import java.util.UUID;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "canonical_products", indexes = {
        @Index(name = "idx_canonical_category", columnList = "category"),
        @Index(name = "idx_canonical_brand", columnList = "brand"),
        @Index(name = "idx_canonical_name", columnList = "name")
})
@Getter
@Setter
@ToString(exclude = "variants")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CanonicalProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String brand;

    @Column(nullable = false)
    private String category;

    private String subcategory;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String unit;

    @Column(name = "package_size", nullable = false)
    private BigDecimal packageSize;

    private String barcode;

    @Column(name = "image_url")
    private String imageUrl;

    @Builder.Default
    @OneToMany(mappedBy = "canonicalProduct", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("packageSize ASC")
    private List<ProductVariant> variants = new ArrayList<>();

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
