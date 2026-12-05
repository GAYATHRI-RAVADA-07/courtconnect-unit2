package com.courtconnect.backend.controller;

import com.courtconnect.backend.model.FacilityManagerProfile;
import com.courtconnect.backend.service.FacilityManagerProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/facility-manager-profiles")
@CrossOrigin(origins = "http://localhost:5173")
public class FacilityManagerProfileController {

    private final FacilityManagerProfileService facilityManagerProfileService;

    public FacilityManagerProfileController(
            FacilityManagerProfileService facilityManagerProfileService) {
        this.facilityManagerProfileService = facilityManagerProfileService;
    }

    @PostMapping
    public FacilityManagerProfile createFacilityManagerProfile(
            @Valid @RequestBody FacilityManagerProfile profile) {
        return facilityManagerProfileService.createFacilityManagerProfile(profile);
    }

    @GetMapping
    public List<FacilityManagerProfile> getAllFacilityManagerProfiles(){
        return facilityManagerProfileService.getAllFacilityManagerProfiles();
    }

    @GetMapping("/user/{userId}")
    public FacilityManagerProfile getFacilityManagerProfileByUserId(
            @PathVariable Long userId) {
        return facilityManagerProfileService.getFacilityManagerProfileByUserId(userId);
    }

    @PutMapping("/{id}")
    public FacilityManagerProfile updateFacilityManagerProfile(
            @PathVariable Long id,
            @Valid @RequestBody FacilityManagerProfile updatedProfile) {
        return facilityManagerProfileService.updateFacilityManagerProfile(id, updatedProfile);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFacilityManagerProfile(@PathVariable Long id) {
        facilityManagerProfileService.deleteFacilityManagerProfile(id);
        return ResponseEntity.noContent().build();
    }



}
