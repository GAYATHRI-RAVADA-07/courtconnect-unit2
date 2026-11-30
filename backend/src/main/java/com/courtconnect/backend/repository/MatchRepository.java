package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.Match;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface MatchRepository extends JpaRepository<Match, Long> {

    List<Match> findByAvailability_Court_IdAndAvailability_AvailabilityDateAndStartTimeLessThanAndEndTimeGreaterThan(
            Long courtId,
            LocalDate availabilityDate,
            LocalTime requestedEndTime,
            LocalTime requestedStartTime


    );
}