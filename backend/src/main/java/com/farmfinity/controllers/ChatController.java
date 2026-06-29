package com.farmfinity.controllers;

import com.farmfinity.dto.MessageResponse;
import com.farmfinity.entities.ChatMessage;
import com.farmfinity.entities.User;
import com.farmfinity.repositories.ChatMessageRepository;
import com.farmfinity.repositories.UserRepository;
import com.farmfinity.entities.Notification;
import com.farmfinity.repositories.NotificationRepository;
import com.farmfinity.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    private User getAuthenticatedUser() {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    // Get chat history with another user
    @GetMapping("/{recipientId}")
    public ResponseEntity<List<ChatMessage>> getChatHistory(@PathVariable Long recipientId) {
        User sender = getAuthenticatedUser();
        List<ChatMessage> history = chatMessageRepository.findChatHistory(sender.getId(), recipientId);
        return ResponseEntity.ok(history);
    }

    // Get distinct active contacts the user has chatted with, ordered by latest message
    @GetMapping("/active-contacts")
    public ResponseEntity<List<User>> getActiveContacts() {
        User user = getAuthenticatedUser();
        List<ChatMessage> messages = chatMessageRepository.findAllMessagesForUser(user.getId());
        List<User> activeUsers = new ArrayList<>();
        Set<Long> seenIds = new HashSet<>();
        for (ChatMessage m : messages) {
            User other = m.getSender().getId().equals(user.getId()) ? m.getReceiver() : m.getSender();
            if (!seenIds.contains(other.getId())) {
                seenIds.add(other.getId());
                other.setPassword(null); // Mask password
                activeUsers.add(other);
            }
        }
        return ResponseEntity.ok(activeUsers);
    }

    // Send chat message
    @PostMapping
    public ResponseEntity<?> sendMessage(
            @RequestParam("recipientId") Long recipientId,
            @RequestParam("message") String messageContent) {

        if (messageContent == null || messageContent.isBlank()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Message content cannot be empty"));
        }

        User sender = getAuthenticatedUser();
        User receiver = userRepository.findById(recipientId)
                .orElseThrow(() -> new RuntimeException("Recipient user not found"));

        ChatMessage message = ChatMessage.builder()
                .sender(sender)
                .receiver(receiver)
                .message(messageContent)
                .createdAt(LocalDateTime.now())
                .build();

        chatMessageRepository.save(message);

        // Create notification for the receiver
        Notification notification = Notification.builder()
                .user(receiver)
                .title("New Message from " + sender.getName())
                .message(messageContent.length() > 60 ? messageContent.substring(0, 57) + "..." : messageContent)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return ResponseEntity.ok(message);
    }
}
