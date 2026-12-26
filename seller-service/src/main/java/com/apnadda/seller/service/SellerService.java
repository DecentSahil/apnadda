package com.apnadda.seller.service;

import java.util.UUID;
import com.apnadda.common.dto.ShopDto;
import com.apnadda.common.enums.SellerStatus;
import com.apnadda.common.exception.BadRequestException;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.common.geo.GeoUtils;
import com.apnadda.seller.entity.Shop;
import com.apnadda.seller.repository.ShopRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SellerService {

    private final ShopRepository shopRepository;

    public ShopDto getMyShop(UUID sellerUserId) {
        Shop shop = shopRepository.findBySellerUserId(sellerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("No shop registered yet for seller user: " + sellerUserId));
        return mapToDto(shop, null, null);
    }

    @Transactional
    public ShopDto createOrUpdateMyShop(UUID sellerUserId, ShopDto dto) {
        boolean isNew = shopRepository.findBySellerUserId(sellerUserId).isEmpty();
        Shop shop = shopRepository.findBySellerUserId(sellerUserId).orElseGet(Shop::new);

        if (isNew) {
            if (isBlank(dto.getShopName()) || isBlank(dto.getContactPhone()) || isBlank(dto.getAddressLine())
                    || isBlank(dto.getCity()) || isBlank(dto.getState()) || isBlank(dto.getPostalCode())) {
                throw new BadRequestException("shopName, contactPhone, addressLine, city, state, and postalCode are required to register a shop.");
            }
            shop.setDeliveryAvailable(dto.getDeliveryAvailable() != null ? dto.getDeliveryAvailable() : true);
            shop.setPickupAvailable(dto.getPickupAvailable() != null ? dto.getPickupAvailable() : true);
            shop.setOpenToday(dto.getOpenToday() != null ? dto.getOpenToday() : true);
        }

        shop.setSellerUserId(sellerUserId);
        if (dto.getShopName() != null) shop.setShopName(dto.getShopName().trim());
        if (dto.getDescription() != null) shop.setDescription(dto.getDescription().trim());
        if (dto.getShopCategory() != null) shop.setShopCategory(dto.getShopCategory().trim());
        if (dto.getContactPhone() != null) shop.setContactPhone(dto.getContactPhone().trim());
        if (dto.getContactEmail() != null) shop.setContactEmail(dto.getContactEmail().trim());
        if (dto.getAddressLine() != null) shop.setAddressLine(dto.getAddressLine().trim());
        if (dto.getLocality() != null) shop.setLocality(dto.getLocality().trim());
        if (dto.getCity() != null) shop.setCity(dto.getCity().trim());
        if (dto.getState() != null) shop.setState(dto.getState().trim());
        if (dto.getPostalCode() != null) shop.setPostalCode(dto.getPostalCode().trim());
        if (dto.getLatitude() != null) shop.setLatitude(dto.getLatitude());
        if (dto.getLongitude() != null) shop.setLongitude(dto.getLongitude());
        if (dto.getDeliveryRadiusKm() != null) shop.setDeliveryRadiusKm(dto.getDeliveryRadiusKm());
        if (dto.getServiceablePostalCodes() != null) shop.setServiceablePostalCodes(dto.getServiceablePostalCodes());
        if (dto.getMinOrderAmount() != null) shop.setMinOrderAmount(dto.getMinOrderAmount());
        if (dto.getBaseDeliveryFee() != null) shop.setBaseDeliveryFee(dto.getBaseDeliveryFee());
        if (dto.getFreeDeliveryThreshold() != null) shop.setFreeDeliveryThreshold(dto.getFreeDeliveryThreshold());
        if (dto.getDeliveryAvailable() != null) shop.setDeliveryAvailable(dto.getDeliveryAvailable());
        if (dto.getPickupAvailable() != null) shop.setPickupAvailable(dto.getPickupAvailable());
        if (dto.getOpeningTime() != null) shop.setOpeningTime(dto.getOpeningTime());
        if (dto.getClosingTime() != null) shop.setClosingTime(dto.getClosingTime());
        if (dto.getOpenToday() != null) shop.setOpenToday(dto.getOpenToday());
        shop.setUpdatedAt(LocalDateTime.now());

        if (shop.getStatus() == null) {
            shop.setStatus(SellerStatus.PROFILE_INCOMPLETE);
        }

        Shop saved = shopRepository.save(shop);
        return mapToDto(saved, null, null);
    }

    @Transactional
    public ShopDto submitForVerification(UUID sellerUserId) {
        Shop shop = shopRepository.findBySellerUserId(sellerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Shop profile must be filled before submitting for verification"));

        if (shop.getStatus() == SellerStatus.ACTIVE || shop.getStatus() == SellerStatus.APPROVED || shop.getStatus() == SellerStatus.SUSPENDED) {
            throw new BadRequestException("Shop in status " + shop.getStatus() + " cannot be submitted for verification.");
        }

        if (isBlank(shop.getShopName()) || isBlank(shop.getAddressLine()) || isBlank(shop.getCity())
                || isBlank(shop.getState()) || isBlank(shop.getPostalCode()) || isBlank(shop.getContactPhone())) {
            throw new BadRequestException("Incomplete shop profile. Please fill all required fields before submission.");
        }

        shop.setStatus(SellerStatus.PENDING_VERIFICATION);
        shop.setRejectionReason(null);
        shop.setUpdatedAt(LocalDateTime.now());
        Shop saved = shopRepository.save(shop);
        return mapToDto(saved, null, null);
    }

    private boolean isBlank(String val) {
        return val == null || val.isBlank();
    }

    public ShopDto getShopById(UUID shopId, Double userLat, Double userLng) {
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Shop not found with id: " + shopId));
        if (shop.getStatus() != SellerStatus.ACTIVE && shop.getStatus() != SellerStatus.APPROVED) {
            throw new ResourceNotFoundException("Shop not found with id: " + shopId);
        }
        return mapToDto(shop, userLat, userLng);
    }

    public List<ShopDto> getPublicShops(String category, String postalCode, Double userLat, Double userLng, Double radiusKm) {
        List<Shop> activeShops = shopRepository.findByStatusIn(Arrays.asList(SellerStatus.ACTIVE, SellerStatus.APPROVED));

        return activeShops.stream()
                .filter(s -> category == null || category.isBlank()
                        || (s.getShopCategory() != null && s.getShopCategory().equalsIgnoreCase(category.trim())))
                .map(s -> mapToDto(s, userLat, userLng))
                .filter(dto -> {
                    boolean hasPostalCode = postalCode != null && !postalCode.isBlank();
                    boolean pinMatches = hasPostalCode &&
                            (postalCode.equals(dto.getPostalCode()) ||
                             (dto.getServiceablePostalCodes() != null && dto.getServiceablePostalCodes().contains(postalCode)));

                    boolean geoMatches = dto.getDistanceKm() != null && radiusKm != null && dto.getDistanceKm() <= radiusKm;

                    if (hasPostalCode) {
                        return pinMatches || geoMatches;
                    }
                    if (userLat != null && userLng != null && radiusKm != null) {
                        return geoMatches;
                    }
                    return true;
                })
                .collect(Collectors.toList());
    }

    public List<ShopDto> getPendingShops() {
        return shopRepository.findByStatus(SellerStatus.PENDING_VERIFICATION).stream()
                .map(s -> mapToDto(s, null, null))
                .collect(Collectors.toList());
    }

    public List<ShopDto> getAllShopsForAdmin() {
        return shopRepository.findAll().stream()
                .map(s -> mapToDto(s, null, null))
                .collect(Collectors.toList());
    }

    @Transactional
    public ShopDto adminApproveShop(UUID shopId) {
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Shop not found with id: " + shopId));

        shop.setStatus(SellerStatus.ACTIVE);
        shop.setRejectionReason(null);
        shop.setUpdatedAt(LocalDateTime.now());
        return mapToDto(shopRepository.save(shop), null, null);
    }

    @Transactional
    public ShopDto adminRejectShop(UUID shopId, String reason) {
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Shop not found with id: " + shopId));

        shop.setStatus(SellerStatus.REJECTED);
        shop.setRejectionReason(reason);
        shop.setUpdatedAt(LocalDateTime.now());
        return mapToDto(shopRepository.save(shop), null, null);
    }

    @Transactional
    public ShopDto adminUpdateStatus(UUID shopId, SellerStatus newStatus) {
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Shop not found with id: " + shopId));

        shop.setStatus(newStatus);
        shop.setUpdatedAt(LocalDateTime.now());
        return mapToDto(shopRepository.save(shop), null, null);
    }

    private ShopDto mapToDto(Shop s, Double userLat, Double userLng) {
        Double distanceKm = null;
        if (userLat != null && userLng != null && s.getLatitude() != null && s.getLongitude() != null) {
            distanceKm = GeoUtils.calculateDistanceKm(userLat, userLng, s.getLatitude(), s.getLongitude());
        }

        return ShopDto.builder()
                .id(s.getId())
                .sellerUserId(s.getSellerUserId())
                .shopName(s.getShopName())
                .description(s.getDescription())
                .shopCategory(s.getShopCategory())
                .contactPhone(s.getContactPhone())
                .contactEmail(s.getContactEmail())
                .addressLine(s.getAddressLine())
                .locality(s.getLocality())
                .city(s.getCity())
                .state(s.getState())
                .postalCode(s.getPostalCode())
                .latitude(s.getLatitude())
                .longitude(s.getLongitude())
                .deliveryRadiusKm(s.getDeliveryRadiusKm())
                .serviceablePostalCodes(new ArrayList<>(s.getServiceablePostalCodes()))
                .status(s.getStatus())
                .rejectionReason(s.getRejectionReason())
                .minOrderAmount(s.getMinOrderAmount())
                .baseDeliveryFee(s.getBaseDeliveryFee())
                .freeDeliveryThreshold(s.getFreeDeliveryThreshold())
                .deliveryAvailable(s.isDeliveryAvailable())
                .pickupAvailable(s.isPickupAvailable())
                .openingTime(s.getOpeningTime())
                .closingTime(s.getClosingTime())
                .openToday(s.isOpenToday())
                .distanceKm(distanceKm)
                .createdAt(s.getCreatedAt())
                .build();
    }
}
