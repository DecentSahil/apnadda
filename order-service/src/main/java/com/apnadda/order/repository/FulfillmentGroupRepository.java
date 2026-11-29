package com.apnadda.order.repository;

import com.apnadda.common.enums.OrderStatus;
import com.apnadda.order.entity.FulfillmentGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FulfillmentGroupRepository extends JpaRepository<FulfillmentGroup, Long> {
    List<FulfillmentGroup> findByShopIdOrderByCreatedAtDesc(Long shopId);
    List<FulfillmentGroup> findByShopIdAndStatus(Long shopId, OrderStatus status);
}
