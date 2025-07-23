package com.example.Service_IMS.dto;

public class CheckinListRequest {
    private String email;
    private String permission;

    public CheckinListRequest() {}

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPermission() {
        return permission;
    }

    public void setPermission(String permission) {
        this.permission = permission;
    }
} 