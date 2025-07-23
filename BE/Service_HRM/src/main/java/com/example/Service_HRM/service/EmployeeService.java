package com.example.Service_HRM.service;


import com.example.Service_HRM.dto.EmployeeDTO;
import com.example.Service_HRM.entity.Employee;
import com.example.Service_HRM.repository.EmployeeRepository;
import com.example.Service_HRM.exception.NotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.*;
import java.io.IOException;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.UUID;
import com.example.Service_HRM.dto.EmployeeSyncCheckinDTO;
import com.example.Service_HRM.dto.EmployeeSyncAIDTO;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

@Service
public class EmployeeService {
    private final EmployeeRepository employeeRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    public List<EmployeeDTO> getAllEmployees() {
        List<Employee> employees = employeeRepository.findAll();
        return employees.stream().map(emp -> new EmployeeDTO(
                emp.getFirstName(),
                emp.getLastName(),
                emp.getEmail(),
                emp.getPositon(),
                emp.getPermision(),
                emp.getImg()
        )).collect(Collectors.toList());
    }

    public List<Employee> getAllEmployeeEntities() {
        return employeeRepository.findAll();
    }

    public void addEmployee(EmployeeDTO employeeDTO, MultipartFile imgFile) {
        // Lưu file ảnh vào static/img
        String fileName = System.currentTimeMillis() + "_" + imgFile.getOriginalFilename();
        Path imgPath = Paths.get("src/main/resources/static/img", fileName);
        try {
            Files.createDirectories(imgPath.getParent());
            Files.copy(imgFile.getInputStream(), imgPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new RuntimeException("Lỗi lưu file ảnh", e);
        }

        // Sinh mã nhân viên bằng UUID
        String maNV = UUID.randomUUID().toString();

        // Tạo entity và lưu vào DB
        Employee employee = new Employee();
        employee.setMaNV(maNV);
        employee.setFirstName(employeeDTO.getFirstName());
        employee.setLastName(employeeDTO.getLastName());
        employee.setEmail(employeeDTO.getEmail());
        employee.setPositon(employeeDTO.getPositon());
        employee.setPermision(employeeDTO.getPermision());
        employee.setImg("img/" + fileName); // Lưu tên file với tiền tố img/
        // Mã hóa mật khẩu mặc định bằng BCryptPasswordEncoder
        employee.setPassword(passwordEncoder.encode("123"));
        employeeRepository.save(employee);
    }

    public void updateEmployee(String email, EmployeeDTO employeeDTO, MultipartFile imgFile) {
        Employee employee = employeeRepository.findByEmail(email)
            .orElseThrow(() -> new NotFoundException("Employee not found with email: " + email));
        employee.setFirstName(employeeDTO.getFirstName());
        employee.setLastName(employeeDTO.getLastName());
        employee.setEmail(employeeDTO.getEmail());
        employee.setPositon(employeeDTO.getPositon());
        employee.setPermision(employeeDTO.getPermision());
        // Nếu có file ảnh mới, lưu file và cập nhật tên file
        if (imgFile != null && !imgFile.isEmpty()) {
            String fileName = System.currentTimeMillis() + "_" + imgFile.getOriginalFilename();
            Path imgPath = Paths.get("src/main/resources/static/img", fileName);
            try {
                Files.createDirectories(imgPath.getParent());
                Files.copy(imgFile.getInputStream(), imgPath, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                throw new RuntimeException("Lỗi lưu file ảnh", e);
            }
            employee.setImg("img/" + fileName); // Lưu tên file với tiền tố img/
        }
        employeeRepository.save(employee);
    }

    public void deleteEmployee(String email) {
        Employee employee = employeeRepository.findByEmail(email)
            .orElseThrow(() -> new NotFoundException("Employee not found with email: " + email));
        employeeRepository.delete(employee);
    }

    public List<EmployeeSyncCheckinDTO> getAllEmployeeSyncCheckinDTOs() {
        List<Object[]> results = employeeRepository.findAllEmailAndNameNative();
        return results.stream()
            .map(arr -> new EmployeeSyncCheckinDTO((String) arr[0], (String) arr[1], (String) arr[2]))
            .collect(java.util.stream.Collectors.toList());
    }

    public List<EmployeeSyncAIDTO> getAllEmployeeSyncAIDTOs() {
        List<Object[]> results = employeeRepository.findAllEmailNameImgNative();
        return results.stream()
            .map(arr -> new EmployeeSyncAIDTO((String) arr[0], (String) arr[1], (String) arr[2], (String) arr[3]))
            .collect(java.util.stream.Collectors.toList());
    }

    public void syncAllEmployeesToAI(List<EmployeeSyncAIDTO> employees) {
        String aiServiceUrl = "http://127.0.0.1:5000/register-faces";
        RestTemplate restTemplate = new RestTemplate();

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        for (EmployeeSyncAIDTO dto : employees) {
            body.add("images", new FileSystemResource("src/main/resources/static/" + dto.getImg()));
            body.add("emails", dto.getEmail());
            body.add("full_names", dto.getFirstName() + " " + dto.getLastName());
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        restTemplate.postForEntity(aiServiceUrl, requestEntity, String.class);
    }
}
