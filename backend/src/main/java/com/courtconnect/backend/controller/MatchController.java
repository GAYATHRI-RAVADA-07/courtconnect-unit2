
package com.courtconnect.backend.controller;

import com.courtconnect.backend.model.Match;
import com.courtconnect.backend.model.MatchStatus;
import com.courtconnect.backend.repository.MatchRepository;
import com.courtconnect.backend.service.MatchService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174"
})
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchRepository matchRepository;
    private final MatchService matchService;

    public MatchController(
            MatchRepository matchRepository,
            MatchService matchService) {
        this.matchRepository = matchRepository;
        this.matchService = matchService;
    }

    @PostMapping
    public ResponseEntity<Match> createMatch(
            @Valid @RequestBody Match match) {

        Match savedMatch = matchService.createMatch(match);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedMatch);
    }

    @GetMapping
    public List<Match> getAllMatches() {
        return matchRepository.findAll();
    }

    @GetMapping("/search")
    public List<Match> searchMatches(
            @RequestParam(required = false) String sport,
            @RequestParam(required = false) String skillLevel,
            @RequestParam(required = false) LocalDate date,
            @RequestParam(required = false) MatchStatus status) {

        return matchService.searchMatches(
                sport, skillLevel, date, status);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Match> getMatchById(
            @PathVariable Long id) {

        return matchRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Match> updateMatch(
            @PathVariable Long id,
            @Valid @RequestBody Match match) {

        return ResponseEntity.ok(
                matchService.updateMatch(id, match));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelMatch(
            @PathVariable Long id) {

        matchService.cancelMatch(id);
        return ResponseEntity.noContent().build();
    }
}
