
package com.courtconnect.backend.controller;

import com.courtconnect.backend.model.MatchParticipation;
import com.courtconnect.backend.repository.MatchParticipationRepository;
import com.courtconnect.backend.service.MatchParticipationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174"
})
@RequestMapping("/api/match-participations")
public class MatchParticipationController {

    private final MatchParticipationRepository matchParticipationRepository;
    private final MatchParticipationService matchParticipationService;

    public MatchParticipationController(
            MatchParticipationRepository matchParticipationRepository,
            MatchParticipationService matchParticipationService) {

        this.matchParticipationRepository = matchParticipationRepository;
        this.matchParticipationService = matchParticipationService;
    }

    // Join a match
    @PostMapping("/join")
    public MatchParticipation joinMatch(
            @RequestParam Long playerId,
            @RequestParam Long matchId) {

        return matchParticipationService.joinMatch(playerId, matchId);
    }

    //Leave a match
    @DeleteMapping("/leave")
    public MatchParticipation leaveMatch(
            @RequestParam Long playerId,@RequestParam Long matchId) {

        return matchParticipationService.leaveMatch(playerId, matchId);

    }


    // Get all participations
    @GetMapping
    public List<MatchParticipation> getAllParticipations() {
        return matchParticipationRepository.findAll();
    }

    // Get participation by ID
    @GetMapping("/{id}")
    public ResponseEntity<MatchParticipation> getParticipationById(
            @PathVariable Long id) {

        return matchParticipationRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
