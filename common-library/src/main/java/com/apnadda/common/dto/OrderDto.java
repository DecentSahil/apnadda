package com.apnadda.common.dto;

import java.util.UUID;
import com.apnadda.common.enums.OrderStatus;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.common.enums.PaymentStatus;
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
public class OrderDto {
    private UUID id;
    private String orderNumber;
    private UUID customerUserId;
    private String customerName;
    private String customerPhone;
    private AddressDto deliveryAddress;
    private OrderStatus overallStatus;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private BigDecimal totalItemsAmount;
    private BigDecimal totalDeliveryAmount;
    private BigDecimal grandTotal;
    @Builder.Default
    private List<FulfillmentGroupDto> fulfillmentGroups = new ArrayList<>();
    private String cancellationReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
