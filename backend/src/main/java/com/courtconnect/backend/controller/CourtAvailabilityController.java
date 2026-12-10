package com.courtconnect.backend.controller;

import com.courtconnect.backend.model.CourtAvailability;
import com.courtconnect.backend.service.CourtAvailabilityService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/court-availabilities")
@CrossOrigin(origins = "http://localhost:5173")
public class CourtAvailabilityController {

    private final CourtAvailabilityService availabilityService;

    public CourtAvailabilityController(
            CourtAvailabilityService availabilityService) {
        this.availabilityService = availabilityService;
    }

    @PostMapping
    public CourtAvailability createCourtAvailability(@Valid @RequestBody CourtAvailability availability){
        return availabilityService.createAvailability(availability);
    }

    @GetMapping
    public List<CourtAvailability> getAllAvailabilities(
            @RequestParam(required = false) Long courtId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date) {

        return availabilityService.getAllAvailabilities(courtId, date);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourtAvailability> getAvailabilityById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                availabilityService.getAvailabilityById(id));
    }

    @PutMapping("/{id}")
    public CourtAvailability updateAvailability(
            @PathVariable Long id,
            @Valid @RequestBody CourtAvailability availability) {

        return availabilityService.updateAvailability(id, availability);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAvailability(
            @PathVariable Long id) {

        availabilityService.deleteAvailability(id);
        return ResponseEntity.noContent().build();
    }
}