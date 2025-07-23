package com.example.Service_IMS.controller;

import com.example.Service_IMS.dto.EmployeeRequest;
import com.example.Service_IMS.dto.EmployeeResponse;
import com.example.Service_IMS.dto.EmployeeSyncRequest;
import com.example.Service_IMS.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/employee")
public class EmployeeController {
    @Autowired
    private EmployeeService employeeService;

    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }

    @PostMapping
    public ResponseEntity<EmployeeResponse> addEmployee(@RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.addEmployee(request));
    }

    @PutMapping("/{email}")
    public ResponseEntity<EmployeeResponse> updateEmployee(@PathVariable String email, @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.updateEmployee(email, request));
    }

    @DeleteMapping("/{email}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable String email) {
        employeeService.deleteEmployee(email);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/sync")
    public ResponseEntity<String> syncEmployees(@RequestBody EmployeeSyncRequest request) {
        String result = employeeService.syncEmployeesFromService(request);
        return ResponseEntity.ok(result);
    }
} 