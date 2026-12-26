package com.apnadda.inventory.repository;

import java.util.UUID;
import com.apnadda.common.enums.ListingStatus;
import com.apnadda.inventory.entity.SellerListing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

@Repository
public interface SellerListingRepository extends JpaRepository<SellerListing, UUID> {

    List<SellerListing> findByShopId(UUID shopId);

    List<SellerListing> findByCanonicalProductId(UUID canonicalProductId);

    List<SellerListing> findByCanonicalProductIdAndStatus(UUID canonicalProductId, ListingStatus status);

    List<SellerListing> findByCanonicalProductIdInAndStatus(List<UUID> canonicalProductIds, ListingStatus status);

    Optional<SellerListing> findByShopIdAndCanonicalProductId(UUID shopId, UUID canonicalProductId);

    Optional<SellerListing> findByShopIdAndVariantId(UUID shopId, UUID variantId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM SellerListing l WHERE l.id = :id")
    Optional<SellerListing> findByIdWithLock(@Param("id") UUID id);
}
