package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.FacilityManagerProfile;
import com.courtconnect.backend.repository.FacilityManagerProfileRepository;
import org.springframework.stereotype.Service;
import com.courtconnect.backend.repository.CourtRepository;
import com.courtconnect.backend.model.AccountType;
import com.courtconnect.backend.model.User;
import com.courtconnect.backend.repository.UserRepository;

import java.util.List;

@Service
public class FacilityManagerProfileService {

    private final FacilityManagerProfileRepository facilityManagerRepository;
    private final CourtRepository courtRepository;
    private final UserRepository userRepository;

    public FacilityManagerProfileService(
            FacilityManagerProfileRepository facilityManagerRepository,
            CourtRepository courtRepository,
            UserRepository userRepository) {
        this.facilityManagerRepository = facilityManagerRepository;
        this.courtRepository = courtRepository;
        this.userRepository = userRepository;
    }

    public FacilityManagerProfile createFacilityManagerProfile(
            FacilityManagerProfile profile) {

        if (profile.getUser() == null || profile.getUser().getId() == null) {
            throw new IllegalArgumentException("User ID is required");
        }

        Long userId = profile.getUser().getId();

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Ensure only facility manager accounts can have facility manager profiles.
        if (user.getAccountType() != AccountType.FACILITY_MANAGER) {
            throw new IllegalArgumentException(
                    "Only FACILITY_MANAGER accounts can be linked to facility manager profiles");
        }

        // Prevent one user account from being linked to multiple facility manager profiles.
        if (facilityManagerRepository.existsByUser_Id(userId)) {
            throw new IllegalArgumentException(
                    "This user account is already linked to another facility manager profile");
        }

        profile.setUser(user);

        return facilityManagerRepository.save(profile);
    }

    public List<FacilityManagerProfile> getAllFacilityManagerProfiles() {
        return facilityManagerRepository.findAll();
    }

    public FacilityManagerProfile getFacilityManagerProfileById(Long id) {
        return facilityManagerRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Facility manager profile not found"));
    }

    public FacilityManagerProfile getFacilityManagerProfileByUserId(Long userId) {
        return facilityManagerRepository.findByUser_Id(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Facility manager profile not found for this user"));
    }

    public FacilityManagerProfile updateFacilityManagerProfile(
            Long id, FacilityManagerProfile updatedProfile) {

        // Retrieve the existing profile before updating its details.
        FacilityManagerProfile existingProfile = getFacilityManagerProfileById(id);

        existingProfile.setPhone(updatedProfile.getPhone());

        return facilityManagerRepository.save(existingProfile);
    }

    public void deleteFacilityManagerProfile(Long id) {
        FacilityManagerProfile existingProfile = getFacilityManagerProfileById(id);
        // Prevent deleting a facility manager profile that still manages courts.
        if (courtRepository.existsByFacilityManager_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a facility manager profile that manages courts");
        }

        facilityManagerRepository.delete(existingProfile);
    }
}