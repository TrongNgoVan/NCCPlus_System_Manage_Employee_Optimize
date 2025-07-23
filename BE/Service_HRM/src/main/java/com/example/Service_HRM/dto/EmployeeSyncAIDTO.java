package com.example.Service_HRM.dto;

public class EmployeeSyncAIDTO {
    private String email;
    private String firstName;
    private String lastName;
    private String img;

    public EmployeeSyncAIDTO(String email, String firstName, String lastName, String img) {
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.img = img;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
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

    public String getImg() {
        return img;
    }

    public void setImg(String img) {
        this.img = img;
    }
} 