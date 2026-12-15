package com.collegecart.repository;

import com.collegecart.entity.MarketplaceMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MarketplaceMessageRepository extends JpaRepository<MarketplaceMessage, Long> {
    List<MarketplaceMessage> findByConversationIdOrderByCreatedAtAscIdAsc(Long conversationId);
    java.util.Optional<MarketplaceMessage> findTopByConversationIdOrderByCreatedAtDescIdDesc(Long conversationId);
    long countByConversationIdAndSenderIdNotAndReadAtIsNull(Long conversationId, Long readerId);

    @Modifying
    @Query("update MarketplaceMessage message set message.readAt = :readAt "
            + "where message.conversation.id = :conversationId and message.sender.id <> :readerId "
            + "and message.readAt is null")
    int markConversationMessagesRead(@Param("conversationId") Long conversationId,
            @Param("readerId") Long readerId, @Param("readAt") java.time.LocalDateTime readAt);
}
