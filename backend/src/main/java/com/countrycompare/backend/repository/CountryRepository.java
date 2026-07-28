package com.countrycompare.backend.repository;

import com.countrycompare.backend.model.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CountryRepository extends JpaRepository<Country, Long> {
    Optional<Country> findByNameIgnoreCase(String name);
    Optional<Country> findByCca3IgnoreCase(String cca3);
}
