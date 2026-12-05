package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.CourtOperatingHours;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CourtOperatingHoursRepository extends JpaRepository<CourtOperatingHours, Long> {

    boolean existsByCourt_Id(Long courtId);
    boolean existsByCourt_IdAndIdNot(Long courtId, Long id);
    Optional<CourtOperatingHours> findByCourt_Id(Long courtId);


}
