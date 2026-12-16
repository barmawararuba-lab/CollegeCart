package com.collegecart.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "vendor_application_documents", uniqueConstraints = @UniqueConstraint(
        name = "uq_vendor_application_document_type", columnNames = {"revision_id", "document_type"}))
public class VendorApplicationDocument {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "revision_id", nullable = false) private Long revisionId;
    @Column(name = "document_type", nullable = false, length = 24) private String documentType;
    @Column(name = "content_type", nullable = false, length = 100) private String contentType;
    @Column(name = "file_data", nullable = false, columnDefinition = "bytea") private byte[] fileData;
    @Column(name = "created_at", nullable = false) private java.time.LocalDateTime createdAt;
    @PrePersist void created() { if (createdAt == null) createdAt = java.time.LocalDateTime.now(java.time.ZoneOffset.UTC); }
    public Long getId() { return id; }
    public Long getRevisionId() { return revisionId; }
    public void setRevisionId(Long value) { revisionId = value; }
    public String getDocumentType() { return documentType; }
    public void setDocumentType(String value) { documentType = value; }
    public String getContentType() { return contentType; }
    public void setContentType(String value) { contentType = value; }
    public byte[] getFileData() { return fileData; }
    public void setFileData(byte[] value) { fileData = value; }
    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
}
