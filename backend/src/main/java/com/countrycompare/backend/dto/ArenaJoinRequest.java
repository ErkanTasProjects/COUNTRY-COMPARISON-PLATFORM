package com.countrycompare.backend.dto;

import lombok.Data;

@Data
public class ArenaJoinRequest {
    private String roomCode;
    private String playerId;
    private String countryCca3;
    private String flagSvg;
    private String nameCommon;
}
