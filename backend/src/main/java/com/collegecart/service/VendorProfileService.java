package com.collegecart.service;

import com.collegecart.dto.PendingVendorResponse;
import com.collegecart.dto.VendorApplicationRevisionResponse;
import com.collegecart.dto.VendorApplicationStatusResponse;
import com.collegecart.dto.VendorResubmissionRequest;
import com.collegecart.entity.User;
import com.collegecart.entity.VendorApplicationRevision;
import com.collegecart.entity.VendorProfile;
import com.collegecart.enums.ApprovalStatus;
import com.collegecart.enums.Role;
import com.collegecart.exception.ConflictException;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.UserRepository;
import com.collegecart.repository.VendorApplicationRevisionRepository;
import com.collegecart.repository.VendorApplicationDocumentRepository;
import com.collegecart.repository.VendorProfileRepository;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VendorProfileService {

    private final VendorProfileRepository vendorProfileRepository;
    private final VendorApplicationRevisionRepository revisionRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;
    private final VendorApplicationDocumentRepository documentRepository;

    @Autowired
    public VendorProfileService(
            VendorProfileRepository vendorProfileRepository,
            VendorApplicationRevisionRepository revisionRepository,
            UserRepository userRepository,
            ActivityLogService activityLogService,
            VendorApplicationDocumentRepository documentRepository) {
        this.vendorProfileRepository = vendorProfileRepository;
        this.revisionRepository = revisionRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.documentRepository = documentRepository;
    }

    public VendorProfileService(VendorProfileRepository vendorProfileRepository,
            VendorApplicationRevisionRepository revisionRepository, UserRepository userRepository,
            ActivityLogService activityLogService) {
        this(vendorProfileRepository, revisionRepository, userRepository, activityLogService, null);
    }

    public Optional<VendorProfile> findByUserId(Long userId) {
        return vendorProfileRepository.findByUserId(userId);
    }

    @Transactional(readOnly = true)
    public List<PendingVendorResponse> findPendingVendors() {
        return vendorProfileRepository.findByApprovalStatus(ApprovalStatus.PENDING)
                .stream().map(this::toVendorResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PendingVendorResponse> findAllVendors() {
        return vendorProfileRepository.findAll().stream().map(this::toVendorResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<VendorApplicationRevisionResponse> findRevisionHistory(Long vendorId) {
        if (!vendorProfileRepository.existsById(vendorId)) {
            throw new ResourceNotFoundException("Vendor profile not found");
        }
        return revisionRepository.findAllByVendorProfileIdOrderByRevisionNumberDesc(vendorId)
                .stream().map(revision -> new VendorApplicationRevisionResponse(revision,
                        documentRepository.findMetadataByRevisionId(revision.getId()).stream()
                                .map(com.collegecart.dto.VendorApplicationDocumentResponse::new).toList())).toList();
    }

    @Transactional(readOnly = true)
    public VendorApplicationStatusResponse findOwnApplication(Authentication authentication) {
        User vendorUser = findVendorUser(authentication);
        VendorProfile profile = vendorProfileRepository.findByUserId(vendorUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found"));
        return statusResponse(profile);
    }

    @Transactional
    public VendorApplicationStatusResponse resubmit(
            VendorResubmissionRequest request, MultipartFile governmentId,
            MultipartFile businessProof, MultipartFile shopPhoto, Authentication authentication) {
        VendorApplicationDocumentService.validateRequiredFiles(governmentId, businessProof, shopPhoto);
        User vendorUser = findVendorUser(authentication);
        VendorProfile lookup = vendorProfileRepository.findByUserId(vendorUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found"));
        VendorProfile profile = vendorProfileRepository.findLockedById(lookup.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found"));

        if (profile.getApprovalStatus() != ApprovalStatus.REJECTED) {
            throw new ConflictException("Only a rejected vendor application can be resubmitted");
        }

        VendorApplicationRevision current = revisionRepository
                .findLockedCurrentByVendorProfileId(profile.getId())
                .orElseThrow(() -> new IllegalStateException("Current vendor revision is missing"));
        if (current.getStatus() != ApprovalStatus.REJECTED) {
            throw new ConflictException("Only a rejected vendor application can be resubmitted");
        }

        VendorApplicationRevision latest = revisionRepository
                .findFirstByVendorProfileIdOrderByRevisionNumberDesc(profile.getId())
                .orElseThrow(() -> new IllegalStateException("Vendor revision history is missing"));

        current.setCurrent(false);
        // The partial unique index is immediate, so clear the old current row in
        // the database before the IDENTITY insert for the replacement revision.
        revisionRepository.saveAndFlush(current);

        VendorApplicationRevision next = new VendorApplicationRevision();
        next.setVendorProfileId(profile.getId());
        next.setRevisionNumber(latest.getRevisionNumber() + 1);
        next.setCurrent(true);
        next.setStatus(ApprovalStatus.PENDING);
        next.setContactName(request.getContactName().trim());
        next.setContactEmail(request.getContactEmail().trim().toLowerCase(java.util.Locale.ROOT));
        next.setPhoneSnapshot(blankToNull(request.getPhone()));
        next.setShopNameSnapshot(request.getShopName().trim());
        next.setShopDescriptionSnapshot(blankToNull(request.getShopDescription()));
        next.setShopAddressSnapshot(blankToNull(request.getShopAddress()));
        next.setGovernmentIdType(request.getGovernmentIdType().trim());
        next.setGstNumberSnapshot(request.getGstNumber() == null || request.getGstNumber().isBlank()
                ? null : request.getGstNumber().trim());
        next.setSubmittedAt(utcNow());
        next.setLegacyImport(false);
        VendorApplicationRevision savedNext = revisionRepository.save(next);
        documentRepository.save(VendorApplicationDocumentService.document(savedNext.getId(), "GOVERNMENT_ID", governmentId));
        documentRepository.save(VendorApplicationDocumentService.document(savedNext.getId(), "BUSINESS_PROOF", businessProof));
        documentRepository.save(VendorApplicationDocumentService.document(savedNext.getId(), "SHOP_PHOTO", shopPhoto));

        profile.setShopName(next.getShopNameSnapshot());
        profile.setShopDescription(next.getShopDescriptionSnapshot());
        profile.setShopAddress(next.getShopAddressSnapshot());
        profile.setApprovalStatus(ApprovalStatus.PENDING);
        vendorProfileRepository.save(profile);

        activityLogService.record(
                "VENDOR_RESUBMITTED",
                vendorUser.getFullName() + " resubmitted vendor shop " + next.getShopNameSnapshot() + ".",
                vendorUser,
                vendorUser);
        return statusResponse(profile);
    }

    @Transactional
    public VendorProfile updateApprovalStatus(
            Long vendorId, ApprovalStatus status, String reason, Authentication authentication) {
        if (status != ApprovalStatus.APPROVED && status != ApprovalStatus.REJECTED) {
            throw new IllegalArgumentException("Only approval or rejection decisions are allowed");
        }
        String trimmedReason = reason == null ? null : reason.trim();
        if (status == ApprovalStatus.REJECTED
                && (trimmedReason == null || trimmedReason.isBlank() || trimmedReason.length() > 500)) {
            throw new IllegalArgumentException("A nonblank rejection reason of at most 500 characters is required");
        }

        User reviewer = userRepository.findByEmail(authentication.getName())
                .filter(user -> user.getRole() == Role.ADMIN && user.isActive())
                .orElseThrow(() -> new IllegalArgumentException("An active admin reviewer is required"));

        VendorProfile profile = vendorProfileRepository.findLockedById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found"));
        if (profile.getApprovalStatus() != ApprovalStatus.PENDING) {
            throw new ConflictException("This vendor application has already been reviewed");
        }

        VendorApplicationRevision revision = revisionRepository
                .findLockedCurrentByVendorProfileId(vendorId)
                .orElseThrow(() -> new IllegalStateException("Current vendor revision is missing"));
        if (revision.getStatus() != ApprovalStatus.PENDING) {
            throw new ConflictException("This vendor application has already been reviewed");
        }

        revision.setStatus(status);
        revision.setReviewedAt(utcNow());
        revision.setReviewerUserId(reviewer.getId());
        revision.setReviewerNameSnapshot(reviewer.getFullName());
        revision.setReviewerEmailSnapshot(reviewer.getEmail());
        revision.setRejectionReason(status == ApprovalStatus.REJECTED ? trimmedReason : null);
        revisionRepository.save(revision);

        profile.setApprovalStatus(status);
        VendorProfile savedProfile = vendorProfileRepository.save(profile);
        User vendorUser = savedProfile.getUser();
        String type = status == ApprovalStatus.APPROVED ? "VENDOR_APPROVED" : "VENDOR_REJECTED";
        String action = status == ApprovalStatus.APPROVED ? "approved" : "rejected";
        String description = vendorUser.getFullName() + "'s application for "
                + revision.getShopNameSnapshot() + " was " + action + ".";
        activityLogService.record(type, description, reviewer, vendorUser);
        return savedProfile;
    }

    private PendingVendorResponse toVendorResponse(VendorProfile profile) {
        VendorApplicationRevision revision = revisionRepository
                .findByVendorProfileIdAndCurrentTrue(profile.getId()).orElse(null);
        return new PendingVendorResponse(profile, revision);
    }

    private VendorApplicationStatusResponse statusResponse(VendorProfile profile) {
        return new VendorApplicationStatusResponse(
                profile.getId(),
                profile.getApprovalStatus(),
                revisionRepository.findAllByVendorProfileIdOrderByRevisionNumberDesc(profile.getId())
                        .stream().map(revision -> new VendorApplicationRevisionResponse(revision,
                                documentRepository.findMetadataByRevisionId(revision.getId()).stream()
                                        .map(com.collegecart.dto.VendorApplicationDocumentResponse::new).toList())).toList());
    }

    private User findVendorUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .filter(user -> user.getRole() == Role.VENDOR && user.isActive())
                .orElseThrow(() -> new IllegalArgumentException("An active vendor account is required"));
    }

    private static LocalDateTime utcNow() {
        return LocalDateTime.now(ZoneOffset.UTC);
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }
}
