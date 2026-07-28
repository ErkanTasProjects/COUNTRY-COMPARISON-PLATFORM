package com.countrycompare.backend.dto;

import lombok.Data;

@Data
public class ArenaAction {
    private String actionType; // air, ground, defend
    private String attackerId;
    private int damage;
    private int heal;
    private String logMsg;
}
