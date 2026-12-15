package com.collegecart.dto;

import com.collegecart.enums.ApprovalStatus;
import java.util.List;

public class VendorApplicationStatusResponse {
    private final Long vendorProfileId;
    private final ApprovalStatus approvalStatus;
    private final List<VendorApplicationRevisionResponse> revisions;

    public VendorApplicationStatusResponse(
            Long vendorProfileId,
            ApprovalStatus approvalStatus,
            List<VendorApplicationRevisionResponse> revisions) {
        this.vendorProfileId = vendorProfileId;
        this.approvalStatus = approvalStatus;
        this.revisions = List.copyOf(revisions);
    }

    public Long getVendorProfileId() { return vendorProfileId; }
    public ApprovalStatus getApprovalStatus() { return approvalStatus; }
    public List<VendorApplicationRevisionResponse> getRevisions() { return revisions; }
}
