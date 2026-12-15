
package com.collegecart.dto;

import com.collegecart.entity.VendorProfile;
import com.collegecart.entity.VendorApplicationRevision;
import com.collegecart.enums.ApprovalStatus;
import java.time.LocalDateTime;

public class PendingVendorResponse {

    private Long vendorProfileId;
    private Long userId;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String shopName;
    private String shopDescription;
    private String shopAddress;
    private ApprovalStatus approvalStatus;
    private Integer currentRevisionNumber;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private String reviewerName;
    private String reviewerEmail;
    private String rejectionReason;
    private boolean legacyImport;

    public PendingVendorResponse(VendorProfile vendor) {
        this(vendor, null);
    }

    public PendingVendorResponse(VendorProfile vendor, VendorApplicationRevision revision) {
        this.vendorProfileId = vendor.getId();
        this.userId = vendor.getUser().getId();
        this.fullName = vendor.getUser().getFullName();
        this.email = vendor.getUser().getEmail();
        this.phoneNumber = vendor.getUser().getPhoneNumber();
        this.shopName = vendor.getShopName();
        this.shopDescription = vendor.getShopDescription();
        this.shopAddress = vendor.getShopAddress();
        this.approvalStatus = vendor.getApprovalStatus();
        if (revision != null) {
            this.fullName = revision.getContactName();
            this.email = revision.getContactEmail();
            this.phoneNumber = revision.getPhoneSnapshot();
            this.shopName = revision.getShopNameSnapshot();
            this.shopDescription = revision.getShopDescriptionSnapshot();
            this.shopAddress = revision.getShopAddressSnapshot();
            this.approvalStatus = revision.getStatus();
            this.currentRevisionNumber = revision.getRevisionNumber();
            this.submittedAt = revision.getSubmittedAt();
            this.reviewedAt = revision.getReviewedAt();
            this.reviewerName = revision.getReviewerNameSnapshot();
            this.reviewerEmail = revision.getReviewerEmailSnapshot();
            this.rejectionReason = revision.getRejectionReason();
            this.legacyImport = revision.isLegacyImport();
        }
    }

    public Long getVendorProfileId() {
        return vendorProfileId;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getShopName() {
        return shopName;
    }

    public String getShopDescription() {
        return shopDescription;
    }

    public String getShopAddress() {
        return shopAddress;
    }

    public ApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public Integer getCurrentRevisionNumber() { return currentRevisionNumber; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public String getReviewerName() { return reviewerName; }
    public String getReviewerEmail() { return reviewerEmail; }
    public String getRejectionReason() { return rejectionReason; }
    public boolean isLegacyImport() { return legacyImport; }
}
