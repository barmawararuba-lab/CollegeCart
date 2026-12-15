package com.collegecart.service;

import com.collegecart.dto.StudentRegistrationRequest;
import com.collegecart.dto.VendorRegistrationRequest;
import com.collegecart.entity.User;
import com.collegecart.entity.VendorProfile;
import com.collegecart.enums.Role;
import com.collegecart.enums.ApprovalStatus;
import com.collegecart.repository.UserRepository;
import com.collegecart.repository.VendorProfileRepository;
import com.collegecart.repository.VendorApplicationRevisionRepository;
import com.collegecart.entity.VendorApplicationRevision;
import com.collegecart.exception.InvalidCredentialsException;
import com.collegecart.exception.DuplicateResourceException;

import com.collegecart.dto.LoginRequest;
import com.collegecart.dto.AuthResponse;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.springframework.beans.factory.annotation.Autowired;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final VendorProfileRepository vendorProfileRepository;
    private final VendorApplicationRevisionRepository revisionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final ActivityLogService activityLogService;

    @Autowired
    public AuthService(
        UserRepository userRepository,
        VendorProfileRepository vendorProfileRepository,
        VendorApplicationRevisionRepository revisionRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        ActivityLogService activityLogService) {

    this.userRepository = userRepository;
    this.vendorProfileRepository = vendorProfileRepository;
    this.revisionRepository = revisionRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
    this.activityLogService = activityLogService;
    }

    /** Compatibility constructor retained for tests that exercise authentication only. */
    public AuthService(
            UserRepository userRepository,
            VendorProfileRepository vendorProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            ActivityLogService activityLogService) {
        this(userRepository, vendorProfileRepository, null, passwordEncoder, jwtService, activityLogService);
    }

    @Transactional
    public void registerStudent(StudentRegistrationRequest request) {

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
    throw new DuplicateResourceException("Email is already registered");
}

        User user = new User();

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole(Role.STUDENT);
        user.setActive(true);

        userRepository.save(user);
    }

    @Transactional
    public void registerVendor(VendorRegistrationRequest request) {

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
    throw new DuplicateResourceException("Email is already registered");
}

        User user = new User();

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole(Role.VENDOR);
        user.setActive(true);

        User savedUser = userRepository.save(user);

        VendorProfile vendorProfile = new VendorProfile();

        vendorProfile.setUser(savedUser);
        vendorProfile.setShopName(request.getShopName().trim());
        vendorProfile.setShopDescription(
                request.getShopDescription());
        vendorProfile.setShopAddress(request.getShopAddress());
        vendorProfile.setApprovalStatus(ApprovalStatus.PENDING);

        VendorProfile savedProfile = vendorProfileRepository.save(vendorProfile);
        VendorApplicationRevision revision = new VendorApplicationRevision();
        revision.setVendorProfileId(savedProfile.getId());
        revision.setRevisionNumber(1);
        revision.setCurrent(true);
        revision.setStatus(ApprovalStatus.PENDING);
        revision.setContactName(savedUser.getFullName());
        revision.setContactEmail(savedUser.getEmail());
        revision.setPhoneSnapshot(savedUser.getPhoneNumber());
        revision.setShopNameSnapshot(savedProfile.getShopName());
        revision.setShopDescriptionSnapshot(savedProfile.getShopDescription());
        revision.setShopAddressSnapshot(savedProfile.getShopAddress());
        revision.setSubmittedAt(LocalDateTime.now(ZoneOffset.UTC));
        revision.setLegacyImport(false);
        revisionRepository.save(revision);
        activityLogService.record(
                "VENDOR_REGISTERED",
                savedUser.getFullName() + " registered vendor shop " + vendorProfile.getShopName() + ".",
                savedUser,
                savedUser);
    }
public AuthResponse login(LoginRequest request) {

    String email = request.getEmail()
            .trim()
            .toLowerCase(Locale.ROOT);

    User user = userRepository.findByEmail(email)
        .orElseThrow(() -> new InvalidCredentialsException(
                "Invalid email or password"));

    if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
    throw new InvalidCredentialsException("Invalid email or password");
}

    if (!user.isActive()) {
        throw new IllegalArgumentException(
                "Your account is inactive");
    }

    String token = jwtService.generateToken(user.getEmail());
    ApprovalStatus approvalStatus = user.getRole() == Role.VENDOR
            ? vendorProfileRepository.findByUserId(user.getId())
                    .map(VendorProfile::getApprovalStatus).orElse(ApprovalStatus.PENDING)
            : null;

    return new AuthResponse(
            token,
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            approvalStatus
    );
}
}
