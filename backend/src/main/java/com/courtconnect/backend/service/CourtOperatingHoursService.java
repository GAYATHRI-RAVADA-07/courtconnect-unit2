package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.Court;
import com.courtconnect.backend.model.CourtAvailability;
import com.courtconnect.backend.model.CourtOperatingHours;
import com.courtconnect.backend.repository.CourtAvailabilityRepository;
import com.courtconnect.backend.repository.CourtOperatingHoursRepository;
import com.courtconnect.backend.repository.CourtRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourtOperatingHoursService {

    private final CourtOperatingHoursRepository operatingHoursRepository;
    private final CourtRepository courtRepository;
    private final CourtAvailabilityRepository availabilityRepository;

    public CourtOperatingHoursService(
            CourtOperatingHoursRepository operatingHoursRepository,
            CourtRepository courtRepository,
            CourtAvailabilityRepository availabilityRepository) {

        this.operatingHoursRepository = operatingHoursRepository;
        this.courtRepository = courtRepository;
        this.availabilityRepository = availabilityRepository;
    }

    public CourtOperatingHours createOperatingHours(
            CourtOperatingHours operatingHours) {

        validateTimes(operatingHours);

        Long courtId = getCourtId(operatingHours);

        Court court = courtRepository.findById(courtId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Court not found"));

        // Each court can have only one operating hours configuration.
        if (operatingHoursRepository.existsByCourt_Id(courtId)) {
            throw new IllegalArgumentException(
                    "Operating hours already exist for this court");
        }

        operatingHours.setCourt(court);

        return operatingHoursRepository.save(operatingHours);
    }

    public List<CourtOperatingHours> getAllOperatingHours() {
        return operatingHoursRepository.findAll();
    }

    public CourtOperatingHours getOperatingHoursById(Long id) {
        return operatingHoursRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Operating hours not found"));
    }

    public CourtOperatingHours getOperatingHoursByCourt(Long courtId) {
        return operatingHoursRepository.findByCourt_Id(courtId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Operating hours not found for this court"));
    }

    @Transactional
    public CourtOperatingHours updateOperatingHours(
            Long id, CourtOperatingHours updatedHours) {

        validateTimes(updatedHours);

        CourtOperatingHours existingHours = getOperatingHoursById(id);

        Long courtId = getCourtId(updatedHours);

        // Keep operating hours associated with their original court.
        if (!existingHours.getCourt().getId().equals(courtId)) {
            throw new IllegalArgumentException(
                    "Operating hours cannot be reassigned to another court");
        }

        courtRepository.findById(courtId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Court not found"));

        // Retrieve existing availability slots before changing operating hours.
        List<CourtAvailability> existingAvailabilities =
                availabilityRepository.findByCourt_Id(courtId);

        // Prevent reducing operating hours if existing availability falls outside the new hours.
        boolean hasOutOfHoursAvailability =
                existingAvailabilities.stream()
                        .anyMatch(availability ->
                                availability.getStartTime()
                                        .isBefore(updatedHours.getOpenTime())
                                        || availability.getEndTime()
                                        .isAfter(updatedHours.getCloseTime()));

        if (hasOutOfHoursAvailability) {
            throw new IllegalArgumentException(
                    "Operating hours cannot exclude existing availability periods");
        }

        existingHours.setOpenTime(updatedHours.getOpenTime());
        existingHours.setCloseTime(updatedHours.getCloseTime());

        return operatingHoursRepository.save(existingHours);
    }

    public void deleteOperatingHours(Long id) {

        CourtOperatingHours existingHours = getOperatingHoursById(id);

        // Operating hours cannot be deleted while the court has availability records.
        if (availabilityRepository.existsByCourt_Id(
                existingHours.getCourt().getId())) {
            throw new IllegalArgumentException(
                    "Cannot delete operating hours while availability records exist");
        }

        operatingHoursRepository.delete(existingHours);
    }

    private void validateTimes(CourtOperatingHours operatingHours) {

        if (operatingHours.getOpenTime() == null
                || operatingHours.getCloseTime() == null) {
            throw new IllegalArgumentException(
                    "Opening time and closing time are required");
        }

        // Ensure closing time is later than opening time.
        if (!operatingHours.getCloseTime()
                .isAfter(operatingHours.getOpenTime())) {
            throw new IllegalArgumentException(
                    "Closing time must be later than opening time");
        }
    }

    private Long getCourtId(CourtOperatingHours operatingHours) {

        if (operatingHours.getCourt() == null
                || operatingHours.getCourt().getId() == null) {
            throw new IllegalArgumentException("Court ID is required");
        }

        return operatingHours.getCourt().getId();
    }
}

