package com.apnadda.user.service;

import java.util.UUID;
import com.apnadda.common.dto.AddressDto;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.user.entity.Address;
import com.apnadda.user.entity.UserProfile;
import com.apnadda.user.repository.AddressRepository;
import com.apnadda.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserProfileRepository userProfileRepository;
    private final AddressRepository addressRepository;

    @Transactional
    public UserProfile getOrCreateProfile(UUID userId, String email, String fullName) {
        return userProfileRepository.findById(userId)
                .orElseGet(() -> {
                    try {
                        UserProfile profile = UserProfile.builder()
                                .userId(userId)
                                .fullName(fullName)
                                .phone("")
                                .email(email)
                                .build();
                        return userProfileRepository.saveAndFlush(profile);
                    } catch (DataIntegrityViolationException ex) {
                        return userProfileRepository.findById(userId)
                                .orElseThrow(() -> ex);
                    }
                });
    }

    @Transactional
    public UserProfile updateProfile(UUID userId, String authenticatedEmail, UserProfile updateRequest) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseGet(() -> UserProfile.builder()
                        .userId(userId)
                        .fullName(updateRequest.getFullName() != null ? updateRequest.getFullName() : "")
                        .phone(updateRequest.getPhone() != null ? updateRequest.getPhone() : "")
                        .email(authenticatedEmail)
                        .build());

        if (updateRequest.getFullName() != null) profile.setFullName(updateRequest.getFullName());
        if (updateRequest.getPhone() != null) profile.setPhone(updateRequest.getPhone());
        if (updateRequest.getDefaultPostalCode() != null) profile.setDefaultPostalCode(updateRequest.getDefaultPostalCode());
        if (updateRequest.getDefaultLocality() != null) profile.setDefaultLocality(updateRequest.getDefaultLocality());
        if (updateRequest.getPreferredLatitude() != null) profile.setPreferredLatitude(updateRequest.getPreferredLatitude());
        if (updateRequest.getPreferredLongitude() != null) profile.setPreferredLongitude(updateRequest.getPreferredLongitude());
        profile.setUpdatedAt(LocalDateTime.now());

        return userProfileRepository.save(profile);
    }

    public List<AddressDto> getUserAddresses(UUID userId) {
        return addressRepository.findByUserId(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public AddressDto getAddressById(UUID id, UUID requesterUserId, Role requesterRole) {
        Address addr = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found with id: " + id));
        if (requesterRole != Role.ADMIN && !addr.getUserId().equals(requesterUserId)) {
            throw new ForbiddenException("Unauthorized to access address with id: " + id);
        }
        return mapToDto(addr);
    }

    public AddressDto getAddressById(UUID id) {
        Address addr = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found with id: " + id));
        return mapToDto(addr);
    }

    @Transactional
    public AddressDto addAddress(UUID userId, AddressDto dto) {
        List<Address> existing = addressRepository.findByUserId(userId);
        boolean isFirst = existing.isEmpty();

        Address address = Address.builder()
                .userId(userId)
                .recipientName(dto.getRecipientName())
                .phone(dto.getPhone())
                .streetAddress(dto.getStreetAddress())
                .locality(dto.getLocality())
                .city(dto.getCity())
                .state(dto.getState())
                .postalCode(dto.getPostalCode())
                .latitude(dto.getLatitude())
                .longitude(dto.getLongitude())
                .defaultAddress(isFirst || dto.isDefaultAddress())
                .build();

        if (address.isDefaultAddress() && !isFirst) {
            existing.forEach(a -> a.setDefaultAddress(false));
            addressRepository.saveAll(existing);
        }

        Address saved = addressRepository.save(address);
        return mapToDto(saved);
    }

    @Transactional
    public AddressDto setDefaultAddress(UUID userId, UUID addressId) {
        Address target = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found: " + addressId));

        List<Address> all = addressRepository.findByUserId(userId);
        all.forEach(a -> a.setDefaultAddress(a.getId().equals(addressId)));
        addressRepository.saveAll(all);

        return mapToDto(target);
    }

    @Transactional
    public void deleteAddress(UUID userId, UUID addressId) {
        Address address = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found: " + addressId));
        boolean wasDefault = address.isDefaultAddress();
        addressRepository.delete(address);

        if (wasDefault) {
            List<Address> remaining = addressRepository.findByUserId(userId);
            if (!remaining.isEmpty()) {
                Address nextDefault = remaining.get(0);
                nextDefault.setDefaultAddress(true);
                addressRepository.save(nextDefault);
            }
        }
    }

    private AddressDto mapToDto(Address a) {
        return AddressDto.builder()
                .id(a.getId())
                .userId(a.getUserId())
                .recipientName(a.getRecipientName())
                .phone(a.getPhone())
                .streetAddress(a.getStreetAddress())
                .locality(a.getLocality())
                .city(a.getCity())
                .state(a.getState())
                .postalCode(a.getPostalCode())
                .latitude(a.getLatitude())
                .longitude(a.getLongitude())
                .defaultAddress(a.isDefaultAddress())
                .build();
    }
}
