package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.InvalidParticipationStatusException;
import com.courtconnect.backend.exception.DuplicateParticipationException;
import com.courtconnect.backend.exception.MatchNotOpenException;
import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.PlayerProfile;
import com.courtconnect.backend.model.MatchStatus;
import com.courtconnect.backend.model.MatchParticipation;
import com.courtconnect.backend.model.ParticipationStatus;
import com.courtconnect.backend.model.Match;
import com.courtconnect.backend.repository.MatchRepository;
import com.courtconnect.backend.repository.MatchParticipationRepository;
import com.courtconnect.backend.repository.PlayerProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class MatchParticipationService {

    private final MatchParticipationRepository matchParticipationRepository;
    private final MatchRepository matchRepository;
    private final PlayerProfileRepository playerProfileRepository;

    public MatchParticipationService(
            MatchParticipationRepository matchParticipationRepository,
            MatchRepository matchRepository,
            PlayerProfileRepository playerProfileRepository) {

        this.matchParticipationRepository = matchParticipationRepository;
        this.matchRepository = matchRepository;
        this.playerProfileRepository = playerProfileRepository;
    }

    @Transactional
    public MatchParticipation joinMatch(Long playerId, Long matchId) {

        // Retrieve the match the player wants to join.
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        // Retrieve the player requesting to join.
        PlayerProfile player = playerProfileRepository.findById(playerId)
                .orElseThrow(() -> new ResourceNotFoundException("Player not found"));

        // Check whether this player has a participation record for the match.
        Optional<MatchParticipation> existingParticipation =
                matchParticipationRepository.findByPlayer_IdAndMatch_Id(
                        playerId, matchId);

        // Prevent players from joining the same match more than once.
        if (existingParticipation.isPresent()
                && existingParticipation.get().getStatus()
                == ParticipationStatus.JOINED) {
            throw new DuplicateParticipationException(
                    "Player has already joined the match");
        }

        // Only allow players to join matches that are open.
        if (match.getStatus() != MatchStatus.OPEN) {
            throw new MatchNotOpenException(
                    "This match is not open for joining");
        }

        // Count the players who have already joined.
        long currentPlayers =
                matchParticipationRepository.countByMatch_IdAndStatus(
                        matchId, ParticipationStatus.JOINED);

        // Prevent joining when the match has reached its player limit.
        if (currentPlayers >= match.getMaxPlayers()) {
            throw new RuntimeException("Match is already full");
        }

        // Reactivate a previous participation when the player rejoins.
        if (existingParticipation.isPresent()) {

            MatchParticipation participation =
                    existingParticipation.get();

            participation.setStatus(ParticipationStatus.JOINED);

            MatchParticipation savedParticipation =
                    matchParticipationRepository.save(participation);

            if (currentPlayers + 1 >= match.getMaxPlayers()) {
                match.setStatus(MatchStatus.FULL);
                matchRepository.save(match);
            }

            return savedParticipation;
        }

        // Create a participation record for a new player.
        MatchParticipation participation = new MatchParticipation(
                ParticipationStatus.JOINED,
                player,
                match
        );

        MatchParticipation savedParticipation =
                matchParticipationRepository.save(participation);

        // Mark the match as full when its player limit is reached.
        if (currentPlayers + 1 >= match.getMaxPlayers()) {
            match.setStatus(MatchStatus.FULL);
            matchRepository.save(match);
        }

        return savedParticipation;
    }

    @Transactional
    public MatchParticipation leaveMatch(Long playerId, Long matchId) {

        // Retrieve the match the player wants to leave.
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        // Find the player's participation record for this match.
        MatchParticipation participation = matchParticipationRepository
                .findByPlayer_IdAndMatch_Id(playerId, matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Participation not found"));

        // Prevent players from leaving a match they have not joined.
        if(participation.getStatus() != ParticipationStatus.JOINED) {
            throw new InvalidParticipationStatusException("Player has not joined this match");
        }

        // Update the participation status instead of deleting the record.
        participation.setStatus(ParticipationStatus.LEFT);

        // Reopen the match when a player leaves a full match.
        if (match.getStatus() == MatchStatus.FULL) {
            match.setStatus(MatchStatus.OPEN);
            matchRepository.save(match);
        }

        // Save the updated participation.
        return matchParticipationRepository.save(participation);

    }

    // Return the number of players currently joined to a match.
    public long getJoinedParticipantCount(Long matchId) {
        return matchParticipationRepository.countByMatch_IdAndStatus(
                matchId,
                ParticipationStatus.JOINED
        );
    }

}
