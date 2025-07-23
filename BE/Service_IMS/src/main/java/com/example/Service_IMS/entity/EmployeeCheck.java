package com.example.Service_IMS.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "Employee_Check")
public class EmployeeCheck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maCheck")
    private Long maCheck;

    @Column(nullable = false)
    private LocalDateTime time;

    @Column(nullable = false)
    private double confident;

    @Column(nullable = false, length = 255)
    private String img;

    @Column(length = 20)
    private String type;

    @Column(nullable = false, length = 20)
    private String status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "Employee_email", referencedColumnName = "email", nullable = false)
    private Employee employee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "Device_id", nullable = false)
    private Device device;

    public EmployeeCheck() {}

    public EmployeeCheck(LocalDateTime time, double confident, String img, String type,
                         String status, Employee employee, Device device) {
        this.time = time;
        this.confident = confident;
        this.img = img;
        this.type = type;
        this.status = status;
        this.employee = employee;
        this.device = device;
    }

    public Long getMaCheck() {
        return maCheck;
    }

    public void setMaCheck(Long maCheck) {
        this.maCheck = maCheck;
    }

    public LocalDateTime getTime() {
        return time;
    }

    public void setTime(LocalDateTime time) {
        this.time = time;
    }

    public Double getConfident() {
        return confident;
    }

    public void setConfident(Double confident) {
        this.confident = confident;
    }

    public String getImg() {
        return img;
    }

    public void setImg(String img) {
        this.img = img;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }

    public Device getDevice() {
        return device;
    }

    public void setDevice(Device device) {
        this.device = device;
    }

    // Getters and Setters
}