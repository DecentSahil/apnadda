package com.apnadda.user.service;

import com.apnadda.common.dto.AddressDto;
import com.apnadda.common.enums.Role;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.user.entity.Address;
import com.apnadda.user.repository.AddressRepository;
import com.apnadda.user.repository.UserProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    private static final UUID ADDR_ID = UUID.fromString("00000000-0000-0000-0000-000000000010");
    private static final UUID OWNER_ID = UUID.fromString("00000000-0000-0000-0000-000000000003");
    private static final UUID OTHER_ID = UUID.fromString("00000000-0000-0000-0000-000000000004");
    private static final UUID ADMIN_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final UUID MISSING_ID = UUID.fromString("00000000-0000-0000-0000-000000000999");

    @Mock
    private UserProfileRepository userProfileRepository;

    @Mock
    private AddressRepository addressRepository;

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService(userProfileRepository, addressRepository);
    }

    @Test
    void getAddressById_OwnerAccess_Success() {
        Address addr = Address.builder()
                .id(ADDR_ID)
                .userId(OWNER_ID)
                .recipientName("Rohan Mehta")
                .phone("9871100111")
                .streetAddress("Regal Chambers")
                .build();

        when(addressRepository.findById(ADDR_ID)).thenReturn(Optional.of(addr));

        AddressDto result = userService.getAddressById(ADDR_ID, OWNER_ID, Role.CUSTOMER);

        assertNotNull(result);
        assertEquals(ADDR_ID, result.getId());
        assertEquals(OWNER_ID, result.getUserId());
        assertEquals("Rohan Mehta", result.getRecipientName());
        verify(addressRepository, times(1)).findById(ADDR_ID);
    }

    @Test
    void getAddressById_NonOwnerAccess_ThrowsForbiddenException() {
        Address addr = Address.builder()
                .id(ADDR_ID)
                .userId(OWNER_ID)
                .build();

        when(addressRepository.findById(ADDR_ID)).thenReturn(Optional.of(addr));

        assertThrows(ForbiddenException.class, () ->
                userService.getAddressById(ADDR_ID, OTHER_ID, Role.CUSTOMER)
        );
        verify(addressRepository, times(1)).findById(ADDR_ID);
    }

    @Test
    void getAddressById_AdminAccess_Success() {
        Address addr = Address.builder()
                .id(ADDR_ID)
                .userId(OWNER_ID)
                .build();

        when(addressRepository.findById(ADDR_ID)).thenReturn(Optional.of(addr));

        AddressDto result = userService.getAddressById(ADDR_ID, ADMIN_ID, Role.ADMIN);

        assertNotNull(result);
        assertEquals(ADDR_ID, result.getId());
        assertEquals(OWNER_ID, result.getUserId());
        verify(addressRepository, times(1)).findById(ADDR_ID);
    }

    @Test
    void getAddressById_NotFound_ThrowsResourceNotFoundException() {
        when(addressRepository.findById(MISSING_ID)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                userService.getAddressById(MISSING_ID, OWNER_ID, Role.CUSTOMER)
        );
        verify(addressRepository, times(1)).findById(MISSING_ID);
    }
}
