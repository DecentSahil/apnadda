package com.apnadda.catalog.config;

import java.util.UUID;
import com.apnadda.catalog.entity.CanonicalProduct;
import com.apnadda.catalog.entity.Category;
import com.apnadda.catalog.entity.ProductVariant;
import com.apnadda.catalog.repository.CanonicalProductRepository;
import com.apnadda.catalog.repository.CategoryRepository;
import com.apnadda.catalog.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final CanonicalProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository variantRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (categoryRepository.count() == 0) {
            List<Category> categories = Arrays.asList(
                    Category.builder().name("Atta, Flours & Sooji").description("Fresh grains and whole flours").iconUrl("https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200").build(),
                    Category.builder().name("Edible Oils & Ghee").description("Pure cooking oils, mustard, and ghee").iconUrl("https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=200").build(),
                    Category.builder().name("Dairy & Eggs").description("Milk, butter, paneer, and farm fresh eggs").iconUrl("https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200").build(),
                    Category.builder().name("Rice, Dals & Pulses").description("Basmati rice, toor dal, moong, and chana").iconUrl("https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200").build(),
                    Category.builder().name("Snacks & Beverages").description("Biscuits, tea, coffee, and instant noodles").iconUrl("https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=200").build(),
                    Category.builder().name("Cleaning & Household").description("Detergents, soaps, and home care").iconUrl("https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=200").build()
            );
            categoryRepository.saveAll(categories);
            log.info("Initialized {} categories", categories.size());
        }

        if (productRepository.count() == 0) {
            List<CanonicalProduct> products = Arrays.asList(
                    CanonicalProduct.builder()
                            .name("Aashirvaad Superior MP Sharbati Atta 5 kg")
                            .brand("Aashirvaad")
                            .category("Atta, Flours & Sooji")
                            .subcategory("Atta")
                            .description("100% pure whole wheat grain flour made with MP Sharbati wheat.")
                            .unit("kg")
                            .packageSize(BigDecimal.valueOf(5.0))
                            .barcode("890103038101")
                            .imageUrl("https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400")
                            .build(),

                    CanonicalProduct.builder()
                            .name("Aashirvaad Superior MP Atta 10 kg")
                            .brand("Aashirvaad")
                            .category("Atta, Flours & Sooji")
                            .subcategory("Atta")
                            .description("Wholesome goodness of whole wheat flour for soft rotis.")
                            .unit("kg")
                            .packageSize(BigDecimal.valueOf(10.0))
                            .barcode("890103038102")
                            .imageUrl("https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400")
                            .build(),

                    CanonicalProduct.builder()
                            .name("Fortune Sunlite Refined Sunflower Oil 1 L")
                            .brand("Fortune")
                            .category("Edible Oils & Ghee")
                            .subcategory("Refined Oil")
                            .description("Light and healthy refined sunflower oil enriched with vitamins.")
                            .unit("ltr")
                            .packageSize(BigDecimal.valueOf(1.0))
                            .barcode("890600728101")
                            .imageUrl("https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400")
                            .build(),

                    CanonicalProduct.builder()
                            .name("Amul Salted Butter 500 g")
                            .brand("Amul")
                            .category("Dairy & Eggs")
                            .subcategory("Butter")
                            .description("Utterly butterly delicious pasteurized table butter from Amul.")
                            .unit("gm")
                            .packageSize(BigDecimal.valueOf(500.0))
                            .barcode("890126201005")
                            .imageUrl("https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400")
                            .build(),

                    CanonicalProduct.builder()
                            .name("Tata Salt Vacuum Evaporated Iodised Salt 1 kg")
                            .brand("Tata Salt")
                            .category("Snacks & Beverages")
                            .subcategory("Salt")
                            .description("Desh ka namak, vacuum evaporated iodized salt.")
                            .unit("kg")
                            .packageSize(BigDecimal.valueOf(1.0))
                            .barcode("890103000101")
                            .imageUrl("https://images.unsplash.com/photo-1518110903415-8462050c0b44?w=400")
                            .build(),

                    CanonicalProduct.builder()
                            .name("India Gate Basmati Rice Feast Rozzana 5 kg")
                            .brand("India Gate")
                            .category("Rice, Dals & Pulses")
                            .subcategory("Basmati Rice")
                            .description("UUID-grain aromatic basmati rice for daily feast.")
                            .unit("kg")
                            .packageSize(BigDecimal.valueOf(5.0))
                            .barcode("890146300101")
                            .imageUrl("https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400")
                            .build(),

                    CanonicalProduct.builder()
                            .name("Maggi 2-Minute Masala Instant Noodles 420 g (Pack of 6)")
                            .brand("Nestle Maggi")
                            .category("Snacks & Beverages")
                            .subcategory("Instant Noodles")
                            .description("Favorite 2-minute instant noodles with signature tastemaker spices.")
                            .unit("gm")
                            .packageSize(BigDecimal.valueOf(420.0))
                            .barcode("890105885201")
                            .imageUrl("https://images.unsplash.com/photo-1612927601601-6638404737ce?w=400")
                            .build(),

                    CanonicalProduct.builder()
                            .name("Surf Excel Quick Wash Detergent Powder 2 kg")
                            .brand("Surf Excel")
                            .category("Cleaning & Household")
                            .subcategory("Detergent")
                            .description("Faster stain removal and gentle on fabric with quick wash formula.")
                            .unit("kg")
                            .packageSize(BigDecimal.valueOf(2.0))
                            .barcode("890103058201")
                            .imageUrl("https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400")
                            .build()
            );
            productRepository.saveAll(products);
            log.info("Initialized {} canonical products", products.size());
        }

        // Backfill default ProductVariant for any existing CanonicalProduct without variants
        int backfilled = 0;
        for (CanonicalProduct p : productRepository.findAll()) {
            if (p.getVariants() == null || p.getVariants().isEmpty()) {
                String cleanSize = p.getPackageSize() != null
                        ? p.getPackageSize().stripTrailingZeros().toPlainString()
                        : "1";
                String label = cleanSize + (p.getUnit() != null ? " " + p.getUnit() : "");
                ProductVariant variant = ProductVariant.builder()
                        .canonicalProduct(p)
                        .label(label)
                        .unit(p.getUnit() != null ? p.getUnit() : "pcs")
                        .packageSize(p.getPackageSize() != null ? p.getPackageSize() : BigDecimal.ONE)
                        .barcode(p.getBarcode())
                        .imageUrl(p.getImageUrl())
                        .active(p.isActive())
                        .build();
                variantRepository.save(variant);
                backfilled++;
            }
        }
        if (backfilled > 0) {
            log.info("Backfilled default variants for {} canonical products", backfilled);
        }
    }
}
