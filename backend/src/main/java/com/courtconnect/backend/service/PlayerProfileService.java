package com.courtconnect.backend.service;

import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.PlayerProfile;
import com.courtconnect.backend.repository.PlayerProfileRepository;
import com.courtconnect.backend.repository.MatchRepository;
import com.courtconnect.backend.repository.MatchParticipationRepository;
import com.courtconnect.backend.repository.UserRepository;
import com.courtconnect.backend.model.User;
import com.courtconnect.backend.model.AccountType;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlayerProfileService {

    private final PlayerProfileRepository playerProfileRepository;
    private final MatchRepository matchRepository;
    private final MatchParticipationRepository matchParticipationRepository;
    private final UserRepository userRepository;

    public PlayerProfileService(
            PlayerProfileRepository playerProfileRepository,
            MatchRepository matchRepository,
            MatchParticipationRepository matchParticipationRepository,
            UserRepository userRepository) {

        this.playerProfileRepository = playerProfileRepository;
        this.matchRepository = matchRepository;
        this.matchParticipationRepository = matchParticipationRepository;
        this.userRepository = userRepository;
    }

    public PlayerProfile createPlayerProfile(PlayerProfile playerProfile) {

        if (playerProfile.getUser() == null || playerProfile.getUser().getId() == null) {
            throw new IllegalArgumentException("User ID is required");
        }

        Long userId = playerProfile.getUser().getId();

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Ensure only player accounts can have player profiles.
        if (user.getAccountType() != AccountType.PLAYER) {
            throw new IllegalArgumentException(
                    "Only PLAYER accounts can be linked to player profiles");
        }

        // Prevent one user account from being linked to multiple player profiles.
        if (playerProfileRepository.existsByUser_Id(userId)) {
            throw new IllegalArgumentException(
                    "This user account is already linked to another player profile");
        }

        playerProfile.setUser(user);

        return playerProfileRepository.save(playerProfile);
    }

    public List<PlayerProfile> getAllPlayerProfiles() {
        return playerProfileRepository.findAll();
    }

    public PlayerProfile getPlayerProfileById(Long id) {
        return playerProfileRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Player Profile not found"));
    }

    public PlayerProfile getPlayerProfileByUserId(Long userId) {
        return playerProfileRepository.findByUser_Id(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Player Profile not found"));
    }

    public PlayerProfile updatePlayerProfile(Long id, PlayerProfile updatedProfile) {
        // Retrieve the existing profile before updating its details.
        PlayerProfile existingProfile = getPlayerProfileById(id);

        existingProfile.setName(updatedProfile.getName());
        existingProfile.setSkillLevel(updatedProfile.getSkillLevel());
        existingProfile.setPhone(updatedProfile.getPhone());
        existingProfile.setAboutMe(updatedProfile.getAboutMe());
        // Validate the linked user account when an account ID is provided.
        if (updatedProfile.getUser() != null
                && updatedProfile.getUser().getId() != null) {

            Long userId = updatedProfile.getUser().getId();

            User user = userRepository.findById(userId)
                    .orElseThrow(() ->
                            new ResourceNotFoundException("User not found"));

            if (user.getAccountType() != AccountType.PLAYER) {
                throw new IllegalArgumentException(
                        "Only PLAYER accounts can be linked to player profiles");
            }

            if (playerProfileRepository.existsByUser_IdAndIdNot(userId, id)) {
                throw new IllegalArgumentException(
                        "This user account is already linked to another player profile");
            }

            existingProfile.setUser(user);
        }

        return playerProfileRepository.save(existingProfile);
    }

    public void deletePlayerProfile(Long id) {
        PlayerProfile existingProfile = getPlayerProfileById(id);
        // Prevent deleting a player profile that has created matches.
        if (matchRepository.existsByCreatedByPlayer_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a player profile that has created matches");
        }
        // Prevent deleting a player profile with existing participation records.
        if (matchParticipationRepository.existsByPlayer_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a player profile that has participation records");
        }

        playerProfileRepository.delete(existingProfile);
    }
}
