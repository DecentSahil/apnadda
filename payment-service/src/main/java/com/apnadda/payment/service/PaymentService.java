package com.apnadda.payment.service;

import com.apnadda.common.dto.PaymentDto;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.common.enums.PaymentStatus;
import com.apnadda.common.exception.BadRequestException;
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
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentTransactionRepository paymentRepository;

    @Value("${payments.simulated-mode:true}")
    private boolean simulatedMode = true;

    @Transactional
    public PaymentDto initiatePayment(UUID orderId, BigDecimal amount, PaymentMethod method) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than zero.");
        }

        List<PaymentTransaction> existing = paymentRepository.findByOrderId(orderId);
        for (PaymentTransaction t : existing) {
            if (t.getStatus() == PaymentStatus.COMPLETED || t.getStatus() == PaymentStatus.PENDING) {
                return mapToDto(t);
            }
        }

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
        if (!simulatedMode) {
            throw new BadRequestException("Simulated payment confirmation is disabled in this environment.");
        }
        PaymentTransaction tx = paymentRepository.findByTransactionReference(transactionReference)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionReference));

        if (tx.getStatus() == PaymentStatus.COMPLETED || tx.getStatus() == PaymentStatus.FAILED) {
            throw new BadRequestException("Transaction is already finalized with status: " + tx.getStatus());
        }

        tx.setStatus(succeed ? PaymentStatus.COMPLETED : PaymentStatus.FAILED);
        tx.setResponsePayload("{\"simulatedStatus\": \"" + tx.getStatus() + "\", \"timestamp\": \"" + LocalDateTime.now() + "\"}");
        tx.setUpdatedAt(LocalDateTime.now());

        PaymentTransaction saved = paymentRepository.save(tx);
        return mapToDto(saved);
    }

    public PaymentDto getPaymentForOrder(UUID orderId) {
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
