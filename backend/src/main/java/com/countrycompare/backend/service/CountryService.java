package com.countrycompare.backend.service;

import com.countrycompare.backend.model.Country;
import com.countrycompare.backend.repository.CountryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CountryService {

    private final CountryRepository countryRepository;

    public List<Country> getAllCountries() {
        // Logic to fetch all countries, either from DB or external API if DB is empty
        return countryRepository.findAll();
    }

    public Optional<Country> getCountryByName(String name) {
        return countryRepository.findByNameIgnoreCase(name);
    }
    
    public Country saveCountry(Country country) {
        return countryRepository.save(country);
    }
}
