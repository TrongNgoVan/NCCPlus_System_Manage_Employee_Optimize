package com.example.Service_IMS.entity;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "Employee")
public class Employee {
    @Id
    @Column(name = "email", length = 50)
    private String email;

    @Column(name= "firstname" ,nullable = false, length = 50)
    private String firstName;

    @Column(name= "lastname" ,nullable = false, length = 50)
    private String lastName;

    @Column(name = "password", length = 20, nullable = false)
    private String password;

    @Column(name = "permission", length = 20, nullable = false)
    private String permission;

    public Employee() {}

    public Employee(String email, String firstName, String lastName, String password, String permission) {
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.password = password;
        this.permission = permission;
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

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getPermission() { return permission; }
    public void setPermission(String permission) { this.permission = permission; }
}