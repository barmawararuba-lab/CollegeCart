package com.collegecart.service;

import com.collegecart.dto.CheckoutOrderResponse;
import com.collegecart.dto.CheckoutQuoteLine;
import com.collegecart.dto.CheckoutQuoteResponse;
import com.collegecart.dto.CheckoutRequest;
import com.collegecart.dto.VendorOrderResponse;
import com.collegecart.dto.VendorOrderStatusUpdateRequest;
import com.collegecart.dto.VendorPickupOtpVerificationResponse;
import com.collegecart.entity.Cart;
import com.collegecart.entity.CartItem;
import com.collegecart.entity.CheckoutOrder;
import com.collegecart.entity.OrderItem;
import com.collegecart.entity.OrderStatusHistory;
import com.collegecart.entity.Product;
import com.collegecart.entity.User;
import com.collegecart.entity.VendorOrder;
import com.collegecart.entity.VendorProfile;
import com.collegecart.enums.ApprovalStatus;
import com.collegecart.enums.OrderStatus;
import com.collegecart.enums.PaymentMethod;
import com.collegecart.enums.Role;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.CartItemRepository;
import com.collegecart.repository.CartRepository;
import com.collegecart.repository.CheckoutOrderRepository;
import com.collegecart.repository.OrderItemRepository;
import com.collegecart.repository.ProductRepository;
import com.collegecart.repository.UserRepository;
import com.collegecart.repository.VendorOrderRepository;
import com.collegecart.repository.VendorProfileRepository;
import com.collegecart.security.VendorApprovalChecker;
import com.collegecart.util.OfficialPickupLocation;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {

    private static final int ORDER_NUMBER_ATTEMPTS = 10;

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;
    private final CheckoutOrderRepository checkoutOrderRepository;
    private final VendorOrderRepository vendorOrderRepository;
    private final VendorProfileRepository vendorProfileRepository;
    private final VendorApprovalChecker vendorApprovalChecker;
    private final ActivityLogService activityLogService;
    private final VendorOrderPickupOtpService vendorOrderPickupOtpService;

    public OrderService(
            UserRepository userRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            OrderItemRepository orderItemRepository,
            CheckoutOrderRepository checkoutOrderRepository,
            VendorOrderRepository vendorOrderRepository,
            VendorProfileRepository vendorProfileRepository,
            VendorApprovalChecker vendorApprovalChecker,
            ActivityLogService activityLogService,
            VendorOrderPickupOtpService vendorOrderPickupOtpService) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.orderItemRepository = orderItemRepository;
        this.checkoutOrderRepository = checkoutOrderRepository;
        this.vendorOrderRepository = vendorOrderRepository;
        this.vendorProfileRepository = vendorProfileRepository;
        this.vendorApprovalChecker = vendorApprovalChecker;
        this.activityLogService = activityLogService;
        this.vendorOrderPickupOtpService = vendorOrderPickupOtpService;
    }

    @Transactional
    public CheckoutOrderResponse placeOrder(
            CheckoutRequest request,
            String idempotencyKey,
            Authentication authentication) {
        User student = resolveActiveStudent(authentication);
        validateCheckoutRequest(request, idempotencyKey);

        var priorOrder = checkoutOrderRepository.findByStudentIdAndIdempotencyKey(
                student.getId(), idempotencyKey);
        if (priorOrder.isPresent()) return new CheckoutOrderResponse(priorOrder.get());

        Cart cart = cartRepository.findByUserIdForUpdate(student.getId())
                .orElseThrow(() -> new IllegalArgumentException("The cart is empty"));
        priorOrder = checkoutOrderRepository.findByStudentIdAndIdempotencyKey(
                student.getId(), idempotencyKey);
        if (priorOrder.isPresent()) return new CheckoutOrderResponse(priorOrder.get());

        List<CartItem> cartItems = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());
        if (cartItems.isEmpty()) throw new IllegalArgumentException("The cart is empty");

        LinkedHashSet<Long> requestedProductIds = new LinkedHashSet<>();
        for (CartItem cartItem : cartItems) {
            if (cartItem.getProduct() == null || cartItem.getProduct().getId() == null) {
                throw new ResourceNotFoundException("A product in the cart no longer exists");
            }
            requestedProductIds.add(cartItem.getProduct().getId());
        }

        List<Product> lockedProducts = productRepository.findAllByIdInSortedForUpdate(requestedProductIds);
        CheckoutCalculation calculation = calculateCheckout(cartItems, lockedProducts, true);
        if (!calculation.quoteToken.equals(request.getQuoteToken())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cart prices or stock changed. Review the updated checkout quote before placing the order.");
        }

        CheckoutOrder checkoutOrder = new CheckoutOrder();
        checkoutOrder.setStudent(student);
        checkoutOrder.setOrderNumber(generateUniqueOrderNumber());
        checkoutOrder.setIdempotencyKey(idempotencyKey);
        checkoutOrder.setPaymentMethod(PaymentMethod.CASH);
        checkoutOrder.setPickupNote(OfficialPickupLocation.ADDRESS);
        checkoutOrder.setVendorOrders(new ArrayList<>());
        int vendorOrderSequence = 1;
        for (VendorGroup group : calculation.groupsByVendorId.values()) {
            String vendorOrderNumber = checkoutOrder.getOrderNumber() + "-"
                    + String.format(Locale.ROOT, "%02d", vendorOrderSequence++);
            VendorOrder vendorOrder = createVendorOrder(
                    checkoutOrder, group, calculation.productById, vendorOrderNumber);
            checkoutOrder.getVendorOrders().add(vendorOrder);
        }
        checkoutOrder.setTotal(calculation.total);

        CheckoutOrder savedOrder = checkoutOrderRepository.save(checkoutOrder);
        activityLogService.record(
                "ORDER_CREATED",
                "Order " + savedOrder.getOrderNumber() + " was placed by " + student.getFullName() + ".",
                student,
                student);

        for (Product product : lockedProducts) {
            product.setStock(product.getStock() - calculation.quantitiesByProductId.get(product.getId()));
        }
        productRepository.saveAll(lockedProducts);
        cartItemRepository.deleteAll(cartItems);

        return new CheckoutOrderResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public CheckoutQuoteResponse quoteCheckout(Authentication authentication) {
        User student = resolveActiveStudent(authentication);
        Cart cart = cartRepository.findByUserId(student.getId())
                .orElseThrow(() -> new IllegalArgumentException("The cart is empty"));
        List<CartItem> cartItems = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());
        if (cartItems.isEmpty()) throw new IllegalArgumentException("The cart is empty");
        LinkedHashSet<Long> productIds = new LinkedHashSet<>();
        for (CartItem item : cartItems) {
            if (item.getProduct() == null || item.getProduct().getId() == null) {
                throw new ResourceNotFoundException("A product in the cart no longer exists");
            }
            productIds.add(item.getProduct().getId());
        }
        return calculateCheckout(cartItems, productRepository.findAllById(productIds), false).toQuote();
    }

    @Transactional(readOnly = true)
    public CheckoutOrderResponse findCheckoutByIdempotencyKey(
            String idempotencyKey, Authentication authentication) {
        User student = resolveActiveStudent(authentication);
        validateIdempotencyKey(idempotencyKey);
        return checkoutOrderRepository.findByStudentIdAndIdempotencyKey(student.getId(), idempotencyKey)
                .map(CheckoutOrderResponse::new)
                .orElseThrow(() -> new ResourceNotFoundException("Checkout order not found"));
    }

    private void validateCheckoutRequest(CheckoutRequest request, String idempotencyKey) {
        if (request == null || request.getPaymentMethod() == null) {
            throw new IllegalArgumentException("A payment method is required");
        }
        if (request.getPaymentMethod() != PaymentMethod.CASH) {
            throw new IllegalArgumentException("Payment is due at campus pickup");
        }
        if (request.getQuoteToken() == null || request.getQuoteToken().isBlank()) {
            throw new IllegalArgumentException("A current checkout quote is required");
        }
        validateIdempotencyKey(idempotencyKey);
    }

    private void validateIdempotencyKey(String value) {
        if (value == null || !value.matches("[A-Za-z0-9._:-]{16,100}")) {
            throw new IllegalArgumentException("A valid checkout idempotency key is required");
        }
    }

    private CheckoutCalculation calculateCheckout(
            List<CartItem> cartItems, List<Product> products, boolean requireAvailable) {
        Map<Long, Product> productById = new LinkedHashMap<>();
        for (Product product : products) productById.put(product.getId(), product);

        Map<Long, Integer> quantitiesByProductId = new LinkedHashMap<>();
        for (CartItem item : cartItems) {
            Product product = productById.get(item.getProduct().getId());
            if (product == null) throw new ResourceNotFoundException("A product in the cart no longer exists");
            int quantity = requirePositiveQuantity(item.getQuantity());
            try {
                quantitiesByProductId.merge(product.getId(), quantity, Math::addExact);
            } catch (ArithmeticException exception) {
                throw new IllegalArgumentException("Requested product quantity is too large");
            }
        }

        List<CheckoutQuoteLine> lines = new ArrayList<>();
        Map<Long, String> availabilityByProduct = new LinkedHashMap<>();
        for (Map.Entry<Long, Integer> entry : quantitiesByProductId.entrySet()) {
            Product product = productById.get(entry.getKey());
            if (product.getPrice() == null || product.getPrice().signum() <= 0) {
                throw new IllegalArgumentException("Product has an invalid price");
            }
            availabilityByProduct.put(product.getId(), productAvailabilityMessage(product, entry.getValue()));
        }

        Map<Long, VendorGroup> groupsByVendorId = new LinkedHashMap<>();
        BigDecimal total = BigDecimal.ZERO;
        for (CartItem item : cartItems) {
            Product product = productById.get(item.getProduct().getId());
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            String unavailable = availabilityByProduct.get(product.getId());
            if (requireAvailable && unavailable != null) throw new IllegalArgumentException(unavailable);
            total = total.add(lineTotal);
            lines.add(new CheckoutQuoteLine(item.getId(), product.getId(), product.getName(),
                    product.getPrice(), item.getQuantity(), lineTotal, product.getStock(),
                    unavailable == null, unavailable));

            VendorProfile vendor = product.getVendorProfile();
            if (vendor != null && vendor.getId() != null) {
                VendorGroup group = groupsByVendorId.computeIfAbsent(
                        vendor.getId(), ignored -> new VendorGroup(vendor));
                group.cartItems.add(item);
            }
        }
        if (requireAvailable && groupsByVendorId.size() == 0) {
            throw new IllegalArgumentException("No available vendor can fulfill this cart");
        }
        return new CheckoutCalculation(lines, quantitiesByProductId, productById,
                groupsByVendorId, total, quoteToken(cartItems, productById, quantitiesByProductId));
    }

    private String productAvailabilityMessage(Product product, int quantity) {
        if (!product.isActive()) return "This product is no longer available.";
        if (product.getStock() == null) return "Current stock is unavailable.";
        if (quantity > product.getStock()) return "Only " + product.getStock() + " remain in stock.";
        VendorProfile vendor = product.getVendorProfile();
        if (vendor == null || vendor.getId() == null || vendor.getUser() == null) {
            return "This product's vendor is unavailable.";
        }
        User vendorUser = vendor.getUser();
        if (vendorUser.getRole() != Role.VENDOR || !vendorUser.isActive()) {
            return "This product's vendor is not active.";
        }
        if (vendor.getApprovalStatus() != ApprovalStatus.APPROVED) {
            return "This product's vendor is not approved.";
        }
        return null;
    }

    private String quoteToken(List<CartItem> cartItems, Map<Long, Product> products,
            Map<Long, Integer> quantities) {
        StringBuilder snapshot = new StringBuilder();
        for (CartItem item : cartItems) {
            Product product = products.get(item.getProduct().getId());
            VendorProfile vendor = product.getVendorProfile();
            snapshot.append(item.getId()).append(':').append(product.getId()).append(':')
                    .append(quantities.get(product.getId())).append(':')
                    .append(product.getPrice().toPlainString()).append(':')
                    .append(product.getStock()).append(':').append(product.isActive()).append(':')
                    .append(vendor == null ? "missing" : vendor.getApprovalStatus()).append('|');
        }
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(snapshot.toString().getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    @Transactional(readOnly = true)
    public List<CheckoutOrderResponse> findStudentOrders(Authentication authentication) {
        User student = resolveActiveStudent(authentication);
        return checkoutOrderRepository.findByStudentIdOrderByPlacedAtDesc(student.getId())
                .stream()
                .map(CheckoutOrderResponse::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public CheckoutOrderResponse findStudentOrder(
            Long checkoutOrderId,
            Authentication authentication) {
        User student = resolveActiveStudent(authentication);
        CheckoutOrder checkoutOrder = checkoutOrderRepository
                .findByIdAndStudentId(checkoutOrderId, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        return new CheckoutOrderResponse(checkoutOrder);
    }

    @Transactional
    public VendorOrderResponse findStudentVendorOrder(Long vendorOrderId, Authentication authentication) {
        User student = resolveActiveStudent(authentication);
        VendorOrder vendorOrder = vendorOrderRepository
                .findByIdAndCheckoutOrderStudentId(vendorOrderId, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        return new VendorOrderResponse(vendorOrder, vendorOrderPickupOtpService.readForStudent(vendorOrder));
    }

    @Transactional(readOnly = true)
    public List<VendorOrderResponse> findVendorOrders(Authentication authentication) {
        VendorProfile vendorProfile = resolveApprovedVendor(authentication);
        return vendorOrderRepository.findByVendorProfileIdOrderByCreatedAtDesc(vendorProfile.getId())
                .stream()
                .map(VendorOrderResponse::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public VendorOrderResponse findVendorOrder(
            Long vendorOrderId,
            Authentication authentication) {
        VendorProfile vendorProfile = resolveApprovedVendor(authentication);
        VendorOrder vendorOrder = vendorOrderRepository
                .findByIdAndVendorProfileId(vendorOrderId, vendorProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        return new VendorOrderResponse(vendorOrder);
    }

    @Transactional
    public VendorPickupOtpVerificationResponse verifyVendorPickupOtp(
            Long vendorOrderId, String otp, Authentication authentication) {
        VendorProfile vendorProfile = resolveApprovedVendor(authentication);
        VendorOrder vendorOrder = vendorOrderRepository
                .findByIdAndVendorProfileIdForUpdate(vendorOrderId, vendorProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (vendorOrder.getStatus() != OrderStatus.READY_FOR_PICKUP) {
            return verificationFailure("Order is not ready for pickup.", 0);
        }
        if (vendorOrder.getPickupOtpUsedAt() != null) {
            return verificationFailure("Pickup OTP has already been used.", 0);
        }
        if (vendorOrder.getPickupOtpAttempts() >= VendorOrderPickupOtpService.MAX_ATTEMPTS) {
            return verificationFailure("Pickup OTP attempt limit reached.", 0);
        }
        if (vendorOrderPickupOtpService.isExpired(vendorOrder)) {
            vendorOrderPickupOtpService.clear(vendorOrder);
            vendorOrder.setPickupOtpAttempts(VendorOrderPickupOtpService.MAX_ATTEMPTS);
            vendorOrderRepository.save(vendorOrder);
            return verificationFailure("Pickup OTP has expired.", 0);
        }
        if (!vendorOrderPickupOtpService.matches(vendorOrder, otp)) {
            int attempts = vendorOrder.getPickupOtpAttempts() + 1;
            vendorOrder.setPickupOtpAttempts(attempts);
            if (attempts >= VendorOrderPickupOtpService.MAX_ATTEMPTS) {
                vendorOrderPickupOtpService.clear(vendorOrder);
            }
            vendorOrderRepository.save(vendorOrder);
            int remaining = Math.max(0, VendorOrderPickupOtpService.MAX_ATTEMPTS - attempts);
            return verificationFailure("Pickup OTP is incorrect.", remaining);
        }

        OrderStatus previousStatus = vendorOrder.getStatus();
        vendorOrderPickupOtpService.clear(vendorOrder);
        vendorOrder.setPickupOtpUsedAt(LocalDateTime.now());
        vendorOrder.setStatus(OrderStatus.COMPLETED);
        appendStatusHistory(vendorOrder, previousStatus, OrderStatus.COMPLETED, "Pickup OTP verified");
        VendorOrder savedOrder = vendorOrderRepository.save(vendorOrder);
        activityLogService.record(
                "ORDER_STATUS_CHANGED",
                vendorProfile.getShopName() + " completed order " + savedOrder.getOrderNumber()
                        + " after pickup OTP verification.",
                vendorProfile.getUser(),
                savedOrder.getCheckoutOrder().getStudent());
        return new VendorPickupOtpVerificationResponse(true, "Pickup confirmed.", 0);
    }

    private VendorPickupOtpVerificationResponse verificationFailure(String message, int attemptsRemaining) {
        return new VendorPickupOtpVerificationResponse(false, message, attemptsRemaining);
    }

    @Transactional
    public VendorOrderResponse updateVendorOrderStatus(
            Long vendorOrderId,
            VendorOrderStatusUpdateRequest request,
            Authentication authentication) {
        VendorProfile vendorProfile = resolveApprovedVendor(authentication);
        if (request == null || request.getStatus() == null) {
            throw new IllegalArgumentException("A new order status is required");
        }

        VendorOrder vendorOrder = vendorOrderRepository
                .findByIdAndVendorProfileIdForUpdate(vendorOrderId, vendorProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        OrderStatus previousStatus = vendorOrder.getStatus();
        OrderStatus newStatus = request.getStatus();

        if (!isAllowedTransition(previousStatus, newStatus)) {
            throw new IllegalArgumentException(
                    "Order status cannot change from " + previousStatus + " to " + newStatus);
        }

        if (newStatus == OrderStatus.CANCELLED) {
            restoreStockForCancellation(vendorOrder);
        }

        if (newStatus == OrderStatus.READY_FOR_PICKUP) {
            vendorOrderPickupOtpService.issue(vendorOrder);
        }

        vendorOrder.setStatus(newStatus);
        appendStatusHistory(vendorOrder, previousStatus, newStatus, normalizeOptionalNote(request.getNote()));

        VendorOrder savedOrder = vendorOrderRepository.save(vendorOrder);
        String orderNumber = savedOrder.getCheckoutOrder().getOrderNumber();
        String vendorName = vendorProfile.getShopName();
        activityLogService.record(
                "ORDER_STATUS_CHANGED",
                vendorName + " changed order " + orderNumber + " from "
                        + previousStatus + " to " + newStatus + ".",
                vendorProfile.getUser(),
                savedOrder.getCheckoutOrder().getStudent());
        return new VendorOrderResponse(savedOrder);
    }

    private VendorOrder createVendorOrder(
            CheckoutOrder checkoutOrder,
            VendorGroup group,
            Map<Long, Product> productById,
            String vendorOrderNumber) {
        VendorOrder vendorOrder = new VendorOrder();
        vendorOrder.setCheckoutOrder(checkoutOrder);
        vendorOrder.setVendorProfile(group.vendorProfile);
        vendorOrder.setOrderNumber(vendorOrderNumber);
        vendorOrder.setStatus(OrderStatus.PENDING);
        vendorOrder.setTotal(BigDecimal.ZERO);
        vendorOrder.setItems(new ArrayList<>());
        vendorOrder.setStatusHistory(new ArrayList<>());

        BigDecimal vendorTotal = BigDecimal.ZERO;
        for (CartItem cartItem : group.cartItems) {
            Product product = productById.get(cartItem.getProduct().getId());
            BigDecimal unitPrice = product.getPrice();
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));

            OrderItem orderItem = new OrderItem();
            orderItem.setVendorOrder(vendorOrder);
            orderItem.setProduct(product);
            orderItem.setProductNameSnapshot(product.getName());
            orderItem.setProductImageUrlSnapshot(product.getImageUrl());
            orderItem.setUnitPriceSnapshot(unitPrice);
            orderItem.setQuantity(cartItem.getQuantity());
            vendorOrder.getItems().add(orderItem);
            vendorTotal = vendorTotal.add(subtotal);
        }
        vendorOrder.setTotal(vendorTotal);

        OrderStatusHistory initialHistory = new OrderStatusHistory();
        initialHistory.setVendorOrder(vendorOrder);
        initialHistory.setPreviousStatus(null);
        initialHistory.setNewStatus(OrderStatus.PENDING);
        initialHistory.setNote("Order placed");
        vendorOrder.getStatusHistory().add(initialHistory);

        return vendorOrder;
    }

    private void appendStatusHistory(VendorOrder vendorOrder, OrderStatus previousStatus,
            OrderStatus newStatus, String note) {
        OrderStatusHistory history = new OrderStatusHistory();
        history.setVendorOrder(vendorOrder);
        history.setPreviousStatus(previousStatus);
        history.setNewStatus(newStatus);
        history.setChangedAt(LocalDateTime.now());
        history.setNote(note);
        vendorOrder.getStatusHistory().add(history);
    }

    private boolean isAllowedTransition(OrderStatus currentStatus, OrderStatus requestedStatus) {
        if (currentStatus == null || requestedStatus == null) {
            return false;
        }
        return switch (currentStatus) {
            case PENDING -> requestedStatus == OrderStatus.ACCEPTED
                    || requestedStatus == OrderStatus.CANCELLED;
            case ACCEPTED -> requestedStatus == OrderStatus.PREPARING
                    || requestedStatus == OrderStatus.CANCELLED;
            case PREPARING -> requestedStatus == OrderStatus.READY_FOR_PICKUP;
            case READY_FOR_PICKUP -> false;
            case COMPLETED, CANCELLED -> false;
        };
    }

    private void restoreStockForCancellation(VendorOrder vendorOrder) {
        List<OrderItem> orderItems = orderItemRepository
                .findByVendorOrderIdOrderByIdAsc(vendorOrder.getId());
        LinkedHashMap<Long, Integer> quantitiesByProductId = new LinkedHashMap<>();
        for (OrderItem orderItem : orderItems) {
            Product product = orderItem.getProduct();
            if (product == null || product.getId() == null) {
                continue;
            }
            int quantity = requirePositiveQuantity(orderItem.getQuantity());
            try {
                quantitiesByProductId.merge(product.getId(), quantity, Math::addExact);
            } catch (ArithmeticException exception) {
                throw new IllegalStateException("Cancellation stock quantity is too large");
            }
        }

        if (quantitiesByProductId.isEmpty()) {
            return;
        }

        List<Product> lockedProducts = productRepository
                .findAllByIdInSortedForUpdate(quantitiesByProductId.keySet());
        Map<Long, Product> lockedProductById = new LinkedHashMap<>();
        for (Product product : lockedProducts) {
            lockedProductById.put(product.getId(), product);
        }

        for (Map.Entry<Long, Integer> entry : quantitiesByProductId.entrySet()) {
            Product product = lockedProductById.get(entry.getKey());
            if (product == null) {
                // The product was deleted after the order; its snapshots remain in the order item.
                continue;
            }
            if (product.getStock() == null) {
                throw new IllegalStateException("Product stock is unavailable for restoration");
            }
            try {
                product.setStock(Math.addExact(product.getStock(), entry.getValue()));
            } catch (ArithmeticException exception) {
                throw new IllegalStateException("Product stock is too large to restore safely");
            }
        }
        productRepository.saveAll(lockedProducts);
    }

    private User resolveActiveStudent(Authentication authentication) {
        User user = resolveAuthenticatedUser(authentication);
        if (!user.isActive()) {
            throw new AccessDeniedException("Inactive accounts cannot access orders");
        }
        if (user.getRole() != Role.STUDENT) {
            throw new AccessDeniedException("Only students can access student orders");
        }
        return user;
    }

    private VendorProfile resolveApprovedVendor(Authentication authentication) {
        User user = resolveAuthenticatedUser(authentication);
        if (!user.isActive()) {
            throw new AccessDeniedException("Inactive accounts cannot access vendor orders");
        }
        if (user.getRole() != Role.VENDOR) {
            throw new AccessDeniedException("Only vendors can access vendor orders");
        }

        VendorProfile vendorProfile = vendorProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found"));
        if (vendorProfile.getApprovalStatus() != ApprovalStatus.APPROVED
                || !vendorApprovalChecker.isApproved(authentication)) {
            throw new AccessDeniedException("Vendor approval is required to access orders");
        }
        return vendorProfile;
    }

    private User resolveAuthenticatedUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getName() == null
                || authentication.getName().isBlank()) {
            throw new AccessDeniedException("Authentication is required");
        }

        String email = authentication.getName().trim().toLowerCase(Locale.ROOT);
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private int requirePositiveQuantity(Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw new IllegalArgumentException("Cart quantity must be at least one");
        }
        return quantity;
    }

    private String generateUniqueOrderNumber() {
        for (int attempt = 0; attempt < ORDER_NUMBER_ATTEMPTS; attempt++) {
            String candidate = "CC-" + UUID.randomUUID().toString()
                    .replace("-", "")
                    .toUpperCase(Locale.ROOT);
            if (!checkoutOrderRepository.existsByOrderNumber(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Could not generate a unique order number");
    }

    private String normalizeOptionalNote(String note) {
        if (note == null || note.isBlank()) {
            return null;
        }
        return note.trim();
    }

    private static final class VendorGroup {

        private final VendorProfile vendorProfile;
        private final List<CartItem> cartItems = new ArrayList<>();

        private VendorGroup(VendorProfile vendorProfile) {
            this.vendorProfile = vendorProfile;
        }
    }

    private static final class CheckoutCalculation {
        private final List<CheckoutQuoteLine> lines;
        private final Map<Long, Integer> quantitiesByProductId;
        private final Map<Long, Product> productById;
        private final Map<Long, VendorGroup> groupsByVendorId;
        private final BigDecimal total;
        private final String quoteToken;

        private CheckoutCalculation(List<CheckoutQuoteLine> lines,
                Map<Long, Integer> quantitiesByProductId, Map<Long, Product> productById,
                Map<Long, VendorGroup> groupsByVendorId, BigDecimal total, String quoteToken) {
            this.lines = lines;
            this.quantitiesByProductId = quantitiesByProductId;
            this.productById = productById;
            this.groupsByVendorId = groupsByVendorId;
            this.total = total;
            this.quoteToken = quoteToken;
        }

        private CheckoutQuoteResponse toQuote() {
            boolean available = lines.stream().allMatch(CheckoutQuoteLine::available);
            return new CheckoutQuoteResponse(quoteToken, List.copyOf(lines), total, total, available);
        }
    }

    @Transactional(readOnly = true)
    public List<CheckoutOrderResponse> findAllOrdersForAdmin() {
        return checkoutOrderRepository.findAll()
                .stream()
                .map(CheckoutOrderResponse::new)
                .toList();
    }
}
