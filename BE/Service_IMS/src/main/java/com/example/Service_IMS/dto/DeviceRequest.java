package com.example.Service_IMS.dto;

public class DeviceRequest {
    private String name;
    private String type;
    private String branchId;

    public DeviceRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getBranchId() { return branchId; }
    public void setBranchId(String branchId) { this.branchId = branchId; }
} 