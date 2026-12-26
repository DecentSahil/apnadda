package com.apnadda.inventory.service;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.SellerListingDto;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.common.enums.ListingStatus;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.inventory.client.SellerClient;
import com.apnadda.inventory.entity.SellerListing;
import com.apnadda.inventory.repository.SellerListingRepository;
import feign.FeignException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final SellerListingRepository listingRepository;
    private final SellerClient sellerClient;

    private void verifyShopOwnership(UUID shopId, UserPrincipal principal) {
        if (principal == null) {
            throw new ForbiddenException("Authentication required to modify shop inventory.");
        }
        if (principal.getRole() == Role.ADMIN) {
            return;
        }
        try {
            ApiResponse<ShopDto> response = sellerClient.getShopById(shopId);
            ShopDto shop = response != null ? response.getData() : null;
            if (shop == null) {
                throw new ResourceNotFoundException("Shop not found with id: " + shopId);
            }
            if (!principal.getId().equals(shop.getSellerUserId())) {
                throw new ForbiddenException("You are not authorized to modify inventory for shop #" + shopId);
            }
        } catch (FeignException.NotFound e) {
            throw new ResourceNotFoundException("Shop not found with id: " + shopId);
        } catch (FeignException e) {
            log.error("Failed to verify shop ownership for shopId={} userId={}", shopId, principal.getId(), e);
            throw new ForbiddenException("Unable to verify shop ownership right now.");
        }
    }

    @Transactional
    public SellerListingDto createListing(SellerListingDto dto, UUID sellerShopId, UserPrincipal principal) {
        verifyShopOwnership(sellerShopId, principal);
        if (dto.getShopId() == null || !dto.getShopId().equals(sellerShopId)) {
            throw new ForbiddenException("Cannot create listing for another seller's shop.");
        }
        if (dto.getCanonicalProductId() == null || dto.getMrp() == null || dto.getSellingPrice() == null
                || dto.getMrp().compareTo(java.math.BigDecimal.ZERO) <= 0
                || dto.getSellingPrice().compareTo(java.math.BigDecimal.ZERO) <= 0
                || dto.getSellingPrice().compareTo(dto.getMrp()) > 0) {
            throw new BadRequestException("Valid canonicalProductId, positive MRP, and sellingPrice <= MRP are required.");
        }

        if (dto.getVariantId() != null) {
            listingRepository.findByShopIdAndVariantId(dto.getShopId(), dto.getVariantId())
                    .ifPresent(existing -> {
                        throw new BadRequestException("Listing already exists for this product variant in your shop.");
                    });
        } else {
            listingRepository.findByShopIdAndCanonicalProductId(dto.getShopId(), dto.getCanonicalProductId())
                    .ifPresent(existing -> {
                        throw new BadRequestException("Listing already exists for product ID: " + dto.getCanonicalProductId() + " in your shop.");
                    });
        }

        int stock = dto.getStockQuantity() != null ? Math.max(0, dto.getStockQuantity()) : 0;
        int minQty = dto.getMinOrderQuantity() != null ? Math.max(1, dto.getMinOrderQuantity()) : 1;
        int maxQty = dto.getMaxOrderQuantity() != null ? Math.max(minQty, dto.getMaxOrderQuantity()) : Math.max(minQty, 20);
        SellerListing listing = SellerListing.builder()
                .shopId(dto.getShopId())
                .canonicalProductId(dto.getCanonicalProductId())
                .variantId(dto.getVariantId())
                .mrp(dto.getMrp())
                .sellingPrice(dto.getSellingPrice())
                .stockQuantity(stock)
                .minOrderQuantity(minQty)
                .maxOrderQuantity(maxQty)
                .status(stock > 0 ? ListingStatus.ACTIVE : ListingStatus.OUT_OF_STOCK)
                .build();
        listing.calculateDiscount();

        SellerListing saved = listingRepository.save(listing);
        return mapToDto(saved);
    }

    @Transactional
    public SellerListingDto updateListing(UUID listingId, SellerListingDto dto, UUID sellerShopId, UserPrincipal principal) {
        verifyShopOwnership(sellerShopId, principal);
        SellerListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (!listing.getShopId().equals(sellerShopId)) {
            throw new ForbiddenException("Unauthorized to modify another shop's listing.");
        }

        if (dto.getMrp() != null) listing.setMrp(dto.getMrp());
        if (dto.getSellingPrice() != null) listing.setSellingPrice(dto.getSellingPrice());
        if (listing.getSellingPrice().compareTo(listing.getMrp()) > 0) {
            throw new BadRequestException("Selling price cannot exceed MRP.");
        }
        listing.calculateDiscount();
        if (dto.getStockQuantity() != null) {
            if (dto.getStockQuantity() < listing.getReservedQuantity()) {
                throw new BadRequestException("Stock quantity cannot be less than reserved quantity (" + listing.getReservedQuantity() + ").");
            }
            listing.setStockQuantity(dto.getStockQuantity());
        }
        if (dto.getMinOrderQuantity() != null) listing.setMinOrderQuantity(dto.getMinOrderQuantity());
        if (dto.getMaxOrderQuantity() != null) listing.setMaxOrderQuantity(dto.getMaxOrderQuantity());
        if (dto.getStatus() != null) {
            if (dto.getStatus() == ListingStatus.ACTIVE && listing.getAvailableStock() <= 0) {
                listing.setStatus(ListingStatus.OUT_OF_STOCK);
            } else {
                listing.setStatus(dto.getStatus());
            }
        }
        listing.setUpdatedAt(LocalDateTime.now());

        return mapToDto(listingRepository.save(listing));
    }

    @Transactional
    public SellerListingDto updateStock(UUID listingId, int newStock, UUID sellerShopId, UserPrincipal principal) {
        verifyShopOwnership(sellerShopId, principal);
        if (newStock < 0) {
            throw new BadRequestException("Stock quantity cannot be negative.");
        }
        SellerListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (!listing.getShopId().equals(sellerShopId)) {
            throw new ForbiddenException("Unauthorized to modify stock for another shop.");
        }
        if (newStock < listing.getReservedQuantity()) {
            throw new BadRequestException("Stock quantity cannot be less than reserved quantity (" + listing.getReservedQuantity() + ").");
        }

        listing.setStockQuantity(newStock);
        listing.setUpdatedAt(LocalDateTime.now());
        return mapToDto(listingRepository.save(listing));
    }

    public List<SellerListingDto> getShopListings(UUID shopId) {
        return listingRepository.findByShopId(shopId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<SellerListingDto> getActiveListingsForCanonicalProduct(UUID canonicalProductId) {
        return listingRepository.findByCanonicalProductIdAndStatus(canonicalProductId, ListingStatus.ACTIVE).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<SellerListingDto> getActiveListingsForCanonicalProducts(List<UUID> canonicalProductIds) {
        return listingRepository.findByCanonicalProductIdInAndStatus(canonicalProductIds, ListingStatus.ACTIVE).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public SellerListingDto getListingById(UUID listingId) {
        SellerListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));
        return mapToDto(listing);
    }

    @Transactional
    public boolean reserveStock(UUID listingId, int quantity) {
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero.");
        }
        SellerListing listing = listingRepository.findByIdWithLock(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (listing.getStatus() != ListingStatus.ACTIVE || listing.getAvailableStock() < quantity) {
            return false;
        }

        listing.setReservedQuantity(listing.getReservedQuantity() + quantity);
        if (listing.getAvailableStock() <= 0 && listing.getStatus() == ListingStatus.ACTIVE) {
            listing.setStatus(ListingStatus.OUT_OF_STOCK);
        }
        listing.setUpdatedAt(LocalDateTime.now());
        listingRepository.save(listing);
        return true;
    }

    @Transactional
    public void releaseStock(UUID listingId, int quantity) {
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero.");
        }
        SellerListing listing = listingRepository.findByIdWithLock(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (listing.getReservedQuantity() < quantity) {
            throw new BadRequestException("Cannot release more stock than currently reserved.");
        }

        listing.setReservedQuantity(listing.getReservedQuantity() - quantity);
        if (listing.getAvailableStock() > 0 && listing.getStatus() == ListingStatus.OUT_OF_STOCK) {
            listing.setStatus(ListingStatus.ACTIVE);
        }
        listing.setUpdatedAt(LocalDateTime.now());
        listingRepository.save(listing);
    }

    @Transactional
    public void commitStock(UUID listingId, int quantity) {
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero.");
        }
        SellerListing listing = listingRepository.findByIdWithLock(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (listing.getReservedQuantity() < quantity || listing.getStockQuantity() < quantity) {
            throw new BadRequestException("Insufficient reserved or total stock to commit.");
        }

        listing.setReservedQuantity(listing.getReservedQuantity() - quantity);
        listing.setStockQuantity(listing.getStockQuantity() - quantity);
        listing.setUpdatedAt(LocalDateTime.now());
        listingRepository.save(listing);
    }

    @Transactional
    public void restoreStock(UUID listingId, int quantity) {
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero.");
        }
        SellerListing listing = listingRepository.findByIdWithLock(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        listing.setStockQuantity(listing.getStockQuantity() + quantity);
        listing.setUpdatedAt(LocalDateTime.now());
        listingRepository.save(listing);
    }

    public SellerListingDto mapToDto(SellerListing l) {
        return SellerListingDto.builder()
                .id(l.getId())
                .shopId(l.getShopId())
                .canonicalProductId(l.getCanonicalProductId())
                .variantId(l.getVariantId())
                .mrp(l.getMrp())
                .sellingPrice(l.getSellingPrice())
                .discountPercentage(l.getDiscountPercentage())
                .stockQuantity(l.getStockQuantity())
                .reservedQuantity(l.getReservedQuantity())
                .availableStock(l.getAvailableStock())
                .minOrderQuantity(l.getMinOrderQuantity())
                .maxOrderQuantity(l.getMaxOrderQuantity())
                .status(l.getStatus())
                .createdAt(l.getCreatedAt())
                .updatedAt(l.getUpdatedAt())
                .build();
    }
}
