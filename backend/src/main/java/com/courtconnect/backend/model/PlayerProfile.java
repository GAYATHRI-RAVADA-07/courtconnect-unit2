package com.courtconnect.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "player_profiles")
public class PlayerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    @Column(nullable = false)
    private String name;

    @NotBlank(message = "Skill level is required")
    private String skillLevel;

    @NotBlank(message = "Phone number is required")
    private String phone;

    private String aboutMe;

    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    public PlayerProfile() {
    }

    public PlayerProfile(
            String name,
            String skillLevel,
            String phone,
            String aboutMe,
            User user) {
        this.name = name;
        this.skillLevel = skillLevel;
        this.phone = phone;
        this.aboutMe = aboutMe;
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSkillLevel() {
        return skillLevel;
    }

    public void setSkillLevel(String skillLevel) {
        this.skillLevel = skillLevel;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAboutMe() {
        return aboutMe;
    }

    public void setAboutMe(String aboutMe) {
        this.aboutMe = aboutMe;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}