package com.countrycompare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "countries")
public class Country {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String name;
    
    private String cca3; // 3-letter country code (e.g. USA)
    private String region;
    private String subregion;
    
    private Long population;
    private Double area;
    
    private String capital;
    private String flagUrl;

    // Additional economic / military data could be JSON or separate columns
    @Column(columnDefinition = "TEXT")
    private String economicDataJson;
}
