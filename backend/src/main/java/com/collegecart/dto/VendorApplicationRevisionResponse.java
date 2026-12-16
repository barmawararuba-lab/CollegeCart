package com.collegecart.dto;

import com.collegecart.entity.VendorApplicationRevision;
import com.collegecart.enums.ApprovalStatus;
import java.time.LocalDateTime;
import java.util.List;

public class VendorApplicationRevisionResponse {
    private Long id;
    private Long vendorProfileId;
    private Integer revisionNumber;
    private boolean current;
    private ApprovalStatus status;
    private String contactName;
    private String contactEmail;
    private String phone;
    private String shopName;
    private String shopDescription;
    private String shopAddress;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private Long reviewerUserId;
    private String reviewerName;
    private String reviewerEmail;
    private String rejectionReason;
    private boolean legacyImport;
    private String governmentIdType;
    private String gstNumber;
    private List<VendorApplicationDocumentResponse> documents = List.of();

    public VendorApplicationRevisionResponse(VendorApplicationRevision revision) {
        id = revision.getId();
        vendorProfileId = revision.getVendorProfileId();
        revisionNumber = revision.getRevisionNumber();
        current = revision.isCurrent();
        status = revision.getStatus();
        contactName = revision.getContactName();
        contactEmail = revision.getContactEmail();
        phone = revision.getPhoneSnapshot();
        shopName = revision.getShopNameSnapshot();
        shopDescription = revision.getShopDescriptionSnapshot();
        shopAddress = revision.getShopAddressSnapshot();
        submittedAt = revision.getSubmittedAt();
        reviewedAt = revision.getReviewedAt();
        reviewerUserId = revision.getReviewerUserId();
        reviewerName = revision.getReviewerNameSnapshot();
        reviewerEmail = revision.getReviewerEmailSnapshot();
        rejectionReason = revision.getRejectionReason();
        legacyImport = revision.isLegacyImport();
        governmentIdType = revision.getGovernmentIdType();
        gstNumber = revision.getGstNumberSnapshot();
    }

    public VendorApplicationRevisionResponse(VendorApplicationRevision revision, List<VendorApplicationDocumentResponse> documents) {
        this(revision);
        this.documents = List.copyOf(documents);
    }

    public Long getId() { return id; }
    public Long getVendorProfileId() { return vendorProfileId; }
    public Integer getRevisionNumber() { return revisionNumber; }
    public boolean isCurrent() { return current; }
    public ApprovalStatus getStatus() { return status; }
    public String getContactName() { return contactName; }
    public String getContactEmail() { return contactEmail; }
    public String getPhone() { return phone; }
    public String getShopName() { return shopName; }
    public String getShopDescription() { return shopDescription; }
    public String getShopAddress() { return shopAddress; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public Long getReviewerUserId() { return reviewerUserId; }
    public String getReviewerName() { return reviewerName; }
    public String getReviewerEmail() { return reviewerEmail; }
    public String getRejectionReason() { return rejectionReason; }
    public boolean isLegacyImport() { return legacyImport; }
    public String getGovernmentIdType() { return governmentIdType; }
    public String getGstNumber() { return gstNumber; }
    public List<VendorApplicationDocumentResponse> getDocuments() { return documents; }
}
