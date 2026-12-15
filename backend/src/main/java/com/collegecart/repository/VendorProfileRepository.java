package com.collegecart.repository;

import com.collegecart.entity.VendorProfile;
import com.collegecart.enums.ApprovalStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;

public interface VendorProfileRepository
        extends JpaRepository<VendorProfile, Long> {

    Optional<VendorProfile> findByUserId(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select vendor from VendorProfile vendor where vendor.id = :id")
    Optional<VendorProfile> findLockedById(@Param("id") Long id);

    List<VendorProfile> findByApprovalStatus(ApprovalStatus approvalStatus);

    boolean existsByUserIdAndApprovalStatus(
            Long userId,
            ApprovalStatus approvalStatus);
}
