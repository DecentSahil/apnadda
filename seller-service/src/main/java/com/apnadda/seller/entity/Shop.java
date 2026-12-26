package com.apnadda.seller.entity;

import java.util.UUID;
import com.apnadda.common.enums.SellerStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "shops")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shop {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(name = "seller_user_id", nullable = false, unique = true)
    private UUID sellerUserId;

    @Column(name = "shop_name", nullable = false)
    private String shopName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "shop_category")
    private String shopCategory;

    @Column(name = "contact_phone", nullable = false)
    private String contactPhone;

    @Column(name = "contact_email")
    private String contactEmail;

    @Column(name = "address_line", nullable = false)
    private String addressLine;

    private String locality;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(name = "postal_code", nullable = false)
    private String postalCode;

    private Double latitude;
    private Double longitude;

    @Builder.Default
    @Column(name = "delivery_radius_km")
    private Double deliveryRadiusKm = 5.0;

    @Builder.Default
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "shop_serviceable_pin_codes", joinColumns = @JoinColumn(name = "shop_id"))
    @Column(name = "postal_code")
    private List<String> serviceablePostalCodes = new ArrayList<>();

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SellerStatus status = SellerStatus.PROFILE_INCOMPLETE;

    @Column(name = "rejection_reason")
    private String rejectionReason;

    @Builder.Default
    @Column(name = "min_order_amount")
    private BigDecimal minOrderAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "base_delivery_fee")
    private BigDecimal baseDeliveryFee = BigDecimal.valueOf(30.00);

    @Builder.Default
    @Column(name = "free_delivery_threshold")
    private BigDecimal freeDeliveryThreshold = BigDecimal.valueOf(499.00);

    @Builder.Default
    @Column(name = "delivery_available")
    private boolean deliveryAvailable = true;

    @Builder.Default
    @Column(name = "pickup_available")
    private boolean pickupAvailable = true;

    @Builder.Default
    @Column(name = "opening_time")
    private String openingTime = "08:00";

    @Builder.Default
    @Column(name = "closing_time")
    private String closingTime = "21:00";

    @Builder.Default
    @Column(name = "open_today")
    private boolean openToday = true;

    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
}
