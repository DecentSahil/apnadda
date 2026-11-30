package com.apnadda.order.client;

import com.apnadda.common.dto.AddressDto;
import com.apnadda.common.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class UserClientFallbackFactory implements FallbackFactory<UserClient> {

    @Override
    public UserClient create(Throwable cause) {
        return (token, id) -> {
            log.warn("Fallback triggered for order UserClient.getAddressById({}): {}", id, cause.getMessage());
            return ApiResponse.error("User service temporarily unavailable");
        };
    }
}
