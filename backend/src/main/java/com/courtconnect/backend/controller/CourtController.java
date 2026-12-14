package com.courtconnect.backend.controller;

import com.courtconnect.backend.model.Court;
import com.courtconnect.backend.service.CourtService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courts")
@CrossOrigin("http://localhost:5173")
public class CourtController {

    private final CourtService courtService;

    public CourtController(CourtService courtService) {
        this.courtService = courtService;
    }

    @PostMapping
    public Court createCourt(@Valid @RequestBody Court court) {
        return courtService.createCourt(court);
    }

    @GetMapping
    public List<Court> getAllCourts(
            @RequestParam(required = false) String sport,
            @RequestParam(required = false) String location) {

        return courtService.getAllCourts(sport, location);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Court> getCourtById(@PathVariable Long id) {
        return ResponseEntity.ok(courtService.getCourtById(id));
    }

    @GetMapping("/manager/{managerId}")
    public List<Court> getCourtsByFacilityManager(
            @PathVariable Long managerId) {
        return courtService.getCourtsByFacilityManager(managerId);
    }

    @PutMapping("/{id}")
    public Court updateCourt(
            @PathVariable Long id,
            @Valid @RequestBody Court court) {
        return courtService.updateCourt(id, court);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourt(@PathVariable Long id) {
        courtService.deleteCourt(id);
        return ResponseEntity.noContent().build();
    }
}
