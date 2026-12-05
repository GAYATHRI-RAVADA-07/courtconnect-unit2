package com.courtconnect.backend.controller;

import com.courtconnect.backend.model.PlayerProfile;
import com.courtconnect.backend.service.PlayerProfileService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/player-profiles")
@CrossOrigin(origins = "http://localhost:5173")
public class PlayerProfileController {

    private final PlayerProfileService playerProfileService;

    public PlayerProfileController(PlayerProfileService playerProfileService) {
        this.playerProfileService = playerProfileService;
    }

    @PostMapping
    public PlayerProfile createPlayerProfile(@Valid @RequestBody PlayerProfile playerProfile){
        return playerProfileService.createPlayerProfile(playerProfile);
    }

    @GetMapping
    public  List<PlayerProfile> getAllPlayerProfiles(){
        return playerProfileService.getAllPlayerProfiles();
    }

    @GetMapping("/{id}")
    public PlayerProfile getPlayerProfileById(@PathVariable Long id) {
        return playerProfileService.getPlayerProfileById(id);
    }

    @GetMapping("/user/{userId}")
    public PlayerProfile getPlayerProfileByUserId(@PathVariable Long userId) {
        return playerProfileService.getPlayerProfileByUserId(userId);
    }

    @PutMapping("/{id}")
    public PlayerProfile updatePlayerProfile(
            @PathVariable Long id,
            @Valid @RequestBody PlayerProfile updatedProfile) {
        return playerProfileService.updatePlayerProfile(id, updatedProfile);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePlayerProfile(@PathVariable Long id) {
        playerProfileService.deletePlayerProfile(id);
        return ResponseEntity.noContent().build();
    }

}
