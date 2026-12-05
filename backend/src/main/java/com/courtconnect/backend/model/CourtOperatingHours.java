package com.courtconnect.backend.model;

import java.time.LocalTime;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "court_operating_hours",
uniqueConstraints = {
        @UniqueConstraint(name = "uk_court_operating_hours_court", columnNames = "court_id")
 })
public class CourtOperatingHours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @NotNull(message = "Opening time is required")
    @Column(nullable = false)
    private LocalTime openTime;

    @NotNull(message = "Closing time is required")
    @Column(nullable = false)
    private LocalTime closeTime;

    @OneToOne
    @JoinColumn(name = "court_id", nullable = false)
    private Court court;

    public CourtOperatingHours() {

    }

    public CourtOperatingHours(LocalTime openTime, LocalTime closeTime, Court court){
        this.openTime = openTime;
        this.closeTime = closeTime;
        this.court = court;
    }

    public Long getId() {
        return id;
    }


    public LocalTime getOpenTime() {
        return openTime;
    }

    public void setOpenTime(LocalTime openTime) {
        this.openTime = openTime;
    }

    public LocalTime getCloseTime(){
        return closeTime;
    }

    public void setCloseTime(LocalTime closeTime) {
        this.closeTime = closeTime;
    }

    public Court getCourt() {
        return court;
    }

    public void setCourt(Court court){
        this.court = court;
    }


}
