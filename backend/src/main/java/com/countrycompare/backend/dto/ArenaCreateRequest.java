package com.countrycompare.backend.dto;

import lombok.Data;

@Data
public class ArenaCreateRequest {
    private String playerId;
    private String countryCca3;
    private String flagSvg;
    private String nameCommon;
}
