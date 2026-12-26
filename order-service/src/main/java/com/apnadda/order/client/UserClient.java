package com.apnadda.order.client;

import java.util.UUID;
import com.apnadda.common.dto.AddressDto;
import com.apnadda.common.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "user-service", url = "${services.user.url:http://localhost:8082}", fallbackFactory = UserClientFallbackFactory.class)
public interface UserClient {

    @GetMapping("/api/v1/users/addresses/{id}")
    ApiResponse<AddressDto> getAddressById(@RequestHeader("Authorization") String token, @PathVariable("id") UUID id);
}
