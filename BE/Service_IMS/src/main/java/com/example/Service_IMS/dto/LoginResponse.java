package com.example.Service_IMS.dto;

public class LoginResponse {
    private String firstName;
    private String lastName;
    private String email;
    private String permission;

    public LoginResponse() {}

    public LoginResponse(String firstName, String lastName, String email, String permission) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.permission = permission;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPermission() { return permission; }
    public void setPermission(String permission) { this.permission = permission; }
} 