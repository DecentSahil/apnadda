package com.apnadda.seller.repository;

import java.util.UUID;
import com.apnadda.common.enums.SellerStatus;
import com.apnadda.seller.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShopRepository extends JpaRepository<Shop, UUID> {
    Optional<Shop> findBySellerUserId(UUID sellerUserId);
    List<Shop> findByStatus(SellerStatus status);
    List<Shop> findByStatusIn(List<SellerStatus> statuses);

    @Query("SELECT s FROM Shop s WHERE s.status = :status AND :postalCode MEMBER OF s.serviceablePostalCodes")
    List<Shop> findByStatusAndPostalCodeServed(@Param("status") SellerStatus status, @Param("postalCode") String postalCode);

    @Query("SELECT s FROM Shop s WHERE s.status = :status AND LOWER(s.shopCategory) = LOWER(:category)")
    List<Shop> findByStatusAndShopCategory(@Param("status") SellerStatus status, @Param("category") String category);
}
