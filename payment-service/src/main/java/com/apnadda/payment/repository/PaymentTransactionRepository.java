package com.apnadda.payment.repository;

import java.util.UUID;
import com.apnadda.payment.entity.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, UUID> {
    List<PaymentTransaction> findByOrderId(UUID orderId);
    Optional<PaymentTransaction> findByTransactionReference(String transactionReference);
}
