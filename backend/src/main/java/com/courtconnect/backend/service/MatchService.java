package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.MatchTimeConflictException;
import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.AvailabilityStatus;
import com.courtconnect.backend.model.CourtAvailability;
import com.courtconnect.backend.model.Match;
import com.courtconnect.backend.model.MatchStatus;
import com.courtconnect.backend.model.PlayerProfile;
import com.courtconnect.backend.repository.CourtAvailabilityRepository;
import com.courtconnect.backend.repository.MatchRepository;
import com.courtconnect.backend.repository.PlayerProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class MatchService {

    private final MatchRepository matchRepository;
    // Retrieve the creator and selected court availability from the database.
    private final PlayerProfileRepository playerProfileRepository;
    private final CourtAvailabilityRepository courtAvailabilityRepository;
    private final MatchParticipationService matchParticipationService;

    public MatchService(
            MatchRepository matchRepository,
            PlayerProfileRepository playerProfileRepository,
            CourtAvailabilityRepository courtAvailabilityRepository,
            MatchParticipationService matchParticipationService) {

        this.matchRepository = matchRepository;
        this.playerProfileRepository = playerProfileRepository;
        this.courtAvailabilityRepository = courtAvailabilityRepository;
        this.matchParticipationService = matchParticipationService;
    }

    @Transactional
    public Match createMatch(Match match) {

        if (match.getCreatedByPlayer() == null
                || match.getCreatedByPlayer().getId() == null) {
            throw new IllegalArgumentException("A creator is required");
        }

        if (match.getAvailability() == null
                || match.getAvailability().getId() == null) {
            throw new IllegalArgumentException("Court availability is required");
        }

        if (match.getStartTime() == null || match.getEndTime() == null) {
            throw new IllegalArgumentException(
                    "Match start and end times are required");
        }

        PlayerProfile player = playerProfileRepository
                .findById(match.getCreatedByPlayer().getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Player not found"));

        CourtAvailability availability = courtAvailabilityRepository
                .findById(match.getAvailability().getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Court availability not found"));
        validateSportMatchesCourt(match.getSport(), availability);

        // Only allow matches to be created using available court time slots.
        if (availability.getStatus() != AvailabilityStatus.AVAILABLE) {
            throw new IllegalArgumentException(
                    "Court availability is not available");
        }

        if (!match.getStartTime().isBefore(match.getEndTime())) {
            throw new IllegalArgumentException(
                    "Match end time must be after start time");
        }

        if (match.getStartTime().isBefore(availability.getStartTime())
                || match.getEndTime().isAfter(availability.getEndTime())) {
            throw new IllegalArgumentException(
                    "Match time must be within court availability");
        }

        // Check for existing matches that overlap with the requested court and time.
        List<Match> overlappingMatches =
                matchRepository.findOverlappingMatches(
                        availability.getCourt().getId(),
                        availability.getAvailabilityDate(),
                        match.getStartTime(),
                        match.getEndTime()
                );

        if (!overlappingMatches.isEmpty()) {
            throw new MatchTimeConflictException(
                    "This court already has a match scheduled during that time");
        }

        match.setCreatedByPlayer(player);
        match.setAvailability(availability);

        // The backend controls the initial match status.
        match.setStatus(MatchStatus.OPEN);

        Match savedMatch = matchRepository.save(match);

        // The creator is automatically the first participant.
        matchParticipationService.joinMatch(
                player.getId(),
                savedMatch.getId());

        return savedMatch;
    }

    public List<Match> searchMatches(
            String sport,
            String skillLevel,
            LocalDate date,
            MatchStatus status) {

        return matchRepository.searchMatches(
                sport,
                skillLevel,
                date,
                status
        );
    }

    @Transactional
    public Match updateMatch(Long matchId, Match updatedMatch) {

        Match existingMatch = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Match not found"));

        if (existingMatch.getStatus() == MatchStatus.CANCELLED) {
            throw new IllegalArgumentException(
                    "Cannot update a cancelled match");
        }

        // Prevent reducing the player limit below the number of existing participants.
        long joinedPlayers =
                matchParticipationService.getJoinedParticipantCount(matchId);

        if (updatedMatch.getMaxPlayers() == null
                || updatedMatch.getMaxPlayers() < joinedPlayers) {
            throw new IllegalArgumentException(
                    "Maximum players cannot be less than the current number of joined players");
        }

        if (updatedMatch.getStartTime() == null
                || updatedMatch.getEndTime() == null
                || !updatedMatch.getStartTime()
                .isBefore(updatedMatch.getEndTime())) {
            throw new IllegalArgumentException("Invalid match time");
        }

        CourtAvailability availability = existingMatch.getAvailability();
        validateSportMatchesCourt(updatedMatch.getSport(), availability);

        if (updatedMatch.getStartTime().isBefore(availability.getStartTime())
                || updatedMatch.getEndTime().isAfter(availability.getEndTime())) {
            throw new IllegalArgumentException(
                    "Match time must be within court availability");
        }

        List<Match> overlappingMatches =
                matchRepository.findOverlappingMatches(
                        availability.getCourt().getId(),
                        availability.getAvailabilityDate(),
                        updatedMatch.getStartTime(),
                        updatedMatch.getEndTime()
                );

        // Exclude the current match when checking for scheduling conflicts.
        boolean hasConflict = overlappingMatches.stream()
                .anyMatch(match -> !match.getId().equals(matchId));

        if (hasConflict) {
            throw new MatchTimeConflictException(
                    "This court already has a match scheduled during that time");
        }

        existingMatch.setSport(updatedMatch.getSport());
        existingMatch.setSkillLevel(updatedMatch.getSkillLevel());
        existingMatch.setDescription(updatedMatch.getDescription());
        existingMatch.setMaxPlayers(updatedMatch.getMaxPlayers());
        existingMatch.setStartTime(updatedMatch.getStartTime());
        existingMatch.setEndTime(updatedMatch.getEndTime());

        return matchRepository.save(existingMatch);
    }

    @Transactional
    public void cancelMatch(Long matchId) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Match not found"));

        // Mark the match as cancelled instead of permanently deleting it.
        match.setStatus(MatchStatus.CANCELLED);

        matchRepository.save(match);
    }

    private void validateSportMatchesCourt(
            String matchSport,
            CourtAvailability availability) {

        // Ensure the match sport is compatible with the selected court.
        String courtSport = availability.getCourt().getSport();

        if (matchSport == null
                || courtSport == null
                || !matchSport.trim().equalsIgnoreCase(courtSport.trim())) {

            throw new IllegalArgumentException(
                    "Match sport must match the court sport");
        }
    }
}

