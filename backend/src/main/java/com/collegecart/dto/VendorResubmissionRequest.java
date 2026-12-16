package com.collegecart.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VendorResubmissionRequest {
    @NotBlank(message = "Contact name is required")
    @Size(max = 100)
    private String contactName;

    @NotBlank(message = "Contact email is required")
    @Email(message = "Please provide a valid contact email")
    @Size(max = 150)
    private String contactEmail;

    @Size(max = 15)
    private String phone;

    @NotBlank(message = "Shop name is required")
    @Size(max = 100)
    private String shopName;

    @Size(max = 500)
    private String shopDescription;

    @NotBlank(message = "Shop address is required")
    @Size(max = 200)
    private String shopAddress;

    @Size(max = 15)
    private String gstNumber;

    @NotBlank(message = "Government ID type is required")
    @Size(max = 50)
    private String governmentIdType;

    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getShopName() { return shopName; }
    public void setShopName(String shopName) { this.shopName = shopName; }
    public String getShopDescription() { return shopDescription; }
    public void setShopDescription(String shopDescription) { this.shopDescription = shopDescription; }
    public String getShopAddress() { return shopAddress; }
    public void setShopAddress(String shopAddress) { this.shopAddress = shopAddress; }
    public String getGovernmentIdType() { return governmentIdType; }
    public void setGovernmentIdType(String governmentIdType) { this.governmentIdType = governmentIdType; }
    public String getGstNumber() { return gstNumber; }
    public void setGstNumber(String gstNumber) { this.gstNumber = gstNumber; }
}
