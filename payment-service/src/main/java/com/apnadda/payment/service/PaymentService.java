package com.apnadda.payment.service;

import com.apnadda.common.dto.PaymentDto;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.common.enums.PaymentStatus;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.payment.entity.PaymentTransaction;
import com.apnadda.payment.repository.PaymentTransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentTransactionRepository paymentRepository;

    @Value("${payments.simulated-mode:true}")
    private boolean simulatedMode;

    @Transactional
    public PaymentDto initiatePayment(Long orderId, BigDecimal amount, PaymentMethod method) {
        String payload = (method == PaymentMethod.CASH_ON_DELIVERY)
                ? "{\"type\": \"COD\", \"note\": \"Payment to be collected on delivery\"}"
                : "{\"type\": \"SIMULATED_ONLINE\", \"provider\": \"locaLift SimGateway\"}";

        PaymentTransaction tx = PaymentTransaction.builder()
                .orderId(orderId)
                .amount(amount)
                .paymentMethod(method)
                .simulatedMode(simulatedMode)
                .transactionReference("TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase())
                .status(PaymentStatus.PENDING)
                .responsePayload(payload)
                .build();

        PaymentTransaction saved = paymentRepository.save(tx);
        return mapToDto(saved);
    }

    @Transactional
    public PaymentDto simulateConfirm(String transactionReference, boolean succeed) {
        PaymentTransaction tx = paymentRepository.findByTransactionReference(transactionReference)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionReference));

        tx.setStatus(succeed ? PaymentStatus.COMPLETED : PaymentStatus.FAILED);
        tx.setResponsePayload("{\"simulatedStatus\": \"" + tx.getStatus() + "\", \"timestamp\": \"" + LocalDateTime.now() + "\"}");
        tx.setUpdatedAt(LocalDateTime.now());

        PaymentTransaction saved = paymentRepository.save(tx);
        return mapToDto(saved);
    }

    public PaymentDto getPaymentForOrder(Long orderId) {
        PaymentTransaction tx = paymentRepository.findByOrderId(orderId).stream()
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("No payment found for order: " + orderId));
        return mapToDto(tx);
    }

    private PaymentDto mapToDto(PaymentTransaction tx) {
        return PaymentDto.builder()
                .id(tx.getId())
                .orderId(tx.getOrderId())
                .transactionReference(tx.getTransactionReference())
                .amount(tx.getAmount())
                .paymentMethod(tx.getPaymentMethod())
                .status(tx.getStatus())
                .responsePayload(tx.getResponsePayload())
                .simulatedMode(tx.isSimulatedMode())
                .createdAt(tx.getCreatedAt())
                .build();
    }
}
