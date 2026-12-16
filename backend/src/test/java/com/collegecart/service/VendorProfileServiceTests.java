package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.when;

import com.collegecart.entity.User;
import com.collegecart.entity.VendorProfile;
import com.collegecart.enums.ApprovalStatus;
import com.collegecart.enums.Role;
import com.collegecart.exception.ConflictException;
import com.collegecart.repository.VendorProfileRepository;
import com.collegecart.repository.VendorApplicationRevisionRepository;
import com.collegecart.repository.UserRepository;
import com.collegecart.repository.VendorApplicationDocumentRepository;
import com.collegecart.entity.VendorApplicationRevision;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.ArgumentCaptor;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
class VendorProfileServiceTests {
    @Mock private VendorProfileRepository vendorProfileRepository;
    @Mock private VendorApplicationRevisionRepository revisionRepository;
    @Mock private UserRepository userRepository;
    @Mock private ActivityLogService activityLogService;
    @Mock private VendorApplicationDocumentRepository documentRepository;
    @Mock private Authentication authentication;
    @InjectMocks private VendorProfileService service;

    @Test
    void decisionLookupUsesPessimisticWriteLock() throws Exception {
        Lock lock = VendorProfileRepository.class.getMethod("findLockedById", Long.class)
                .getAnnotation(Lock.class);
        assertNotNull(lock);
        assertEquals(LockModeType.PESSIMISTIC_WRITE, lock.value());
    }

    @Test
    void approvalLocksPendingApplicationAndRecordsActivity() {
        VendorProfile profile = profile(4L, ApprovalStatus.PENDING);
        VendorApplicationRevision revision = revision(4L, profile, ApprovalStatus.PENDING);
        User reviewer = profile(10L, ApprovalStatus.APPROVED).getUser();
        reviewer.setRole(Role.ADMIN);
        reviewer.setActive(true);
        when(vendorProfileRepository.findLockedById(4L)).thenReturn(Optional.of(profile));
        when(revisionRepository.findLockedCurrentByVendorProfileId(4L)).thenReturn(Optional.of(revision));
        when(vendorProfileRepository.save(profile)).thenReturn(profile);
        when(userRepository.findByEmail("admin@example.edu")).thenReturn(Optional.of(reviewer));
        when(authentication.getName()).thenReturn("admin@example.edu");

        service.updateApprovalStatus(4L, ApprovalStatus.APPROVED, null, authentication);

        assertEquals(ApprovalStatus.APPROVED, profile.getApprovalStatus());
        assertEquals(ApprovalStatus.APPROVED, revision.getStatus());
        assertNotNull(revision.getReviewedAt());
        verify(vendorProfileRepository).save(profile);
        verify(revisionRepository).save(revision);
        verify(activityLogService).record(any(), any(), any(), any());
    }

    @Test
    void rejectionLocksPendingApplicationAndRecordsActivity() {
        VendorProfile profile = profile(4L, ApprovalStatus.PENDING);
        VendorApplicationRevision revision = revision(4L, profile, ApprovalStatus.PENDING);
        User reviewer = profile(10L, ApprovalStatus.APPROVED).getUser();
        reviewer.setRole(Role.ADMIN);
        reviewer.setActive(true);
        when(vendorProfileRepository.findLockedById(4L)).thenReturn(Optional.of(profile));
        when(revisionRepository.findLockedCurrentByVendorProfileId(4L)).thenReturn(Optional.of(revision));
        when(vendorProfileRepository.save(profile)).thenReturn(profile);
        when(userRepository.findByEmail("admin@example.edu")).thenReturn(Optional.of(reviewer));
        when(authentication.getName()).thenReturn("admin@example.edu");

        service.updateApprovalStatus(4L, ApprovalStatus.REJECTED, "  Missing business details  ", authentication);

        assertEquals(ApprovalStatus.REJECTED, profile.getApprovalStatus());
        assertEquals("Missing business details", revision.getRejectionReason());
        verify(activityLogService).record(any(), any(), any(), any());
    }

    @Test
    void duplicateOrConflictingDecisionReturnsConflictWithoutLogging() {
        VendorProfile profile = profile(4L, ApprovalStatus.REJECTED);
        when(vendorProfileRepository.findLockedById(4L)).thenReturn(Optional.of(profile));
        User reviewer = profile(10L, ApprovalStatus.APPROVED).getUser();
        reviewer.setRole(Role.ADMIN);
        when(userRepository.findByEmail("admin@example.edu")).thenReturn(Optional.of(reviewer));
        when(authentication.getName()).thenReturn("admin@example.edu");

        assertThrows(ConflictException.class,
                () -> service.updateApprovalStatus(4L, ApprovalStatus.APPROVED, null, authentication));

        assertEquals(ApprovalStatus.REJECTED, profile.getApprovalStatus());
        verify(vendorProfileRepository, never()).save(any());
        verify(activityLogService, never()).record(any(), any(), any(), any());
    }

    @Test
    void duplicateApprovalReturnsConflictWithoutChangingFinalDecision() {
        VendorProfile profile = profile(4L, ApprovalStatus.APPROVED);
        when(vendorProfileRepository.findLockedById(4L)).thenReturn(Optional.of(profile));
        User reviewer = profile(10L, ApprovalStatus.APPROVED).getUser();
        reviewer.setRole(Role.ADMIN);
        when(userRepository.findByEmail("admin@example.edu")).thenReturn(Optional.of(reviewer));
        when(authentication.getName()).thenReturn("admin@example.edu");

        assertThrows(ConflictException.class,
                () -> service.updateApprovalStatus(4L, ApprovalStatus.APPROVED, null, authentication));

        assertEquals(ApprovalStatus.APPROVED, profile.getApprovalStatus());
        verify(vendorProfileRepository, never()).save(any());
        verify(activityLogService, never()).record(any(), any(), any(), any());
    }

    @Test
    void rejectionReasonMustBeNonblankAndAtMostFiveHundredCharacters() {
        assertThrows(IllegalArgumentException.class,
                () -> service.updateApprovalStatus(4L, ApprovalStatus.REJECTED, "   ", authentication));
        assertThrows(IllegalArgumentException.class,
                () -> service.updateApprovalStatus(4L, ApprovalStatus.REJECTED, "x".repeat(501), authentication));
        verify(vendorProfileRepository, never()).findLockedById(any());
        verify(activityLogService, never()).record(any(), any(), any(), any());
    }

    @Test
    void resubmissionCreatesNewRevisionAndKeepsPreviousDecision() {
        VendorProfile profile = profile(4L, ApprovalStatus.REJECTED);
        VendorApplicationRevision rejected = revision(4L, profile, ApprovalStatus.REJECTED);
        rejected.setRejectionReason("Missing details");
        rejected.setReviewedAt(java.time.LocalDateTime.of(2026, 12, 13, 15, 20));
        rejected.setReviewerUserId(3L);
        rejected.setReviewerNameSnapshot("Review Admin");
        rejected.setReviewerEmailSnapshot("admin@example.edu");
        User vendorUser = profile.getUser();
        when(authentication.getName()).thenReturn(vendorUser.getEmail());
        when(userRepository.findByEmail(vendorUser.getEmail())).thenReturn(Optional.of(vendorUser));
        when(vendorProfileRepository.findByUserId(vendorUser.getId())).thenReturn(Optional.of(profile));
        when(vendorProfileRepository.findLockedById(4L)).thenReturn(Optional.of(profile));
        when(revisionRepository.findLockedCurrentByVendorProfileId(4L)).thenReturn(Optional.of(rejected));
        when(revisionRepository.findFirstByVendorProfileIdOrderByRevisionNumberDesc(4L))
                .thenReturn(Optional.of(rejected));
        when(revisionRepository.save(any(VendorApplicationRevision.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(revisionRepository.findAllByVendorProfileIdOrderByRevisionNumberDesc(4L))
                .thenReturn(java.util.List.of(rejected));

        com.collegecart.dto.VendorResubmissionRequest request = new com.collegecart.dto.VendorResubmissionRequest();
        request.setContactName("Updated Contact");
        request.setContactEmail("new-contact@example.edu");
        request.setPhone("555-0100");
        request.setShopName("Updated Shop");
        request.setShopDescription("Updated description");
        request.setShopAddress("Updated address");
        request.setGovernmentIdType("PASSPORT");
        MockMultipartFile id = new MockMultipartFile("governmentId", "id.png", "image/png", new byte[] {(byte) 137, 80, 78, 71, 13, 10, 26, 10});
        MockMultipartFile proof = new MockMultipartFile("businessProof", "proof.pdf", "application/pdf", "%PDF-1.7".getBytes(java.nio.charset.StandardCharsets.US_ASCII));
        MockMultipartFile photo = new MockMultipartFile("shopPhoto", "shop.png", "image/png", new byte[] {(byte) 137, 80, 78, 71, 13, 10, 26, 10});

        service.resubmit(request, id, proof, photo, authentication);

        assertFalse(rejected.isCurrent());
        assertEquals(ApprovalStatus.REJECTED, rejected.getStatus());
        assertEquals("Missing details", rejected.getRejectionReason());
        assertEquals(java.time.LocalDateTime.of(2026, 12, 13, 15, 20), rejected.getReviewedAt());
        assertEquals(3L, rejected.getReviewerUserId());
        assertEquals("Review Admin", rejected.getReviewerNameSnapshot());
        assertEquals("admin@example.edu", rejected.getReviewerEmailSnapshot());
        assertEquals(ApprovalStatus.PENDING, profile.getApprovalStatus());
        verify(userRepository, never()).save(any());
        ArgumentCaptor<VendorApplicationRevision> savedRevisions =
                ArgumentCaptor.forClass(VendorApplicationRevision.class);
        InOrder revisionSaveOrder = inOrder(revisionRepository);
        revisionSaveOrder.verify(revisionRepository).saveAndFlush(rejected);
        revisionSaveOrder.verify(revisionRepository).save(savedRevisions.capture());
        VendorApplicationRevision next = savedRevisions.getValue();
        assertEquals(4L, next.getVendorProfileId());
        assertEquals(2, next.getRevisionNumber());
        assertTrue(next.isCurrent());
        assertEquals(ApprovalStatus.PENDING, next.getStatus());
        assertEquals("Updated Contact", next.getContactName());
        assertEquals("new-contact@example.edu", next.getContactEmail());
        assertEquals("555-0100", next.getPhoneSnapshot());
        assertEquals("Updated Shop", next.getShopNameSnapshot());
        assertEquals("Updated description", next.getShopDescriptionSnapshot());
        assertEquals("Updated address", next.getShopAddressSnapshot());
        assertEquals("PASSPORT", next.getGovernmentIdType());
        assertNotNull(next.getSubmittedAt());
        assertFalse(next.isLegacyImport());
        verify(vendorProfileRepository).save(profile);
        verify(activityLogService).record(any(), any(), any(), any());
        verify(documentRepository, times(3)).save(any());
    }

    private VendorProfile profile(Long id, ApprovalStatus status) {
        User user = new User();
        user.setId(8L);
        user.setFullName("Vendor Owner");
        user.setEmail("vendor@example.edu");
        user.setRole(Role.VENDOR);
        VendorProfile profile = new VendorProfile();
        profile.setId(id);
        profile.setUser(user);
        profile.setShopName("Campus Shop");
        profile.setApprovalStatus(status);
        return profile;
    }

    private VendorApplicationRevision revision(Long profileId, VendorProfile profile, ApprovalStatus status) {
        VendorApplicationRevision revision = new VendorApplicationRevision();
        revision.setVendorProfileId(profileId);
        revision.setRevisionNumber(1);
        revision.setCurrent(true);
        revision.setStatus(status);
        revision.setContactName(profile.getUser().getFullName());
        revision.setContactEmail(profile.getUser().getEmail());
        revision.setShopNameSnapshot(profile.getShopName());
        return revision;
    }
}
