package com.countrycompare.backend.dto;

import lombok.Data;

@Data
public class ArenaRoom {
    private String roomId;
    private String status; // WAITING, PLAYING, FINISHED
    private ArenaPlayer player1;
    private ArenaPlayer player2;
    private String currentTurn; // "player1" or "player2"
    private ArenaAction lastAction; // To broadcast animation
    private String winner;
}
