package com.countrycompare.backend.dto;

import lombok.Data;

@Data
public class ArenaPlayer {
    private String playerId; // UUID or sessionId
    private String countryCca3;
    private int hp;
    private int maxHp;
    private int aiPower;
    private int minerals;
    private int military;
    private String flagSvg;
    private String nameCommon;
}
