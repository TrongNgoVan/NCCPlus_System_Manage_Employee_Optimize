package com.example.Service_HRM.controller;

import com.example.Service_HRM.dto.request.LoginRequest;
import com.example.Service_HRM.dto.response.LoginResponse;
import com.example.Service_HRM.entity.Employee;
import com.example.Service_HRM.repository.EmployeeRepository;
import com.example.Service_HRM.security.JwtTokenProvider;
import com.example.Service_HRM.security.CustomUserDetails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    @Autowired
    private AuthenticationManager authenticationManager;
    @Autowired
    private JwtTokenProvider tokenProvider;
    @Autowired
    private EmployeeRepository employeeRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest req) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        req.getEmail(),
                        req.getPassword()
                )
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Employee emp = userDetails.getEmployee();
        String jwt = tokenProvider.generateToken(emp.getEmail());
        return new LoginResponse(
                jwt,
                emp.getFirstName(),
                emp.getLastName(),
                emp.getEmail(),
                emp.getPositon(),
                emp.getPermision(),
                emp.getImg()
        );
    }

    @GetMapping("/check-token")
    public ResponseEntity<?> checkToken() {
        // Nếu request vào được đây nghĩa là token hợp lệ
        return ResponseEntity.ok().body("Token is valid");
    }
}

