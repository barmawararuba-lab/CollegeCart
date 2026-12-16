package com.collegecart.controller;

import com.collegecart.service.VendorApplicationDocumentService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vendor/application/documents")
@PreAuthorize("hasRole('VENDOR')")
public class VendorApplicationDocumentController {
    private final VendorApplicationDocumentService documents;
    public VendorApplicationDocumentController(VendorApplicationDocumentService documents) { this.documents = documents; }
    @GetMapping("/{documentId}")
    public ResponseEntity<byte[]> get(@PathVariable Long documentId, Authentication authentication) {
        var document = documents.get(documentId, authentication);
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_TYPE, document.getContentType())
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"application-document\"")
                .header("X-Content-Type-Options", "nosniff").body(document.getFileData());
    }
}
