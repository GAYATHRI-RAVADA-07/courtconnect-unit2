package com.courtconnect.backend.service;

import com.courtconnect.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import com.courtconnect.backend.exception.ResourceNotFoundException;
import com.courtconnect.backend.model.User;
import com.courtconnect.backend.repository.PlayerProfileRepository;
import com.courtconnect.backend.repository.FacilityManagerProfileRepository;
import java.util.List;
import com.courtconnect.backend.model.UserUpdateRequest;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PlayerProfileRepository playerProfileRepository;
    private final FacilityManagerProfileRepository facilityManagerProfileRepository;

    public UserService(
            UserRepository userRepository,
            PlayerProfileRepository playerProfileRepository,
            FacilityManagerProfileRepository facilityManagerProfileRepository) {
        this.userRepository = userRepository;
        this.playerProfileRepository = playerProfileRepository;
        this.facilityManagerProfileRepository = facilityManagerProfileRepository;
    }

    public User createUser(User user) {
        if (userRepository.existsByEmailIgnoreCase(user.getEmail())) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    public User updateUser(Long id, UserUpdateRequest updatedUser) {
        User existingUser = getUserById(id);

        if (userRepository.existsByEmailIgnoreCaseAndIdNot(
                updatedUser.getEmail(), id)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists");
        }

        existingUser.setName(updatedUser.getName());
        existingUser.setEmail(updatedUser.getEmail());

        return userRepository.save(existingUser);
    }

    public void deleteUser(Long id) {
        User existingUser = getUserById(id);

        if (playerProfileRepository.existsByUser_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a user account while a player profile is linked to it");
        }

        if (facilityManagerProfileRepository.existsByUser_Id(id)) {
            throw new IllegalArgumentException(
                    "Cannot delete a user account while a facility manager profile is linked to it");
        }

        userRepository.delete(existingUser);
    }
}
