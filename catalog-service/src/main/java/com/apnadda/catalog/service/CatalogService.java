package com.apnadda.catalog.service;

import java.util.UUID;
import com.apnadda.catalog.entity.CanonicalProduct;
import com.apnadda.catalog.entity.Category;
import com.apnadda.catalog.entity.ProductVariant;
import com.apnadda.catalog.repository.CanonicalProductRepository;
import com.apnadda.catalog.repository.CategoryRepository;
import com.apnadda.catalog.repository.ProductVariantRepository;
import com.apnadda.common.dto.CanonicalProductDto;
import com.apnadda.common.dto.PageResponse;
import com.apnadda.common.dto.ProductVariantDto;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ResourceNotFoundException;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CatalogService {

    private final CanonicalProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository variantRepository;

    @Transactional(readOnly = true)
    public PageResponse<CanonicalProductDto> searchProducts(String query, String category, String brand, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());

        Specification<CanonicalProduct> spec = (root, q, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }
            if (brand != null && !brand.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("brand")), brand.trim().toLowerCase()));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                Predicate nameLike = cb.like(cb.lower(root.get("name")), pattern);
                Predicate descLike = cb.like(cb.lower(root.get("description")), pattern);
                predicates.add(cb.or(nameLike, descLike));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<CanonicalProduct> result = productRepository.findAll(spec, pageable);

        List<CanonicalProductDto> dtos = result.getContent().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return new PageResponse<>(dtos, result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast());
    }

    @Transactional(readOnly = true)
    public CanonicalProductDto getProductById(UUID id) {
        CanonicalProduct product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Canonical product not found with id: " + id));
        return mapToDto(product);
    }

    @Transactional
    public CanonicalProductDto createProduct(CanonicalProductDto dto) {
        if (dto.getBarcode() != null && !dto.getBarcode().isBlank()) {
            Optional<CanonicalProduct> byBarcode = productRepository.findByBarcode(dto.getBarcode().trim());
            if (byBarcode.isPresent()) {
                return mapToDto(byBarcode.get());
            }
        }
        if (dto.getName() != null && !dto.getName().isBlank()) {
            Optional<CanonicalProduct> byName = productRepository.findByNameIgnoreCase(dto.getName().trim());
            if (byName.isPresent()) {
                return mapToDto(byName.get());
            }
        }

        if (dto.getName() == null || dto.getName().isBlank()
                || dto.getBrand() == null || dto.getBrand().isBlank()
                || dto.getCategory() == null || dto.getCategory().isBlank()) {
            throw new BadRequestException("Product name, brand, and category are required.");
        }

        CanonicalProduct product = CanonicalProduct.builder()
                .name(dto.getName().trim())
                .brand(dto.getBrand().trim())
                .category(dto.getCategory().trim())
                .subcategory(dto.getSubcategory() != null ? dto.getSubcategory().trim() : null)
                .description(dto.getDescription())
                .unit(dto.getUnit())
                .packageSize(dto.getPackageSize())
                .barcode(dto.getBarcode())
                .imageUrl(dto.getImageUrl())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();
        CanonicalProduct saved = productRepository.save(product);

        if (dto.getVariants() != null && !dto.getVariants().isEmpty()) {
            for (ProductVariantDto vDto : dto.getVariants()) {
                ProductVariant variant = ProductVariant.builder()
                        .canonicalProduct(saved)
                        .label(vDto.getLabel() != null && !vDto.getLabel().isBlank()
                                ? vDto.getLabel().trim()
                                : formatVariantLabel(vDto.getPackageSize(), vDto.getUnit()))
                        .unit(vDto.getUnit() != null ? vDto.getUnit() : saved.getUnit())
                        .packageSize(vDto.getPackageSize() != null ? vDto.getPackageSize() : saved.getPackageSize())
                        .barcode(vDto.getBarcode())
                        .imageUrl(vDto.getImageUrl())
                        .active(vDto.isActive())
                        .build();
                saved.getVariants().add(variantRepository.save(variant));
            }
        } else if (saved.getPackageSize() != null && saved.getUnit() != null) {
            ProductVariant defaultVariant = ProductVariant.builder()
                    .canonicalProduct(saved)
                    .label(formatVariantLabel(saved.getPackageSize(), saved.getUnit()))
                    .unit(saved.getUnit())
                    .packageSize(saved.getPackageSize())
                    .barcode(saved.getBarcode())
                    .imageUrl(saved.getImageUrl())
                    .active(true)
                    .build();
            saved.getVariants().add(variantRepository.save(defaultVariant));
        }

        return mapToDto(saved);
    }

    @Transactional
    public ProductVariantDto addVariant(UUID productId, ProductVariantDto dto) {
        CanonicalProduct product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Canonical product not found with id: " + productId));

        String label = dto.getLabel() != null && !dto.getLabel().isBlank()
                ? dto.getLabel().trim()
                : formatVariantLabel(dto.getPackageSize(), dto.getUnit());

        ProductVariant variant = ProductVariant.builder()
                .canonicalProduct(product)
                .label(label)
                .unit(dto.getUnit())
                .packageSize(dto.getPackageSize())
                .barcode(dto.getBarcode())
                .imageUrl(dto.getImageUrl())
                .active(true)
                .build();
        return mapVariantToDto(variantRepository.save(variant));
    }

    @Transactional
    public ProductVariantDto updateVariant(UUID variantId, ProductVariantDto dto) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Product variant not found with id: " + variantId));

        if (dto.getLabel() != null && !dto.getLabel().isBlank()) variant.setLabel(dto.getLabel().trim());
        if (dto.getUnit() != null) variant.setUnit(dto.getUnit());
        if (dto.getPackageSize() != null) variant.setPackageSize(dto.getPackageSize());
        if (dto.getBarcode() != null) variant.setBarcode(dto.getBarcode());
        if (dto.getImageUrl() != null) variant.setImageUrl(dto.getImageUrl());
        if (dto.getActive() != null) variant.setActive(dto.getActive());
        variant.setUpdatedAt(LocalDateTime.now());
        return mapVariantToDto(variantRepository.save(variant));
    }

    @Transactional
    public void deleteVariant(UUID variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Product variant not found with id: " + variantId));
        variantRepository.delete(variant);
    }

    private String formatVariantLabel(java.math.BigDecimal size, String unit) {
        if (size == null) return unit != null ? unit : "Standard";
        String cleanSize = size.stripTrailingZeros().toPlainString();
        return cleanSize + (unit != null ? " " + unit : "");
    }

    @Transactional
    public CanonicalProductDto updateProduct(UUID id, CanonicalProductDto dto) {
        CanonicalProduct product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Canonical product not found with id: " + id));

        if (dto.getName() != null) product.setName(dto.getName().trim());
        if (dto.getBrand() != null) product.setBrand(dto.getBrand().trim());
        if (dto.getCategory() != null) product.setCategory(dto.getCategory().trim());
        if (dto.getSubcategory() != null) product.setSubcategory(dto.getSubcategory().trim());
        if (dto.getDescription() != null) product.setDescription(dto.getDescription());
        if (dto.getUnit() != null) product.setUnit(dto.getUnit());
        if (dto.getPackageSize() != null) product.setPackageSize(dto.getPackageSize());
        if (dto.getBarcode() != null) product.setBarcode(dto.getBarcode());
        if (dto.getImageUrl() != null) product.setImageUrl(dto.getImageUrl());
        if (dto.getActive() != null) product.setActive(dto.getActive());
        product.setUpdatedAt(LocalDateTime.now());

        return mapToDto(productRepository.save(product));
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public List<String> getAllBrands() {
        return productRepository.findDistinctBrands();
    }

    public CanonicalProductDto mapToDto(CanonicalProduct p) {
        CanonicalProductDto dto = new CanonicalProductDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setBrand(p.getBrand());
        dto.setCategory(p.getCategory());
        dto.setSubcategory(p.getSubcategory());
        dto.setDescription(p.getDescription());
        dto.setUnit(p.getUnit());
        dto.setPackageSize(p.getPackageSize());
        dto.setBarcode(p.getBarcode());
        dto.setImageUrl(p.getImageUrl());
        if (p.getVariants() != null) {
            dto.setVariants(p.getVariants().stream()
                    .map(this::mapVariantToDto)
                    .collect(Collectors.toList()));
        }
        dto.setActive(p.isActive());
        dto.setCreatedAt(p.getCreatedAt());
        return dto;
    }

    public ProductVariantDto mapVariantToDto(ProductVariant v) {
        return ProductVariantDto.builder()
                .id(v.getId())
                .canonicalProductId(v.getCanonicalProduct().getId())
                .label(v.getLabel())
                .unit(v.getUnit())
                .packageSize(v.getPackageSize())
                .barcode(v.getBarcode())
                .imageUrl(v.getImageUrl())
                .active(v.isActive())
                .build();
    }
}
