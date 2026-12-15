package com.collegecart.service;

import com.collegecart.dto.ActivityLogResponse;
import com.collegecart.entity.ActivityLog;
import com.collegecart.entity.User;
import com.collegecart.repository.ActivityLogRepository;
import com.collegecart.repository.UserRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;

    public ActivityLogService(
            ActivityLogRepository activityLogRepository,
            UserRepository userRepository) {
        this.activityLogRepository = activityLogRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void record(String type, String description, User actor, User relatedUser) {
        ActivityLog activity = new ActivityLog();
        activity.setType(type);
        activity.setDescription(description);
        copyUser(activity, actor, true);
        copyUser(activity, relatedUser, false);
        activityLogRepository.save(activity);
    }

    @Transactional
    public void recordForEmail(
            String type, String description, String actorEmail, User relatedUser) {
        String email = actorEmail == null ? "" : actorEmail.trim().toLowerCase(Locale.ROOT);
        User actor = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Activity actor account was not found"));
        record(type, description, actor, relatedUser);
    }

    @Transactional(readOnly = true)
    public List<ActivityLogResponse> getRecentActivities() {
        return activityLogRepository.findTop100ByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(ActivityLogResponse::new)
                .toList();
    }

    private void copyUser(ActivityLog activity, User user, boolean actor) {
        if (user == null) {
            return;
        }
        if (actor) {
            activity.setActorUserId(user.getId());
            activity.setActorName(user.getFullName());
            activity.setActorEmail(user.getEmail());
        } else {
            activity.setRelatedUserId(user.getId());
            activity.setRelatedUserName(user.getFullName());
            activity.setRelatedUserEmail(user.getEmail());
        }
    }
}
