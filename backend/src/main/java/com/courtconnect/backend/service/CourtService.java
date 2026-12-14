package com.courtconnect.backend.service;

import com.courtconnect.backend.repository.CourtOperatingHoursRepository;
import com.courtconnect.backend.repository.CourtAvailabilityRepository;
import com.courtconnect.backend.repository.MatchRepository;
import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.Court;
import com.courtconnect.backend.model.FacilityManagerProfile;
import com.courtconnect.backend.repository.CourtRepository;
import com.courtconnect.backend.repository.FacilityManagerProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourtService {

    private final CourtRepository courtRepository;
    // Verify the facility manager before assigning the court.
    private final FacilityManagerProfileRepository facilityManagerRepository;
    private final CourtAvailabilityRepository availabilityRepository;
    private final MatchRepository matchRepository;
    private final CourtOperatingHoursRepository operatingHoursRepository;

    public CourtService(
            CourtRepository courtRepository,
            FacilityManagerProfileRepository facilityManagerRepository,
            CourtAvailabilityRepository availabilityRepository,
            MatchRepository matchRepository,
            CourtOperatingHoursRepository operatingHoursRepository) {

        this.courtRepository = courtRepository;
        this.facilityManagerRepository = facilityManagerRepository;
        this.availabilityRepository = availabilityRepository;
        this.matchRepository = matchRepository;
        this.operatingHoursRepository = operatingHoursRepository;
    }

    public Court createCourt(Court court) {
        FacilityManagerProfile manager = getFacilityManager(court);
        court.setFacilityManager(manager);
        return courtRepository.save(court);
    }

    public List<Court> getAllCourts(String sport, String location) {

        // Apply sport and location filters based on the search criteria provided.
        if (sport != null && location != null) {
            return courtRepository
                    .findBySportContainingIgnoreCaseAndLocationContainingIgnoreCase(
                            sport, location);
        }

        if (sport != null) {
            return courtRepository.findBySportContainingIgnoreCase(sport);
        }

        if (location != null) {
            return courtRepository.findByLocationContainingIgnoreCase(location);
        }

        return courtRepository.findAll();
    }

    public List<Court> getCourtsByFacilityManager(Long facilityManagerId) {
        return courtRepository.findByFacilityManager_Id(facilityManagerId);
    }

    // Retrieve the existing court before applying the updated details.
    public Court getCourtById(Long id) {
        return courtRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Court not found"));
    }

    public Court updateCourt(Long id, Court updatedCourt) {
        Court existingCourt = getCourtById(id);
        FacilityManagerProfile manager = getFacilityManager(updatedCourt);

        existingCourt.setCourtName(updatedCourt.getCourtName());
        existingCourt.setSport(updatedCourt.getSport());
        existingCourt.setLocation(updatedCourt.getLocation());
        existingCourt.setStatus(updatedCourt.getStatus());
        existingCourt.setFacilityManager(manager);

        return courtRepository.save(existingCourt);
    }

    // Prevent deleting a court that still has operating hours configured.
    public void deleteCourt(Long id) {
        Court existingCourt = getCourtById(id);

        // Prevent deleting a court that still has availability records.
        if (operatingHoursRepository.existsByCourt_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a court that has operating hours configured");
        }

        // Prevent deleting a court associated with existing matches.
        if (availabilityRepository.existsByCourt_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a court that has availability records");
        }

        if (matchRepository.existsByAvailability_Court_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a court that has matches");
        }

        courtRepository.delete(existingCourt);
    }

    private FacilityManagerProfile getFacilityManager(Court court) {
        if (court.getFacilityManager() == null
                || court.getFacilityManager().getId() == null) {
            throw new IllegalArgumentException("Facility manager ID is required");
        }

        return facilityManagerRepository.findById(
                        court.getFacilityManager().getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Facility manager not found"));
    }

}
