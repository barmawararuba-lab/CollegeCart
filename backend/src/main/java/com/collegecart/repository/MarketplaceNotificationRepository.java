package com.collegecart.repository;

import com.collegecart.entity.MarketplaceNotification;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MarketplaceNotificationRepository extends JpaRepository<MarketplaceNotification, Long> {
    boolean existsByEventKey(String eventKey);
    List<MarketplaceNotification> findTop50ByRecipientIdOrderByCreatedAtDescIdDesc(Long recipientId);
    long countByRecipientIdAndReadAtIsNull(Long recipientId);
    Optional<MarketplaceNotification> findByIdAndRecipientId(Long id, Long recipientId);

    @Modifying
    @Query("update MarketplaceNotification notification set notification.readAt = current_timestamp "
            + "where notification.recipient.id = :recipientId and notification.readAt is null")
    int markAllRead(@Param("recipientId") Long recipientId);
}
