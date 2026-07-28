package com.countrycompare.backend.controller;

import com.countrycompare.backend.dto.ChatRequest;
import com.countrycompare.backend.dto.ChatResponse;
import com.countrycompare.backend.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Allows requests from the frontend
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        // Mock a slight delay to simulate AI thinking
        try {
            Thread.sleep(800);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        
        ChatResponse response = chatService.processChat(request);
        return ResponseEntity.ok(response);
    }
}
