package com.apnadda.common.dto;

import java.util.UUID;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddressDto {
    private UUID id;
    private UUID userId;
    @NotBlank(message = "Recipient name is required")
    private String recipientName;
    @NotBlank(message = "Phone number is required")
    private String phone;
    @NotBlank(message = "Street address is required")
    private String streetAddress;
    private String locality;
    @NotBlank(message = "City is required")
    private String city;
    @NotBlank(message = "State is required")
    private String state;
    @NotBlank(message = "Postal code is required")
    private String postalCode;
    private Double latitude;
    private Double longitude;
    private boolean defaultAddress;
}
