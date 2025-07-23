package com.example.Service_IMS.controller;

import com.example.Service_IMS.dto.CheckinListRequest;
import com.example.Service_IMS.dto.CheckinListResponse;
import com.example.Service_IMS.dto.CheckinSyncRequest;
import com.example.Service_IMS.dto.EditCheckinRequest;
import com.example.Service_IMS.dto.BatchEditCheckinRequest;
import com.example.Service_IMS.entity.Employee;
import com.example.Service_IMS.entity.EmployeeCheck;
import com.example.Service_IMS.repository.EmployeeCheckRepository;
import com.example.Service_IMS.repository.EmployeeRepository;
import com.example.Service_IMS.service.CheckinService;
import com.example.Service_IMS.service.CheckinSyncService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/checkin")
public class CheckinController {
    @Autowired
    private CheckinService checkinService;
    @Autowired
    private CheckinSyncService checkinSyncService;
    @Autowired
    private EmployeeCheckRepository employeeCheckRepository;
    @Autowired
    private EmployeeRepository employeeRepository;

    // Lấy danh sách checkin
    @PostMapping("/list")
    public ResponseEntity<List<CheckinListResponse>> getCheckinList(@RequestBody CheckinListRequest request) {
        List<CheckinListResponse> result = checkinService.getCheckinList(request);
        return ResponseEntity.ok(result);
    }

    // Đồng bộ checkin (form-data)
    @PostMapping(value = "/sync", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> syncCheckin(
            @RequestParam("time") String time,
            @RequestParam("confident") Double confident,
            @RequestParam("img") MultipartFile img,
            @RequestParam("type") String type,
            @RequestParam("status") String status,
            @RequestParam("email") String email,
            @RequestParam("deviceId") String deviceId) {
        CheckinSyncRequest request = new CheckinSyncRequest();
        request.setTime(java.time.LocalDateTime.parse(time));
        request.setConfident(confident);
        request.setImg(img);
        request.setType(type);
        request.setStatus(status);
        request.setEmail(email);
        request.setDeviceId(deviceId);
        String result = checkinSyncService.syncCheckinFromService(request);
        return ResponseEntity.ok(result);
    }

    // Sửa 1 checkin (status, email)
    @PutMapping("/{maCheck}")
    public ResponseEntity<String> editCheckin(@PathVariable Long maCheck, @RequestBody EditCheckinRequest req) {
        checkinService.editCheckin(maCheck, req.getStatus(), req.getEmail());
        return ResponseEntity.ok("Cập nhật thành công");
    }

    // Sửa nhiều checkin (status, email)
    @PutMapping("/batch-edit")
    public ResponseEntity<String> batchEditCheckin(@RequestBody BatchEditCheckinRequest req) {
        checkinService.batchEditCheckin(req.getMaChecks(), req.getStatus(), req.getEmail());
        return ResponseEntity.ok("Cập nhật thành công cho nhiều bản ghi");
    }
} 