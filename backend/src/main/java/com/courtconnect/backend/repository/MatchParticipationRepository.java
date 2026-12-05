package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.MatchParticipation;
import com.courtconnect.backend.model.ParticipationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MatchParticipationRepository extends JpaRepository<MatchParticipation, Long> {
    Optional<MatchParticipation> findByPlayer_IdAndMatch_Id(
            Long playerId, Long matchId);

    long countByMatch_IdAndStatus(
            Long matchId, ParticipationStatus status);

    boolean existsByPlayer_Id(Long playerId);
}

