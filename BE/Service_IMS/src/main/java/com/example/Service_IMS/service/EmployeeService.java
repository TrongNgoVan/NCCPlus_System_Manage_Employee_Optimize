package com.example.Service_IMS.service;

import com.example.Service_IMS.dto.EmployeeRequest;
import com.example.Service_IMS.dto.EmployeeResponse;
import com.example.Service_IMS.dto.EmployeeSyncRequest;
import com.example.Service_IMS.dto.EmployeeSyncResponse;
import com.example.Service_IMS.dto.EmployeeSyncCheckinDTO;
import com.example.Service_IMS.entity.Employee;
import com.example.Service_IMS.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class EmployeeService {
    @Autowired
    private EmployeeRepository employeeRepository;
    @Autowired
    private RestTemplate restTemplate;

    public List<EmployeeResponse> getAllEmployees() {
        return employeeRepository.findAll().stream().map(this::toResponse).toList();
    }

    public EmployeeResponse addEmployee(EmployeeRequest request) {
        // Kiểm tra email đã tồn tại chưa
        if (employeeRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email đã tồn tại");
        }
        // Thêm mới chỉ 3 trường, password và permission mặc định
        employeeRepository.insertEmployee(
            request.getEmail(),
            request.getFirstName(),
            request.getLastName()
        );
        // Trả về response
        return new EmployeeResponse(request.getFirstName(), request.getLastName(), request.getEmail());
    }

    public EmployeeResponse updateEmployee(String email, EmployeeRequest request) {
        Optional<Employee> optional = employeeRepository.findByEmail(email);
        if (optional.isEmpty()) throw new RuntimeException("Employee not found");
        // Kiểm tra email mới có trùng với employee khác không
        Optional<Employee> existingWithEmail = employeeRepository.findByEmail(request.getEmail());
        if (existingWithEmail.isPresent() && !existingWithEmail.get().getEmail().equals(email)) {
            throw new RuntimeException("Email đã tồnát tại");
        }
        // Update chỉ 3 trường
        employeeRepository.updateEmployeeName(email, request.getFirstName(), request.getLastName());
        return new EmployeeResponse(request.getFirstName(), request.getLastName(), request.getEmail());
    }

    public void deleteEmployee(String email) {
        Optional<Employee> optional = employeeRepository.findByEmail(email);
        if (optional.isEmpty()) throw new RuntimeException("Employee not found");
        employeeRepository.deleteById(optional.get().getEmail());
    }

    public String syncEmployeesFromService(EmployeeSyncRequest request) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            EmployeeSyncCheckinDTO[] employees = restTemplate.getForObject(
                request.getServiceUrl(), EmployeeSyncCheckinDTO[].class
            );
            if (employees == null) {
                return "Không thể lấy dữ liệu từ service";
            }
            int added = 0, skipped = 0;
            for (EmployeeSyncCheckinDTO dto : employees) {
                if (employeeRepository.findByEmail(dto.getEmail()).isEmpty()) {
                    employeeRepository.insertEmployee(
                        dto.getEmail(),
                        dto.getFirstName(),
                        dto.getLastName()
                    );
                    added++;
                } else {
                    employeeRepository.updateEmployeeName(
                        dto.getEmail(),
                        dto.getFirstName(),
                        dto.getLastName()
                    );
                    skipped++;
                }
            }
            return String.format("Đồng bộ thành công: %d nhân viên mới, %d nhân viên đã tồn tại", added, skipped);
        } catch (Exception e) {
            return "Lỗi khi đồng bộ: " + e.getMessage();
        }
    }

    private EmployeeResponse toResponse(Employee employee) {
        // toResponse chỉ trả về email, firstName, lastName
        return new EmployeeResponse(
            employee.getFirstName(),
            employee.getLastName(),
            employee.getEmail()
        );
    }
} 