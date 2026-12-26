package com.apnadda.notification.service;

import java.util.UUID;
import com.apnadda.common.dto.NotificationDto;
import com.apnadda.common.exception.ForbiddenException;
import com.apnadda.common.exception.ResourceNotFoundException;
import com.apnadda.notification.entity.Notification;
import com.apnadda.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public NotificationDto createNotification(UUID userId, String title, String message, String channel, String type) {
        Notification notif = Notification.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .channel(channel)
                .type(type)
                .build();
        Notification saved = notificationRepository.save(notif);
        return mapToDto(saved);
    }

    public List<NotificationDto> getUserNotifications(UUID userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public NotificationDto markAsRead(UUID id, UUID userId) {
        Notification notif = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + id));

        if (!notif.getUserId().equals(userId)) {
            throw new ForbiddenException("Unauthorized to access this notification.");
        }
        notif.setRead(true);
        notificationRepository.save(notif);
        return mapToDto(notif);
    }

    private NotificationDto mapToDto(Notification n) {
        return NotificationDto.builder()
                .id(n.getId())
                .userId(n.getUserId())
                .title(n.getTitle())
                .message(n.getMessage())
                .channel(n.getChannel())
                .type(n.getType())
                .read(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
