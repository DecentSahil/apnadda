package com.apnadda.inventory.repository;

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
public interface SellerListingRepository extends JpaRepository<SellerListing, Long> {

    List<SellerListing> findByShopId(Long shopId);

    List<SellerListing> findByCanonicalProductId(Long canonicalProductId);

    List<SellerListing> findByCanonicalProductIdAndStatus(Long canonicalProductId, ListingStatus status);

    List<SellerListing> findByCanonicalProductIdInAndStatus(List<Long> canonicalProductIds, ListingStatus status);

    Optional<SellerListing> findByShopIdAndCanonicalProductId(Long shopId, Long canonicalProductId);

    Optional<SellerListing> findByShopIdAndVariantId(Long shopId, Long variantId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM SellerListing l WHERE l.id = :id")
    Optional<SellerListing> findByIdWithLock(@Param("id") Long id);
}
