package com.courtconnect.backend.repository;

import com.courtconnect.backend.model.FacilityManagerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FacilityManagerProfileRepository
        extends JpaRepository<FacilityManagerProfile, Long> {

    Optional<FacilityManagerProfile> findByUser_Id(Long userId);

    boolean existsByUser_Id(Long userId);

    boolean existsByUser_IdAndIdNot(Long userId, Long id);
}
