package com.apnadda.catalog.controller;

import com.apnadda.catalog.entity.Category;
import com.apnadda.catalog.service.CatalogService;
import com.apnadda.catalog.storage.ImageStorageService;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.CanonicalProductDto;
import com.apnadda.common.dto.PageResponse;
import com.apnadda.common.dto.ProductVariantDto;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/v1/catalog")
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;
    private final ImageStorageService imageStorageService;

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<PageResponse<CanonicalProductDto>>> getProducts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<CanonicalProductDto> results = catalogService.searchProducts(query, category, brand, page, size);
        return ResponseEntity.ok(ApiResponse.success(results));
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ApiResponse<CanonicalProductDto>> getProductById(@PathVariable Long id) {
        CanonicalProductDto product = catalogService.getProductById(id);
        return ResponseEntity.ok(ApiResponse.success(product));
    }

    @PostMapping("/products")
    @PreAuthorize("hasAnyRole('ADMIN', 'SELLER')")
    public ResponseEntity<ApiResponse<CanonicalProductDto>> createProduct(@RequestBody CanonicalProductDto dto) {
        CanonicalProductDto created = catalogService.createProduct(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Product created", created));
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CanonicalProductDto>> updateProduct(@PathVariable Long id, @RequestBody CanonicalProductDto dto) {
        CanonicalProductDto updated = catalogService.updateProduct(id, dto);
        return ResponseEntity.ok(ApiResponse.success("Product updated", updated));
    }

    @PostMapping("/products/{productId}/variants")
    @PreAuthorize("hasAnyRole('ADMIN', 'SELLER')")
    public ResponseEntity<ApiResponse<ProductVariantDto>> addVariant(
            @PathVariable Long productId,
            @RequestBody ProductVariantDto dto) {
        ProductVariantDto created = catalogService.addVariant(productId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Variant added", created));
    }

    @PutMapping("/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductVariantDto>> updateVariant(
            @PathVariable Long variantId,
            @RequestBody ProductVariantDto dto) {
        ProductVariantDto updated = catalogService.updateVariant(variantId, dto);
        return ResponseEntity.ok(ApiResponse.success("Variant updated", updated));
    }

    @DeleteMapping("/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteVariant(@PathVariable Long variantId) {
        catalogService.deleteVariant(variantId);
        return ResponseEntity.ok(ApiResponse.success("Variant deleted", null));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<Category>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(catalogService.getAllCategories()));
    }

    @GetMapping("/brands")
    public ResponseEntity<ApiResponse<List<String>>> getBrands() {
        return ResponseEntity.ok(ApiResponse.success(catalogService.getAllBrands()));
    }

    @PostMapping(value = "/images/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'SELLER')")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadProductImage(@RequestParam("file") MultipartFile file) {
        String imageUrl = imageStorageService.store(file);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Image uploaded successfully", Map.of("imageUrl", imageUrl)));
    }

    @GetMapping("/images/{filename:.+}")
    public ResponseEntity<Resource> serveProductImage(@PathVariable String filename) {
        Resource file = imageStorageService.loadAsResource(filename);
        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        try {
            String detected = Files.probeContentType(file.getFile().toPath());
            if (detected != null) {
                mediaType = MediaType.parseMediaType(detected);
            }
        } catch (IOException ignored) {
            String lower = filename.toLowerCase();
            if (lower.endsWith(".png")) mediaType = MediaType.IMAGE_PNG;
            else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) mediaType = MediaType.IMAGE_JPEG;
            else if (lower.endsWith(".gif")) mediaType = MediaType.IMAGE_GIF;
            else if (lower.endsWith(".webp")) mediaType = MediaType.parseMediaType("image/webp");
        }
        return ResponseEntity.ok()
                .contentType(mediaType)
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS))
                .body(file);
    }
}
