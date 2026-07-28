package com.countrycompare.backend.dto;

import lombok.Data;

@Data
public class ChatRequest {
    private String countryCode;
    private String message;
    private String language;
}
