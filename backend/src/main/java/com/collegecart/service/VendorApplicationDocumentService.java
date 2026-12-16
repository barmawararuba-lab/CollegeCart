package com.collegecart.service;

import com.collegecart.entity.VendorApplicationDocument;
import com.collegecart.entity.VendorApplicationRevision;
import com.collegecart.entity.VendorProfile;
import com.collegecart.enums.Role;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.UserRepository;
import com.collegecart.repository.VendorApplicationDocumentRepository;
import com.collegecart.repository.VendorApplicationRevisionRepository;
import com.collegecart.repository.VendorProfileRepository;
import java.io.IOException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class VendorApplicationDocumentService {
    private static final long MAX_BYTES = 5L * 1024 * 1024;
    private final VendorApplicationDocumentRepository documents;
    private final VendorApplicationRevisionRepository revisions;
    private final VendorProfileRepository profiles;
    private final UserRepository users;

    public VendorApplicationDocumentService(VendorApplicationDocumentRepository documents,
            VendorApplicationRevisionRepository revisions, VendorProfileRepository profiles, UserRepository users) {
        this.documents = documents; this.revisions = revisions; this.profiles = profiles; this.users = users;
    }

    public static void validateRequiredFiles(MultipartFile id, MultipartFile proof, MultipartFile photo) {
        validate(id, true, "Government photo ID image");
        validate(proof, false, "Business proof");
        validate(photo, true, "Shop photo");
    }

    public static VendorApplicationDocument document(Long revisionId, String kind, MultipartFile upload) {
        try {
            validate(upload, "SHOP_PHOTO".equals(kind), kind);
            VendorApplicationDocument document = new VendorApplicationDocument();
            document.setRevisionId(revisionId);
            document.setDocumentType(kind);
            document.setContentType(detectedType(upload));
            document.setFileData(upload.getBytes());
            return document;
        } catch (IOException exception) { throw new IllegalArgumentException("Uploaded document could not be read"); }
    }

    @Transactional(readOnly = true)
    public VendorApplicationDocument get(Long documentId, Authentication authentication) {
        VendorApplicationDocument document = documents.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Application document not found"));
        VendorApplicationRevision revision = revisions.findById(document.getRevisionId())
                .orElseThrow(() -> new ResourceNotFoundException("Application revision not found"));
        var user = users.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        boolean admin = user.getRole() == Role.ADMIN && user.isActive();
        VendorProfile profile = profiles.findById(revision.getVendorProfileId())
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found"));
        if (!user.isActive() || (!admin && (user.getRole() != Role.VENDOR || !profile.getUser().getId().equals(user.getId())))) {
            throw new org.springframework.security.access.AccessDeniedException("Forbidden");
        }
        return document;
    }

    private static void validate(MultipartFile file, boolean imageOnly, String label) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException(label + " is required");
        if (file.getSize() > MAX_BYTES) throw new IllegalArgumentException(label + " must be 5 MB or smaller");
        String type = detectedType(file);
        if (type == null || (imageOnly && !type.startsWith("image/"))) {
            throw new IllegalArgumentException(label + " must be a valid PDF or image file");
        }
    }

    private static String detectedType(MultipartFile file) {
        try {
            byte[] b = file.getBytes();
            if (b.length >= 5 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F' && b[4] == '-') return "application/pdf";
            if (b.length >= 3 && (b[0] & 255) == 255 && (b[1] & 255) == 216 && (b[2] & 255) == 255) return "image/jpeg";
            if (b.length >= 8 && (b[0] & 255) == 137 && b[1] == 80 && b[2] == 78 && b[3] == 71) return "image/png";
            if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return "image/webp";
            if (b.length >= 6 && new String(b, 0, 6, java.nio.charset.StandardCharsets.US_ASCII).matches("GIF8[79]a")) return "image/gif";
            return null;
        } catch (IOException exception) { return null; }
    }
}
