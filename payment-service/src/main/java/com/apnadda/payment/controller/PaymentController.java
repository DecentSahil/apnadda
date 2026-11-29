package com.apnadda.payment.controller;

import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.PaymentDto;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/initiate")
    public ResponseEntity<ApiResponse<PaymentDto>> initiatePayment(
            @RequestParam Long orderId,
            @RequestParam BigDecimal amount,
            @RequestParam PaymentMethod paymentMethod) {

        PaymentDto dto = paymentService.initiatePayment(orderId, amount, paymentMethod);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @PostMapping("/{ref}/simulate-confirm")
    public ResponseEntity<ApiResponse<PaymentDto>> simulateConfirm(
            @PathVariable String ref,
            @RequestParam(defaultValue = "true") boolean success) {

        PaymentDto dto = paymentService.simulateConfirm(ref, success);
        return ResponseEntity.ok(ApiResponse.success("Simulated payment completed", dto));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<ApiResponse<PaymentDto>> getPaymentByOrderId(@PathVariable Long orderId) {
        PaymentDto dto = paymentService.getPaymentForOrder(orderId);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }
}
