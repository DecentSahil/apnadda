package com.apnadda.cart.repository;

import java.util.UUID;
import com.apnadda.cart.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, UUID> {
    List<CartItem> findByUserId(UUID userId);
    Optional<CartItem> findByUserIdAndListingId(UUID userId, UUID listingId);
    void deleteByUserId(UUID userId);
}
