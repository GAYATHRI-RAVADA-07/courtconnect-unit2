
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

        // 1. Check whether the match exists
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        // 2. Check whether the player exists
        PlayerProfile player = playerProfileRepository.findById(playerId)
                .orElseThrow(() -> new ResourceNotFoundException("Player not found"));

        // 3. Check for an existing participation
        Optional<MatchParticipation> existingParticipation =
                matchParticipationRepository.findByPlayer_IdAndMatch_Id(
                        playerId, matchId);

        // 4. Prevent duplicate joining
        if (existingParticipation.isPresent()
                && existingParticipation.get().getStatus()
                == ParticipationStatus.JOINED) {
            throw new DuplicateParticipationException(
                    "Player has already joined the match");
        }

        // 5. Check whether the match is open
        if (match.getStatus() != MatchStatus.OPEN) {
            throw new MatchNotOpenException(
                    "This match is not open for joining");
        }

        // 6. Count currently joined players
        long currentPlayers =
                matchParticipationRepository.countByMatch_IdAndStatus(
                        matchId, ParticipationStatus.JOINED);

        // 7. Check match capacity
        if (currentPlayers >= match.getMaxPlayers()) {
            throw new RuntimeException("Match is already full");
        }

        // 8. Reactivate an existing LEFT participation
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

        // 9. Create a new participation
        MatchParticipation participation = new MatchParticipation(
                ParticipationStatus.JOINED,
                player,
                match
        );

        MatchParticipation savedParticipation =
                matchParticipationRepository.save(participation);

        // 10. Mark the match FULL when capacity is reached
        if (currentPlayers + 1 >= match.getMaxPlayers()) {
            match.setStatus(MatchStatus.FULL);
            matchRepository.save(match);
        }

        return savedParticipation;
    }

    @Transactional
    public MatchParticipation leaveMatch(Long playerId, Long matchId) {

        //1.Find the match
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found"));

        //2.Find the player's participation
        MatchParticipation participation = matchParticipationRepository
                .findByPlayer_IdAndMatch_Id(playerId, matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Participation not found"));

        //3. Check whether the player has already left
        if(participation.getStatus() != ParticipationStatus.JOINED) {
            throw new InvalidParticipationStatusException("Player has not joined this match");
        }

        //4. Change participation status to LEFT
        participation.setStatus(ParticipationStatus.LEFT);

        //5. Reopen the match if it was full
        if (match.getStatus() == MatchStatus.FULL) {
            match.setStatus(MatchStatus.OPEN);
            matchRepository.save(match);
        }

        //6.Save the participation
        return matchParticipationRepository.save(participation);

    }

    public long getJoinedParticipantCount(Long matchId) {
        return matchParticipationRepository.countByMatch_IdAndStatus(
                matchId,
                ParticipationStatus.JOINED
        );
    }

}
