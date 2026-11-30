package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.MatchTimeConflictException;
import com.courtconnect.backend.model.AvailabilityStatus;
import com.courtconnect.backend.model.CourtAvailability;
import com.courtconnect.backend.model.Match;
import com.courtconnect.backend.model.PlayerProfile;
import com.courtconnect.backend.repository.CourtAvailabilityRepository;
import com.courtconnect.backend.repository.MatchRepository;
import com.courtconnect.backend.repository.PlayerProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MatchService {

    private final MatchRepository matchRepository;
    private final PlayerProfileRepository playerProfileRepository;
    private final CourtAvailabilityRepository courtAvailabilityRepository;

    public MatchService(
            MatchRepository matchRepository,
            PlayerProfileRepository playerProfileRepository,
            CourtAvailabilityRepository courtAvailabilityRepository) {

        this.matchRepository = matchRepository;
        this.playerProfileRepository = playerProfileRepository;
        this.courtAvailabilityRepository = courtAvailabilityRepository;
    }

    public Match createMatch(Match match) {

        PlayerProfile player = playerProfileRepository
                .findById(match.getCreatedByPlayer().getId())
                .orElseThrow(() -> new RuntimeException("Player not found"));

        CourtAvailability availability = courtAvailabilityRepository
                .findById(match.getAvailability().getId())
                .orElseThrow(() -> new RuntimeException("Court availability not found"));

        if (availability.getStatus() != AvailabilityStatus.AVAILABLE) {
            throw new RuntimeException("Court is not available");
        }

        if (!match.getStartTime().isBefore(match.getEndTime())) {
            throw new RuntimeException("Match end time must be after start time");
        }

        if (match.getStartTime().isBefore(availability.getStartTime())
                || match.getEndTime().isAfter(availability.getEndTime())) {
            throw new RuntimeException("Match time must be within court availability");
        }

        List<Match> overlappingMatches = matchRepository
                .findByAvailability_Court_IdAndAvailability_AvailabilityDateAndStartTimeLessThanAndEndTimeGreaterThan(
                        availability.getCourt().getId(),
                        availability.getAvailabilityDate(),
                        match.getEndTime(),
                        match.getStartTime()
                );

        if (!overlappingMatches.isEmpty()) {
            throw new MatchTimeConflictException("This court already has a match scheduled during that time");
        }

        match.setCreatedByPlayer(player);
        match.setAvailability(availability);

        return matchRepository.save(match);

    }

}
