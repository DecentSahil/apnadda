package com.apnadda.inventory.service;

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

    private void verifyShopOwnership(Long shopId, UserPrincipal principal) {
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
    public SellerListingDto createListing(SellerListingDto dto, Long sellerShopId, UserPrincipal principal) {
        verifyShopOwnership(sellerShopId, principal);
        if (!dto.getShopId().equals(sellerShopId)) {
            throw new ForbiddenException("Cannot create listing for another seller's shop.");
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

        int stock = dto.getStockQuantity() != null ? dto.getStockQuantity() : 0;
        SellerListing listing = SellerListing.builder()
                .shopId(dto.getShopId())
                .canonicalProductId(dto.getCanonicalProductId())
                .variantId(dto.getVariantId())
                .mrp(dto.getMrp())
                .sellingPrice(dto.getSellingPrice())
                .stockQuantity(stock)
                .minOrderQuantity(dto.getMinOrderQuantity() != null ? dto.getMinOrderQuantity() : 1)
                .maxOrderQuantity(dto.getMaxOrderQuantity() != null ? dto.getMaxOrderQuantity() : 20)
                .status(stock > 0 ? ListingStatus.ACTIVE : ListingStatus.OUT_OF_STOCK)
                .build();
        listing.calculateDiscount();

        SellerListing saved = listingRepository.save(listing);
        return mapToDto(saved);
    }

    @Transactional
    public SellerListingDto updateListing(Long listingId, SellerListingDto dto, Long sellerShopId, UserPrincipal principal) {
        verifyShopOwnership(sellerShopId, principal);
        SellerListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (!listing.getShopId().equals(sellerShopId)) {
            throw new ForbiddenException("Unauthorized to modify another shop's listing.");
        }

        if (dto.getMrp() != null) listing.setMrp(dto.getMrp());
        if (dto.getSellingPrice() != null) listing.setSellingPrice(dto.getSellingPrice());
        if (dto.getStockQuantity() != null) listing.setStockQuantity(dto.getStockQuantity());
        if (dto.getMinOrderQuantity() != null) listing.setMinOrderQuantity(dto.getMinOrderQuantity());
        if (dto.getMaxOrderQuantity() != null) listing.setMaxOrderQuantity(dto.getMaxOrderQuantity());
        if (dto.getStatus() != null) listing.setStatus(dto.getStatus());
        listing.setUpdatedAt(LocalDateTime.now());

        return mapToDto(listingRepository.save(listing));
    }

    @Transactional
    public SellerListingDto updateStock(Long listingId, int newStock, Long sellerShopId, UserPrincipal principal) {
        verifyShopOwnership(sellerShopId, principal);
        SellerListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (!listing.getShopId().equals(sellerShopId)) {
            throw new ForbiddenException("Unauthorized to modify stock for another shop.");
        }

        listing.setStockQuantity(newStock);
        if (newStock <= 0 && listing.getStatus() == ListingStatus.ACTIVE) {
            listing.setStatus(ListingStatus.OUT_OF_STOCK);
        } else if (newStock > 0 && listing.getStatus() == ListingStatus.OUT_OF_STOCK) {
            listing.setStatus(ListingStatus.ACTIVE);
        }
        listing.setUpdatedAt(LocalDateTime.now());
        return mapToDto(listingRepository.save(listing));
    }

    public List<SellerListingDto> getShopListings(Long shopId) {
        return listingRepository.findByShopId(shopId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<SellerListingDto> getActiveListingsForCanonicalProduct(Long canonicalProductId) {
        return listingRepository.findByCanonicalProductIdAndStatus(canonicalProductId, ListingStatus.ACTIVE).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<SellerListingDto> getActiveListingsForCanonicalProducts(List<Long> canonicalProductIds) {
        return listingRepository.findByCanonicalProductIdInAndStatus(canonicalProductIds, ListingStatus.ACTIVE).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public SellerListingDto getListingById(Long listingId) {
        SellerListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));
        return mapToDto(listing);
    }

    @Transactional
    public boolean reserveStock(Long listingId, int quantity) {
        SellerListing listing = listingRepository.findByIdWithLock(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        if (listing.getStatus() != ListingStatus.ACTIVE || listing.getAvailableStock() < quantity) {
            return false;
        }

        listing.setReservedQuantity(listing.getReservedQuantity() + quantity);
        listing.setUpdatedAt(LocalDateTime.now());
        listingRepository.save(listing);
        return true;
    }

    @Transactional
    public void releaseStock(Long listingId, int quantity) {
        SellerListing listing = listingRepository.findByIdWithLock(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        int newReserved = Math.max(0, listing.getReservedQuantity() - quantity);
        listing.setReservedQuantity(newReserved);
        listing.setUpdatedAt(LocalDateTime.now());
        listingRepository.save(listing);
    }

    @Transactional
    public void commitStock(Long listingId, int quantity) {
        SellerListing listing = listingRepository.findByIdWithLock(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

        int newReserved = Math.max(0, listing.getReservedQuantity() - quantity);
        int newStock = Math.max(0, listing.getStockQuantity() - quantity);

        listing.setReservedQuantity(newReserved);
        listing.setStockQuantity(newStock);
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
