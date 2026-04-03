package com.college.service;

import com.college.entity.*;
import com.college.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public Page<Notification> getAllNotifications(Pageable pageable) {
        return notificationRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public Page<Notification> getNotificationsByRole(String role, Pageable pageable) {
        return notificationRepository.findByTargetRole(
                Notification.TargetRole.valueOf(role.toUpperCase()), pageable);
    }

    @Transactional
    public Notification createNotification(String title, String message, Long senderId, String targetRole, String priority) {
        User sender = userRepository.findById(senderId).orElse(null);

        Notification notification = Notification.builder()
                .title(title)
                .message(message)
                .sender(sender)
                .targetRole(Notification.TargetRole.valueOf(targetRole.toUpperCase()))
                .priority(Notification.Priority.valueOf(priority.toUpperCase()))
                .isRead(false)
                .build();

        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAsRead(Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
    }
}
