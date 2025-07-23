package com.example.Service_IMS.dto;

import java.util.List;

public class BatchEditCheckinRequest {
    private List<Long> maChecks;
    private String status;
    private String email;
    public List<Long> getMaChecks() { return maChecks; }
    public void setMaChecks(List<Long> maChecks) { this.maChecks = maChecks; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
} 