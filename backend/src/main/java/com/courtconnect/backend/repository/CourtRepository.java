package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.Court;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourtRepository extends JpaRepository<Court, Long> {

    List<Court> findBySportContainingIgnoreCaseAndLocationContainingIgnoreCase(
            String sport, String location);

    List<Court> findBySportContainingIgnoreCase(String sport);

    List<Court> findByLocationContainingIgnoreCase(String location);

    boolean existsByFacilityManager_Id(Long facilityManagerId);

    List<Court> findByFacilityManager_Id(Long facilityManagerId);
}
