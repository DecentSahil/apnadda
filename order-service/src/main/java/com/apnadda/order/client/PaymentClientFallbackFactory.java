package com.apnadda.order.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.PaymentDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Slf4j
@Component
public class PaymentClientFallbackFactory implements FallbackFactory<PaymentClient> {

    @Override
    public PaymentClient create(Throwable cause) {
        return (token, orderId) -> {
            log.warn("Fallback triggered for order PaymentClient.getPaymentByOrderId({}): {}", orderId, cause.getMessage());
            return ApiResponse.error("Payment service temporarily unavailable");
        };
    }
}
