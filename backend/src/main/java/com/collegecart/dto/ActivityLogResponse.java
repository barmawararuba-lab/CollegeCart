package com.collegecart.dto;

import com.collegecart.entity.ActivityLog;
import java.time.LocalDateTime;

public record ActivityLogResponse(
        Long id,
        String type,
        String description,
        LocalDateTime createdAt,
        Long actorUserId,
        String actorName,
        String actorEmail,
        Long relatedUserId,
        String relatedUserName,
        String relatedUserEmail) {

    public ActivityLogResponse(ActivityLog activity) {
        this(
                activity.getId(),
                activity.getType(),
                activity.getDescription(),
                activity.getCreatedAt(),
                activity.getActorUserId(),
                activity.getActorName(),
                activity.getActorEmail(),
                activity.getRelatedUserId(),
                activity.getRelatedUserName(),
                activity.getRelatedUserEmail());
    }
}
