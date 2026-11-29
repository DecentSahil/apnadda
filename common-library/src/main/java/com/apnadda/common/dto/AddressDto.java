package com.apnadda.common.dto;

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
    private Long id;
    private Long userId;
    private String recipientName;
    private String phone;
    private String streetAddress;
    private String locality;
    private String city;
    private String state;
    private String postalCode;
    private Double latitude;
    private Double longitude;
    private boolean defaultAddress;
}
