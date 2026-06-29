package com.farmfinity.services;

import com.farmfinity.entities.Notification;
import com.farmfinity.entities.User;
import com.farmfinity.repositories.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
public class NotificationService {
    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    @Autowired
    private NotificationRepository notificationRepository;

    public void sendNotification(User user, String title, String message) {
        // Save in-app notification
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        
        notificationRepository.save(notification);

        // Simulated SMS / Email fallback logs
        logger.info("[SMS ALERT to {} - {}]: Title: {} | Msg: {}", user.getName(), user.getPhone(), title, message);
        logger.info("[EMAIL ALERT to {}]: Subject: {} | Body: {}", user.getEmail(), title, message);
    }
}
