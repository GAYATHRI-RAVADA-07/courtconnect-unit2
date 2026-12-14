package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.Court;
import com.courtconnect.backend.model.CourtAvailability;
import com.courtconnect.backend.model.CourtOperatingHours;
import com.courtconnect.backend.repository.CourtAvailabilityRepository;
import com.courtconnect.backend.repository.CourtOperatingHoursRepository;
import com.courtconnect.backend.repository.CourtRepository;
import com.courtconnect.backend.repository.MatchRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class CourtAvailabilityService {

    private final CourtAvailabilityRepository availabilityRepository;
    private final CourtRepository courtRepository;
    private final CourtOperatingHoursRepository operatingHoursRepository;
    private final MatchRepository matchRepository;

    public CourtAvailabilityService(
            CourtAvailabilityRepository availabilityRepository,
            CourtRepository courtRepository,
            CourtOperatingHoursRepository operatingHoursRepository,
            MatchRepository matchRepository) {

        this.availabilityRepository = availabilityRepository;
        this.courtRepository = courtRepository;
        this.operatingHoursRepository = operatingHoursRepository;
        this.matchRepository = matchRepository;
    }

    public CourtAvailability createAvailability(
            CourtAvailability availability) {

        // Validate the availability details before saving a new time slot.
        validateAvailability(availability);

        Long courtId = availability.getCourt().getId();

        Court court = courtRepository.findById(courtId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Court not found"));

        CourtOperatingHours operatingHours =
                operatingHoursRepository.findByCourt_Id(courtId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Operating hours not configured for this court"));

        // Ensure the availability slot falls within the court's operating hours.
        validateWithinOperatingHours(availability, operatingHours);
        validateNoOverlap(availability, null);

        availability.setCourt(court);

        return availabilityRepository.save(availability);
    }

    public List<CourtAvailability> getAllAvailabilities(
            Long courtId, LocalDate date) {

        if (courtId != null && date != null) {
            return availabilityRepository
                    .findByCourt_IdAndAvailabilityDate(courtId, date);
        }

        if (courtId != null) {
            return availabilityRepository.findByCourt_Id(courtId);
        }

        if (date != null) {
            return availabilityRepository.findByAvailabilityDate(date);
        }

        return availabilityRepository.findAll();
    }

    public CourtAvailability getAvailabilityById(Long id) {
        return availabilityRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Court availability not found"));
    }

    @Transactional
    public CourtAvailability updateAvailability(
            Long id, CourtAvailability updatedAvailability) {

        CourtAvailability existingAvailability =
                getAvailabilityById(id);

        // Prevent changes to availability that is already assigned to a match.
        if (matchRepository.existsByAvailability_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot update availability that is already used by a match");
        }

        validateAvailability(updatedAvailability);

        Long courtId = updatedAvailability.getCourt().getId();

        Court court = courtRepository.findById(courtId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Court not found"));

        CourtOperatingHours operatingHours =
                operatingHoursRepository.findByCourt_Id(courtId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Operating hours not configured for this court"));

        validateWithinOperatingHours(updatedAvailability, operatingHours);
        validateNoOverlap(updatedAvailability, id);

        existingAvailability.setAvailabilityDate(
                updatedAvailability.getAvailabilityDate());
        existingAvailability.setStartTime(
                updatedAvailability.getStartTime());
        existingAvailability.setEndTime(
                updatedAvailability.getEndTime());
        existingAvailability.setStatus(
                updatedAvailability.getStatus());
        existingAvailability.setCourt(court);

        return availabilityRepository.save(existingAvailability);
    }

    @Transactional
    public void deleteAvailability(Long id) {

        CourtAvailability availability = getAvailabilityById(id);

        // Prevent deletion of availability that is already assigned to a match.
        if (matchRepository.existsByAvailability_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete availability that is already used by a match");
        }

        availabilityRepository.delete(availability);
    }

    private void validateAvailability(CourtAvailability availability) {

        if (availability.getAvailabilityDate() == null
                || availability.getStartTime() == null
                || availability.getEndTime() == null
                || availability.getStatus() == null) {
            throw new IllegalArgumentException(
                    "Availability date, start time, end time and status are required");
        }

        // Do not allow new availability slots to be created for past dates.
        if (availability.getAvailabilityDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Availability date cannot be in the past");
        }

        if (!availability.getStartTime()
                .isBefore(availability.getEndTime())) {
            throw new IllegalArgumentException(
                    "End time must be later than start time");
        }

        if (availability.getCourt() == null
                || availability.getCourt().getId() == null) {
            throw new IllegalArgumentException("Court ID is required");
        }
    }

    private void validateWithinOperatingHours(
            CourtAvailability availability,
            CourtOperatingHours operatingHours) {

        // Check that the entire availability period fits within operating hours.
        if (availability.getStartTime()
                .isBefore(operatingHours.getOpenTime())
                || availability.getEndTime()
                .isAfter(operatingHours.getCloseTime())) {

            throw new IllegalArgumentException(
                    "Availability must fall within the court's operating hours");
        }
    }

    private void validateNoOverlap(
            CourtAvailability availability, Long excludedId) {

        // Find availability slots for the same court and date that overlap in time.
        List<CourtAvailability> overlapping =
                availabilityRepository
                        .findByCourt_IdAndAvailabilityDateAndStartTimeLessThanAndEndTimeGreaterThan(
                                availability.getCourt().getId(),
                                availability.getAvailabilityDate(),
                                availability.getEndTime(),
                                availability.getStartTime());

        // Ignore the current slot during updates, but reject all other overlaps.
        boolean hasConflict = overlapping.stream()
                .anyMatch(existing ->
                        excludedId == null
                                || !existing.getId().equals(excludedId));

        if (hasConflict) {
            throw new IllegalArgumentException(
                    "This court already has an overlapping availability period");
        }
    }
}
