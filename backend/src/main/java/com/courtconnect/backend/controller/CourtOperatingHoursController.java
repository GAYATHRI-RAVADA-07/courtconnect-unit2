
package com.courtconnect.backend.controller;

import com.courtconnect.backend.model.CourtOperatingHours;
import com.courtconnect.backend.service.CourtOperatingHoursService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/court-operating-hours")
@CrossOrigin("http://localhost:5173")
public class CourtOperatingHoursController {

    private final CourtOperatingHoursService operatingHoursService;

    public CourtOperatingHoursController(
            CourtOperatingHoursService operatingHoursService) {
        this.operatingHoursService = operatingHoursService;
    }

    @PostMapping
    public CourtOperatingHours createOperatingHours(
            @Valid @RequestBody CourtOperatingHours operatingHours) {
        return operatingHoursService.createOperatingHours(operatingHours);
    }

    @GetMapping
    public List<CourtOperatingHours> getAllOperatingHours() {
        return operatingHoursService.getAllOperatingHours();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourtOperatingHours> getOperatingHoursById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                operatingHoursService.getOperatingHoursById(id));
    }

    @GetMapping("/court/{courtId}")
    public ResponseEntity<CourtOperatingHours> getOperatingHoursByCourt(
            @PathVariable Long courtId) {
        return ResponseEntity.ok(
                operatingHoursService.getOperatingHoursByCourt(courtId));
    }

    @PutMapping("/{id}")
    public CourtOperatingHours updateOperatingHours(
            @PathVariable Long id,
            @Valid @RequestBody CourtOperatingHours operatingHours) {
        return operatingHoursService.updateOperatingHours(id, operatingHours);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOperatingHours(@PathVariable Long id) {
        operatingHoursService.deleteOperatingHours(id);
        return ResponseEntity.noContent().build();
    }
}
