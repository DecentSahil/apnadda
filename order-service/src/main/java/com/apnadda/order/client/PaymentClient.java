package com.apnadda.order.client;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.PaymentDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.UUID;

@FeignClient(name = "payment-service", url = "${services.payment.url:http://localhost:8089}", fallbackFactory = PaymentClientFallbackFactory.class)
public interface PaymentClient {

    @GetMapping("/api/v1/payments/order/{orderId}")
    ApiResponse<PaymentDto> getPaymentByOrderId(@RequestHeader("Authorization") String token, @PathVariable("orderId") UUID orderId);
}
