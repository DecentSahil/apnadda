package com.apnadda.common.dto;

import java.util.UUID;
import com.apnadda.common.enums.FulfillmentType;
import com.apnadda.common.enums.OrderStatus;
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
public class FulfillmentGroupDto {
    private UUID id;
    private UUID orderId;
    private UUID shopId;
    private String shopName;
    private String shopContactPhone;
    private FulfillmentType fulfillmentType;
    private OrderStatus status;
    private BigDecimal subtotal;
    private BigDecimal deliveryFee;
    private BigDecimal groupTotal;
    @Builder.Default
    private List<OrderItemDto> items = new ArrayList<>();
    private LocalDateTime estimatedDeliveryTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
