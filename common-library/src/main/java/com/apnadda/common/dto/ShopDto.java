package com.apnadda.common.dto;

import com.apnadda.common.enums.SellerStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShopDto {
    private Long id;
    private Long sellerUserId;
    private String shopName;
    private String description;
    private String shopCategory;
    private String contactPhone;
    private String contactEmail;
    private String addressLine;
    private String locality;
    private String city;
    private String state;
    private String postalCode;
    private Double latitude;
    private Double longitude;
    private Double deliveryRadiusKm;
    private List<String> serviceablePostalCodes;
    private SellerStatus status;
    private String rejectionReason;
    private BigDecimal minOrderAmount;
    private BigDecimal baseDeliveryFee;
    private BigDecimal freeDeliveryThreshold;
    private boolean deliveryAvailable;
    private boolean pickupAvailable;
    private String openingTime;
    private String closingTime;
    private boolean openToday;
    private Double distanceKm;
    private LocalDateTime createdAt;
}
