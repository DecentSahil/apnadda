package com.apnadda.catalog.repository;

import java.util.UUID;
import com.apnadda.catalog.entity.CanonicalProduct;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CanonicalProductRepository extends JpaRepository<CanonicalProduct, UUID>, JpaSpecificationExecutor<CanonicalProduct> {

    Page<CanonicalProduct> findByActiveTrue(Pageable pageable);

    Optional<CanonicalProduct> findByBarcode(String barcode);

    Optional<CanonicalProduct> findByNameIgnoreCase(String name);

    @Query("SELECT DISTINCT p.brand FROM CanonicalProduct p WHERE p.active = true ORDER BY p.brand ASC")
    List<String> findDistinctBrands();

    @Query("SELECT DISTINCT p.category FROM CanonicalProduct p WHERE p.active = true ORDER BY p.category ASC")
    List<String> findDistinctCategories();
}
