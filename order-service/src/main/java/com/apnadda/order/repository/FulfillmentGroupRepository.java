package com.apnadda.order.repository;

import java.util.UUID;
import com.apnadda.common.enums.OrderStatus;
import com.apnadda.order.entity.FulfillmentGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FulfillmentGroupRepository extends JpaRepository<FulfillmentGroup, UUID> {
    List<FulfillmentGroup> findByShopIdOrderByCreatedAtDesc(UUID shopId);
    List<FulfillmentGroup> findByShopIdAndStatus(UUID shopId, OrderStatus status);
}
