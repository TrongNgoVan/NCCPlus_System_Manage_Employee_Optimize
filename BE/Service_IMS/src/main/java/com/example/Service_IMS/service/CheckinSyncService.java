package com.example.Service_IMS.service;

import com.example.Service_IMS.dto.CheckinSyncRequest;
import com.example.Service_IMS.entity.Employee;
import com.example.Service_IMS.entity.EmployeeCheck;
import com.example.Service_IMS.entity.Device;
import com.example.Service_IMS.repository.EmployeeRepository;
import com.example.Service_IMS.repository.DeviceRepository;
import com.example.Service_IMS.repository.EmployeeCheckRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class CheckinSyncService {
    @Autowired
    private EmployeeRepository employeeRepository;
    @Autowired
    private DeviceRepository deviceRepository;
    @Autowired
    private EmployeeCheckRepository employeeCheckRepository;

    public String syncCheckinFromService(CheckinSyncRequest request) {
        try {
            // Tìm employee theo email
            Employee employee = employeeRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy nhân viên với email: " + request.getEmail()));
            
            // Tìm device theo deviceId
            Device device = deviceRepository.findById(request.getDeviceId())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy thiết bị với ID: " + request.getDeviceId()));
            
            // Lưu file ảnh
            String imgPath = saveImage(request.getImg(), employee.getEmail(), request.getTime());
            
            // Tạo EmployeeCheck mới
            EmployeeCheck employeeCheck = new EmployeeCheck();
            employeeCheck.setTime(request.getTime());
            employeeCheck.setConfident(request.getConfident());
            employeeCheck.setImg(imgPath);  // Lưu đường dẫn file
            employeeCheck.setType(request.getType());
            employeeCheck.setStatus(request.getStatus());
            employeeCheck.setEmployee(employee);
            employeeCheck.setDevice(device);
            
            // Lưu vào DB
            employeeCheckRepository.save(employeeCheck);
            
            return "Đồng bộ checkin thành công cho nhân viên: " + employee.getFirstName() + " " + employee.getLastName();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi đồng bộ checkin: " + e.getMessage());
        }
    }

    private String saveImage(MultipartFile file, String employeeId, LocalDateTime time) throws IOException {
        // Lưu file vào thư mục Nginx phục vụ static
        String uploadDir = "C:/nginx-1.28.0/static/check_img";
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Tạo tên file với timestamp
        String timestamp = time.format(DateTimeFormatter.ofPattern("yyyy-MM-dd_HH-mm-ss"));
        String fileName = "checkin_" + timestamp + ".jpg";

        // Lưu file
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        // Trả về đường dẫn kiểu check_img/tên_ảnh.jpg (phục vụ qua Nginx)
        return "check_img/" + fileName;
    }
} 