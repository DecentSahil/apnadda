package com.apnadda.notification.controller;

import java.util.UUID;
import com.apnadda.common.dto.ApiResponse;
import com.apnadda.common.dto.NotificationDto;
import com.apnadda.common.security.UserPrincipal;
import com.apnadda.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping("/send")
    public ResponseEntity<ApiResponse<NotificationDto>> sendNotification(
            @RequestParam UUID userId,
            @RequestParam String title,
            @RequestParam String message,
            @RequestParam(defaultValue = "IN_APP") String channel,
            @RequestParam(defaultValue = "INFO") String type) {

        NotificationDto notif = notificationService.createNotification(userId, title, message, channel, type);
        return ResponseEntity.ok(ApiResponse.success("Notification sent", notif));
    }

    @GetMapping("/user")
    public ResponseEntity<ApiResponse<List<NotificationDto>>> getUserNotifications(@AuthenticationPrincipal UserPrincipal principal) {
        List<NotificationDto> notifications = notificationService.getUserNotifications(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(notifications));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<NotificationDto>> markRead(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id) {
        NotificationDto notif = notificationService.markAsRead(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success(notif));
    }
}
