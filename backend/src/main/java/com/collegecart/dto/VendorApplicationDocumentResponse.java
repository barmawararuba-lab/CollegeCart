package com.collegecart.dto;

import com.collegecart.entity.VendorApplicationDocument;
import com.collegecart.repository.VendorApplicationDocumentMetadata;

public record VendorApplicationDocumentResponse(Long id, String documentType, String contentType) {
    public VendorApplicationDocumentResponse(VendorApplicationDocument document) {
        this(document.getId(), document.getDocumentType(), document.getContentType());
    }
    public VendorApplicationDocumentResponse(VendorApplicationDocumentMetadata document) {
        this(document.getId(), document.getDocumentType(), document.getContentType());
    }
}
