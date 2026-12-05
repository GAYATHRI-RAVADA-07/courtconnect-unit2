package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.Match;
import com.courtconnect.backend.model.MatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MatchRepository extends JpaRepository<Match, Long>{

    @Query("""
    SELECT m FROM Match m
    WHERE m.availability.court.id = :courtId
    AND m.availability.availabilityDate = :date
    AND m.startTime < :endTime
    AND m.endTime > :startTime
    AND m.status <> com.courtconnect.backend.model.MatchStatus.CANCELLED
    """)
    List<Match> findOverlappingMatches(
            @Param("courtId") Long courtId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    @Query("""
    SELECT m FROM Match m
    WHERE (:sport IS NULL OR LOWER(m.sport) = LOWER(:sport))
    AND (:skillLevel IS NULL OR LOWER(m.skillLevel) = LOWER(:skillLevel))
    AND (:date IS NULL OR m.availability.availabilityDate = :date)
    AND (:status IS NOT NULL OR m.status <> com.courtconnect.backend.model.MatchStatus.CANCELLED)
    AND (:status IS NULL OR m.status = :status)
    ORDER BY m.availability.availabilityDate, m.startTime
    """)
    List<Match> searchMatches(
            @Param("sport") String sport,
            @Param("skillLevel") String skillLevel,
            @Param("date") LocalDate date,
            @Param("status") MatchStatus status
    );

    boolean existsByAvailability_Id(Long availabilityId);
    boolean existsByAvailability_Court_Id(Long courtId);
    boolean existsByCreatedByPlayer_Id(Long playerId);

}
