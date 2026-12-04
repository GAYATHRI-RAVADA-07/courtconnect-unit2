
package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.Court;
import com.courtconnect.backend.model.CourtOperatingHours;
import com.courtconnect.backend.repository.CourtOperatingHoursRepository;
import com.courtconnect.backend.repository.CourtRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourtOperatingHoursService {

    private final CourtOperatingHoursRepository operatingHoursRepository;
    private final CourtRepository courtRepository;

    public CourtOperatingHoursService(
            CourtOperatingHoursRepository operatingHoursRepository,
            CourtRepository courtRepository) {
        this.operatingHoursRepository = operatingHoursRepository;
        this.courtRepository = courtRepository;
    }

    public CourtOperatingHours createOperatingHours(
            CourtOperatingHours operatingHours) {

        validateTimes(operatingHours);

        Long courtId = getCourtId(operatingHours);

        Court court = courtRepository.findById(courtId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Court not found"));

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

    @Transactional
    public CourtOperatingHours updateOperatingHours(
            Long id, CourtOperatingHours updatedHours) {

        validateTimes(updatedHours);

        CourtOperatingHours existingHours = getOperatingHoursById(id);

        Long courtId = getCourtId(updatedHours);

        Court court = courtRepository.findById(courtId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Court not found"));

        if (operatingHoursRepository.existsByCourt_IdAndIdNot(
                courtId, id)) {
            throw new IllegalArgumentException(
                    "Operating hours already exist for this court");
        }

        existingHours.setOpenTime(updatedHours.getOpenTime());
        existingHours.setCloseTime(updatedHours.getCloseTime());
        existingHours.setCourt(court);

        return operatingHoursRepository.save(existingHours);
    }

    public void deleteOperatingHours(Long id) {
        CourtOperatingHours existingHours = getOperatingHoursById(id);
        operatingHoursRepository.delete(existingHours);
    }

    private void validateTimes(CourtOperatingHours operatingHours) {

        if (operatingHours.getOpenTime() == null
                || operatingHours.getCloseTime() == null) {
            throw new IllegalArgumentException(
                    "Opening time and closing time are required");
        }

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
