package com.collegecart.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public class MarketplaceMeetingDetailsRequest {
    @NotBlank(message = "Meeting location is required")
    @Size(max = 250, message = "Meeting location cannot exceed 250 characters")
    private String meetingLocation;

    @Future(message = "Meeting date and time must be in the future")
    private LocalDateTime meetingAt;

    public String getMeetingLocation() { return meetingLocation; }
    public void setMeetingLocation(String meetingLocation) { this.meetingLocation = meetingLocation; }
    public LocalDateTime getMeetingAt() { return meetingAt; }
    public void setMeetingAt(LocalDateTime meetingAt) { this.meetingAt = meetingAt; }
}
