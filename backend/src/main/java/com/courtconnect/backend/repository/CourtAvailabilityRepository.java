package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.CourtAvailability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface CourtAvailabilityRepository extends JpaRepository<CourtAvailability, Long> {

    List<CourtAvailability> findByCourt_IdAndAvailabilityDate(Long CourtId, LocalDate availabilityDate);

    List<CourtAvailability> findByCourt_Id(Long courtId);

    List<CourtAvailability> findByAvailabilityDate(LocalDate availabilityDate);

    List<CourtAvailability>
    findByCourt_IdAndAvailabilityDateAndStartTimeLessThanAndEndTimeGreaterThan(
            Long courtId,
            LocalDate availabilityDate,
            LocalTime requestedEndTime,
            LocalTime requestedStartTime);

    boolean existsByCourt_Id(Long courtId);



}
