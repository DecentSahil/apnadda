package com.apnadda.catalog.repository;

import java.util.UUID;
import com.apnadda.catalog.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, UUID> {
    List<ProductVariant> findByCanonicalProductIdOrderByPackageSizeAsc(UUID canonicalProductId);
    Optional<ProductVariant> findByBarcode(String barcode);
}
