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

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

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
                .id(10L)
                .userId(3L)
                .recipientName("Rohan Mehta")
                .phone("9871100111")
                .streetAddress("Regal Chambers")
                .build();

        when(addressRepository.findById(10L)).thenReturn(Optional.of(addr));

        AddressDto result = userService.getAddressById(10L, 3L, Role.CUSTOMER);

        assertNotNull(result);
        assertEquals(10L, result.getId());
        assertEquals(3L, result.getUserId());
        assertEquals("Rohan Mehta", result.getRecipientName());
        verify(addressRepository, times(1)).findById(10L);
    }

    @Test
    void getAddressById_NonOwnerAccess_ThrowsForbiddenException() {
        Address addr = Address.builder()
                .id(10L)
                .userId(3L)
                .build();

        when(addressRepository.findById(10L)).thenReturn(Optional.of(addr));

        assertThrows(ForbiddenException.class, () ->
                userService.getAddressById(10L, 4L, Role.CUSTOMER)
        );
        verify(addressRepository, times(1)).findById(10L);
    }

    @Test
    void getAddressById_AdminAccess_Success() {
        Address addr = Address.builder()
                .id(10L)
                .userId(3L)
                .build();

        when(addressRepository.findById(10L)).thenReturn(Optional.of(addr));

        AddressDto result = userService.getAddressById(10L, 1L, Role.ADMIN);

        assertNotNull(result);
        assertEquals(10L, result.getId());
        assertEquals(3L, result.getUserId());
        verify(addressRepository, times(1)).findById(10L);
    }

    @Test
    void getAddressById_NotFound_ThrowsResourceNotFoundException() {
        when(addressRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                userService.getAddressById(999L, 3L, Role.CUSTOMER)
        );
        verify(addressRepository, times(1)).findById(999L);
    }
}
