package com.apnadda.catalog.repository;

import com.apnadda.catalog.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    List<ProductVariant> findByCanonicalProductIdOrderByPackageSizeAsc(Long canonicalProductId);
    Optional<ProductVariant> findByBarcode(String barcode);
}
