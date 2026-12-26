package com.apnadda.payment.service;

import com.apnadda.common.dto.PaymentDto;
import com.apnadda.common.enums.PaymentMethod;
import com.apnadda.common.enums.PaymentStatus;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.payment.entity.PaymentTransaction;
import com.apnadda.payment.repository.PaymentTransactionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentTransactionRepository paymentRepository;

    @InjectMocks
    private PaymentService paymentService;

    @Test
    void initiatePayment_CreatesPendingTransaction() {
        UUID orderId = UUID.randomUUID();
        when(paymentRepository.save(any(PaymentTransaction.class))).thenAnswer(inv -> {
            PaymentTransaction tx = inv.getArgument(0);
            tx.setId(UUID.randomUUID());
            return tx;
        });

        PaymentDto dto = paymentService.initiatePayment(orderId, BigDecimal.valueOf(450), PaymentMethod.ONLINE_SIMULATED);

        assertNotNull(dto);
        assertEquals(orderId, dto.getOrderId());
        assertEquals(PaymentStatus.PENDING, dto.getStatus());
        assertTrue(dto.getTransactionReference().startsWith("TXN-"));
    }

    @Test
    void simulateConfirm_TransitionsToCompletedOrFailed() {
        UUID orderId = UUID.randomUUID();
        PaymentTransaction tx = PaymentTransaction.builder()
                .id(UUID.randomUUID())
                .orderId(orderId)
                .transactionReference("TXN-ABC123")
                .amount(BigDecimal.valueOf(450))
                .paymentMethod(PaymentMethod.ONLINE_SIMULATED)
                .status(PaymentStatus.PENDING)
                .build();

        when(paymentRepository.findByTransactionReference("TXN-ABC123")).thenReturn(Optional.of(tx));
        when(paymentRepository.save(any(PaymentTransaction.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentDto completed = paymentService.simulateConfirm("TXN-ABC123", true);
        assertEquals(PaymentStatus.COMPLETED, completed.getStatus());

        tx.setStatus(PaymentStatus.PENDING);
        PaymentDto failed = paymentService.simulateConfirm("TXN-ABC123", false);
        assertEquals(PaymentStatus.FAILED, failed.getStatus());
    }

    @Test
    void getPaymentForOrder_NotFound_ThrowsResourceNotFound() {
        UUID missingOrderId = UUID.randomUUID();
        when(paymentRepository.findByOrderId(missingOrderId)).thenReturn(Collections.emptyList());

        assertThrows(ResourceNotFoundException.class, () -> paymentService.getPaymentForOrder(missingOrderId));
    }
}
