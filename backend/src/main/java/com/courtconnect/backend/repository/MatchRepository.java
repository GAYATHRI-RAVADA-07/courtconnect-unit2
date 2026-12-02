package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.Match;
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
            @Param("startTime") LocalTime startTime,git status
            @Param("endTime") LocalTime endTime
    );
}
