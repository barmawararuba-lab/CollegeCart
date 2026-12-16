package com.collegecart.entity;

import com.collegecart.enums.ApprovalStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "vendor_application_revisions")
public class VendorApplicationRevision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "vendor_profile_id", nullable = false)
    private Long vendorProfileId;

    @Column(name = "revision_number", nullable = false)
    private Integer revisionNumber;

    @Column(name = "is_current", nullable = false)
    private boolean current;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private ApprovalStatus status;

    @Column(name = "contact_name", nullable = false, length = 100)
    private String contactName;

    @Column(name = "contact_email", nullable = false, length = 150)
    private String contactEmail;

    @Column(name = "phone_snapshot", length = 15)
    private String phoneSnapshot;

    @Column(name = "shop_name_snapshot", nullable = false, length = 100)
    private String shopNameSnapshot;

    @Column(name = "shop_description_snapshot", length = 500)
    private String shopDescriptionSnapshot;

    @Column(name = "shop_address_snapshot", length = 200)
    private String shopAddressSnapshot;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "reviewer_user_id")
    private Long reviewerUserId;

    @Column(name = "reviewer_name_snapshot", length = 100)
    private String reviewerNameSnapshot;

    @Column(name = "reviewer_email_snapshot", length = 150)
    private String reviewerEmailSnapshot;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "legacy_import", nullable = false)
    private boolean legacyImport;

    @Column(name = "government_id_type", length = 50)
    private String governmentIdType;

    @Column(name = "gst_number_snapshot", length = 15)
    private String gstNumberSnapshot;

    public Long getId() { return id; }
    public Long getVendorProfileId() { return vendorProfileId; }
    public void setVendorProfileId(Long vendorProfileId) { this.vendorProfileId = vendorProfileId; }
    public Integer getRevisionNumber() { return revisionNumber; }
    public void setRevisionNumber(Integer revisionNumber) { this.revisionNumber = revisionNumber; }
    public boolean isCurrent() { return current; }
    public void setCurrent(boolean current) { this.current = current; }
    public ApprovalStatus getStatus() { return status; }
    public void setStatus(ApprovalStatus status) { this.status = status; }
    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getPhoneSnapshot() { return phoneSnapshot; }
    public void setPhoneSnapshot(String phoneSnapshot) { this.phoneSnapshot = phoneSnapshot; }
    public String getShopNameSnapshot() { return shopNameSnapshot; }
    public void setShopNameSnapshot(String shopNameSnapshot) { this.shopNameSnapshot = shopNameSnapshot; }
    public String getShopDescriptionSnapshot() { return shopDescriptionSnapshot; }
    public void setShopDescriptionSnapshot(String shopDescriptionSnapshot) { this.shopDescriptionSnapshot = shopDescriptionSnapshot; }
    public String getShopAddressSnapshot() { return shopAddressSnapshot; }
    public void setShopAddressSnapshot(String shopAddressSnapshot) { this.shopAddressSnapshot = shopAddressSnapshot; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public Long getReviewerUserId() { return reviewerUserId; }
    public void setReviewerUserId(Long reviewerUserId) { this.reviewerUserId = reviewerUserId; }
    public String getReviewerNameSnapshot() { return reviewerNameSnapshot; }
    public void setReviewerNameSnapshot(String reviewerNameSnapshot) { this.reviewerNameSnapshot = reviewerNameSnapshot; }
    public String getReviewerEmailSnapshot() { return reviewerEmailSnapshot; }
    public void setReviewerEmailSnapshot(String reviewerEmailSnapshot) { this.reviewerEmailSnapshot = reviewerEmailSnapshot; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public boolean isLegacyImport() { return legacyImport; }
    public void setLegacyImport(boolean legacyImport) { this.legacyImport = legacyImport; }
    public String getGovernmentIdType() { return governmentIdType; }
    public void setGovernmentIdType(String value) { governmentIdType = value; }
    public String getGstNumberSnapshot() { return gstNumberSnapshot; }
    public void setGstNumberSnapshot(String value) { gstNumberSnapshot = value; }
}
