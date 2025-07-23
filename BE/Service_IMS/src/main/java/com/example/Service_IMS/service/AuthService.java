package com.example.Service_IMS.service;

import com.example.Service_IMS.dto.LoginRequest;
import com.example.Service_IMS.dto.LoginResponse;
import com.example.Service_IMS.entity.Employee;
import com.example.Service_IMS.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    @Autowired
    private EmployeeRepository employeeRepository;

    public LoginResponse login(LoginRequest request) {
        Employee employee = employeeRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Email không tồn tại"));
        if (!employee.getPassword().equals(request.getPassword())) {
            throw new RuntimeException("Mật khẩu không đúng");
        }
    
        return new LoginResponse(
            employee.getFirstName(),
            employee.getLastName(),
            employee.getEmail(),
            employee.getPermission()
        );
    }
} 