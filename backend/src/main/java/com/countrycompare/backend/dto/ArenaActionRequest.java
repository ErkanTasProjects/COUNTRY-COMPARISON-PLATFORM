package com.countrycompare.backend.dto;

import lombok.Data;

@Data
public class ArenaActionRequest {
    private String roomCode;
    private String playerId;
    private String actionType; // air, ground, defend
    private int damage;
    private int heal;
}
