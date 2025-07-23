package com.example.Service_HRM.dto;


public class EmployeeDTO {
    private String firstName;
    private String lastName;
    private String email;
    private String positon;
    private String permision;
    private String img;

    public EmployeeDTO() {}

    public EmployeeDTO(String firstName, String lastName, String email, String positon, String permision, String img) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.positon = positon;
        this.permision = permision;
        this.img = img;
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

    public String getPositon() {
        return positon;
    }

    public void setPositon(String positon) {
        this.positon = positon;
    }

    public String getPermision() {
        return permision;
    }

    public void setPermision(String permision) {
        this.permision = permision;
    }

    public String getImg() {
        return img;
    }

    public void setImg(String img) {
        this.img = img;
    }
}
