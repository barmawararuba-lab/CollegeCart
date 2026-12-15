package com.collegecart.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class StudentListingImageStorageService {
    private static final long LISTING_MAX_BYTES = 5L * 1024 * 1024;
    private static final long VENDOR_PRODUCT_MAX_BYTES = 2L * 1024 * 1024;
    private final Path storageDirectory;

    public StudentListingImageStorageService(
            @Value("${collegecart.upload-dir:uploads/student-listings}") String directory) {
        this.storageDirectory = Paths.get(directory).toAbsolutePath().normalize();
    }

    public String store(MultipartFile file) {
        return store(file, LISTING_MAX_BYTES, "Choose a listing image no larger than 5 MB", "Choose a listing image to upload");
    }

    public String storeVendorProductImage(MultipartFile file) {
        return store(file, VENDOR_PRODUCT_MAX_BYTES, "Choose a product image no larger than 2 MB", "Choose a product image to upload");
    }

    private String store(MultipartFile file, long maxBytes, String sizeError, String missingError) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(missingError);
        }
        if (file.getSize() > maxBytes) {
            throw new IllegalArgumentException(sizeError);
        }
        try {
            byte[] bytes = file.getBytes();
            String extension = imageExtension(bytes);
            if (extension == null) {
                throw new IllegalArgumentException("Only JPEG, PNG and WebP images are supported");
            }
            Files.createDirectories(storageDirectory);
            String filename = UUID.randomUUID() + "." + extension;
            Path target = storageDirectory.resolve(filename).normalize();
            if (!target.startsWith(storageDirectory)) {
                throw new IllegalArgumentException("Invalid image path");
            }
            Files.write(target, bytes);
            return filename;
        } catch (IOException exception) {
            throw new IllegalStateException("Could not store listing image", exception);
        }
    }

    private String imageExtension(byte[] bytes) {
        if (bytes.length >= 3 && (bytes[0] & 0xff) == 0xff
                && (bytes[1] & 0xff) == 0xd8 && (bytes[2] & 0xff) == 0xff) return "jpg";
        if (bytes.length >= 8 && (bytes[0] & 0xff) == 0x89 && bytes[1] == 'P'
                && bytes[2] == 'N' && bytes[3] == 'G') return "png";
        if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I'
                && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') return "webp";
        return null;
    }
}
