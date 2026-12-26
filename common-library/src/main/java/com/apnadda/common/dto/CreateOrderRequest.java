package com.apnadda.common.dto;

import java.util.UUID;
import com.apnadda.common.enums.FulfillmentType;
import com.apnadda.common.enums.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateOrderRequest {
    @NotNull(message = "Delivery address ID is required")
    private UUID addressId;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;

    private Map<UUID, FulfillmentType> fulfillmentPreferences;

    private String notes;
}
