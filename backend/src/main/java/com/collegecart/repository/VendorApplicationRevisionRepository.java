package com.collegecart.repository;

import com.collegecart.entity.VendorApplicationRevision;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VendorApplicationRevisionRepository
        extends JpaRepository<VendorApplicationRevision, Long> {

    List<VendorApplicationRevision> findAllByVendorProfileIdOrderByRevisionNumberDesc(Long vendorProfileId);

    Optional<VendorApplicationRevision> findByVendorProfileIdAndCurrentTrue(Long vendorProfileId);

    Optional<VendorApplicationRevision> findFirstByVendorProfileIdOrderByRevisionNumberDesc(
            Long vendorProfileId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select revision from VendorApplicationRevision revision "
            + "where revision.vendorProfileId = :profileId and revision.current = true")
    Optional<VendorApplicationRevision> findLockedCurrentByVendorProfileId(
            @Param("profileId") Long profileId);
}
