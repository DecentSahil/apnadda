package com.apnadda.catalog.service;

import com.apnadda.catalog.entity.CanonicalProduct;
import com.apnadda.catalog.entity.ProductVariant;
import com.apnadda.catalog.repository.CanonicalProductRepository;
import com.apnadda.catalog.repository.CategoryRepository;
import com.apnadda.catalog.repository.ProductVariantRepository;
import com.apnadda.common.dto.CanonicalProductDto;
import com.apnadda.common.dto.ProductVariantDto;
import com.apnadda.common.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CatalogServiceTest {

    @Mock
    private CanonicalProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductVariantRepository variantRepository;

    @InjectMocks
    private CatalogService catalogService;

    @Test
    void createProduct_WithExplicitVariants_SavesProductAndVariants() {
        CanonicalProductDto req = CanonicalProductDto.builder()
                .name("Amul Salted Butter")
                .brand("Amul")
                .category("Dairy & Eggs")
                .unit("gm")
                .packageSize(BigDecimal.valueOf(500))
                .variants(Arrays.asList(
                        ProductVariantDto.builder().label("100 gm").unit("gm").packageSize(BigDecimal.valueOf(100)).active(true).build(),
                        ProductVariantDto.builder().label("500 gm").unit("gm").packageSize(BigDecimal.valueOf(500)).active(true).build()
                ))
                .build();

        UUID prodId = UUID.randomUUID();
        when(productRepository.findByNameIgnoreCase("Amul Salted Butter")).thenReturn(Optional.empty());
        when(productRepository.save(any(CanonicalProduct.class))).thenAnswer(inv -> {
            CanonicalProduct p = inv.getArgument(0);
            p.setId(prodId);
            return p;
        });
        when(variantRepository.save(any(ProductVariant.class))).thenAnswer(inv -> {
            ProductVariant v = inv.getArgument(0);
            v.setId(UUID.randomUUID());
            return v;
        });

        CanonicalProductDto result = catalogService.createProduct(req);

        assertNotNull(result);
        assertEquals(prodId, result.getId());
        assertEquals(2, result.getVariants().size());
        verify(variantRepository, times(2)).save(any(ProductVariant.class));
    }

    @Test
    void createProduct_WithoutVariants_CreatesDefaultVariant() {
        CanonicalProductDto req = CanonicalProductDto.builder()
                .name("Tata Salt")
                .brand("Tata Salt")
                .category("Spices, Salt & Sugar")
                .unit("kg")
                .packageSize(BigDecimal.valueOf(1))
                .build();

        when(productRepository.findByNameIgnoreCase("Tata Salt")).thenReturn(Optional.empty());
        when(productRepository.save(any(CanonicalProduct.class))).thenAnswer(inv -> {
            CanonicalProduct p = inv.getArgument(0);
            p.setId(UUID.randomUUID());
            return p;
        });
        when(variantRepository.save(any(ProductVariant.class))).thenAnswer(inv -> {
            ProductVariant v = inv.getArgument(0);
            v.setId(UUID.randomUUID());
            return v;
        });

        CanonicalProductDto result = catalogService.createProduct(req);

        assertEquals(1, result.getVariants().size());
        verify(variantRepository, times(1)).save(any(ProductVariant.class));
    }

    @Test
    void createProduct_ExistingBarcode_ReturnsExisting() {
        UUID existingId = UUID.randomUUID();
        CanonicalProduct existing = CanonicalProduct.builder()
                .id(existingId)
                .name("Existing Product")
                .brand("Brand")
                .category("Dairy & Eggs")
                .unit("kg")
                .packageSize(BigDecimal.ONE)
                .build();

        CanonicalProductDto req = CanonicalProductDto.builder()
                .barcode("8901234567890")
                .name("Existing Product")
                .build();

        when(productRepository.findByBarcode("8901234567890")).thenReturn(Optional.of(existing));

        CanonicalProductDto result = catalogService.createProduct(req);

        assertEquals(existingId, result.getId());
        verify(productRepository, never()).save(any());
    }

    @Test
    void getProductById_NotFound_ThrowsResourceNotFound() {
        UUID missingId = UUID.randomUUID();
        when(productRepository.findById(missingId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> catalogService.getProductById(missingId));
    }
}
