package com.apnadda.order.entity;

import java.util.UUID;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fulfillment_group_id", nullable = false)
    private FulfillmentGroup fulfillmentGroup;

    @Column(name = "listing_id", nullable = false)
    private UUID listingId;

    @Column(name = "canonical_product_id", nullable = false)
    private UUID canonicalProductId;

    @Column(name = "variant_id")
    private UUID variantId;

    @Column(name = "variant_label")
    private String variantLabel;

    @Column(name = "product_name", nullable = false)
    private String productName;

    private String brand;
    private String unit;

    @Column(name = "package_size")
    private BigDecimal packageSize;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "unit_price_snapshot", nullable = false)
    private BigDecimal unitPriceSnapshot;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "item_subtotal", nullable = false)
    private BigDecimal itemSubtotal;
}
