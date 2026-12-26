package com.apnadda.common.dto;

import java.util.UUID;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.common.enums.PaymentStatus;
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
public class PaymentDto {
    private UUID id;
    private UUID orderId;
    private String transactionReference;
    private BigDecimal amount;
    private PaymentMethod paymentMethod;
    private PaymentStatus status;
    private String responsePayload;
    private boolean simulatedMode;
    private LocalDateTime createdAt;
}
