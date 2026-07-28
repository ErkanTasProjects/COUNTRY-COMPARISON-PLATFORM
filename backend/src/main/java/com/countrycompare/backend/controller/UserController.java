package com.countrycompare.backend.controller;

import com.countrycompare.backend.model.User;
import com.countrycompare.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @PostMapping("/add-xp")
    public ResponseEntity<?> addXp(@RequestParam int xpAmount) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        String email = authentication.getName(); // In our setup, username is email
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        int newXp = user.getXp() + xpAmount;
        int newLevel = user.getLevel();

        // Harder level up logic: Level = sqrt(XP / 150) + 1
        int calculatedLevel = (int) Math.sqrt(newXp / 150.0) + 1;
        if (calculatedLevel > newLevel) {
            newLevel = calculatedLevel;
        }

        user.setXp(newXp);
        user.setLevel(newLevel);
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("xp", newXp);
        response.put("level", newLevel);

        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Optional<User> userOpt = userRepository.findByEmail(authentication.getName());

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        User user = userOpt.get();
        
        Map<String, Object> profile = new HashMap<>();
        profile.put("firstName", user.getFirstName());
        profile.put("lastName", user.getLastName());
        profile.put("email", user.getEmail());
        profile.put("xp", user.getXp());
        profile.put("level", user.getLevel());
        
        return ResponseEntity.ok(profile);
    }
}
