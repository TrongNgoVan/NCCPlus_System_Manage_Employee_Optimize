package com.example.Service_HRM.controller;



import com.example.Service_HRM.dto.EmployeeDTO;
import com.example.Service_HRM.service.EmployeeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.example.Service_HRM.entity.Employee;
import java.util.Map;
import java.util.stream.Collectors;
import com.example.Service_HRM.dto.EmployeeSyncCheckinDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestTemplate;
import com.example.Service_HRM.dto.EmployeeSyncAIDTO;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "*")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public List<EmployeeDTO> getAllEmployees() {
        return employeeService.getAllEmployees();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> addEmployee(
        @RequestPart("employee") String employeeJson,
        @RequestPart("img") MultipartFile imgFile
    ) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            EmployeeDTO employeeDTO = mapper.readValue(employeeJson, EmployeeDTO.class);
            employeeService.addEmployee(employeeDTO, imgFile);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid employee data: " + e.getMessage());
        }
    }

    @PutMapping(value = "/{email}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateEmployee(
        @PathVariable String email,
        @RequestPart("employee") String employeeJson,
        @RequestPart(value = "img", required = false) MultipartFile imgFile
    ) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            EmployeeDTO employeeDTO = mapper.readValue(employeeJson, EmployeeDTO.class);
            employeeService.updateEmployee(email, employeeDTO, imgFile);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid employee data: " + e.getMessage());
        }
    }

    @DeleteMapping("/{email}")
    public ResponseEntity<?> deleteEmployee(@PathVariable String email) {
        employeeService.deleteEmployee(email);
        return ResponseEntity.ok().build();
    }

    // API trả về danh sách nhân viên chỉ gồm email và tên cho service checkin
    @GetMapping("/sync_checkin")
    public ResponseEntity<List<EmployeeSyncCheckinDTO>> syncCheckin() {
        List<EmployeeSyncCheckinDTO> result = employeeService.getAllEmployeeSyncCheckinDTOs();
        return ResponseEntity.ok(result);
    }

    // API chủ động đồng bộ nhân viên sang Service AI (gửi email, name, img)
    @PostMapping("/sync_ai")
    public ResponseEntity<?> syncToAIService() {
        List<EmployeeSyncAIDTO> employees = employeeService.getAllEmployeeSyncAIDTOs();
        try {
            employeeService.syncAllEmployeesToAI(employees);
            return ResponseEntity.ok("Đã gửi toàn bộ nhân viên sang Service AI (dạng file nhị phân, nhiều ảnh cùng lúc)");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Lỗi gửi dữ liệu sang Service AI: " + e.getMessage());
        }
    }
}

