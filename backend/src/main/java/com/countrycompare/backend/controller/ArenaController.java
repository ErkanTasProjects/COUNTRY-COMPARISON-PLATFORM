package com.countrycompare.backend.controller;

import com.countrycompare.backend.dto.*;
import com.countrycompare.backend.service.ArenaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/arena")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ArenaController {

    private final ArenaService arenaService;

    @PostMapping("/create")
    public ResponseEntity<ArenaRoom> createRoom(@RequestBody ArenaCreateRequest request) {
        return ResponseEntity.ok(arenaService.createRoom(request));
    }

    @PostMapping("/join")
    public ResponseEntity<ArenaRoom> joinRoom(@RequestBody ArenaJoinRequest request) {
        ArenaRoom room = arenaService.joinRoom(request);
        if (room == null) return ResponseEntity.badRequest().build();
        return ResponseEntity.ok(room);
    }

    @GetMapping("/state/{roomCode}")
    public ResponseEntity<ArenaRoom> getRoomState(@PathVariable String roomCode) {
        ArenaRoom room = arenaService.getRoomState(roomCode);
        if (room == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(room);
    }

    @PostMapping("/action")
    public ResponseEntity<ArenaRoom> performAction(@RequestBody ArenaActionRequest request) {
        return ResponseEntity.ok(arenaService.performAction(request));
    }
}
