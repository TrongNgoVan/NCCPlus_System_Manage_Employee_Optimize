package com.example.Service_IMS.service;

import com.example.Service_IMS.dto.CheckinListRequest;
import com.example.Service_IMS.dto.CheckinListResponse;
import com.example.Service_IMS.dto.EditCheckinRequest;
import com.example.Service_IMS.dto.BatchEditCheckinRequest;
import com.example.Service_IMS.entity.EmployeeCheck;
import com.example.Service_IMS.entity.Employee;
import com.example.Service_IMS.repository.EmployeeCheckRepository;
import com.example.Service_IMS.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class CheckinService {
    @Autowired
    private EmployeeCheckRepository employeeCheckRepository;
    @Autowired
    private EmployeeRepository employeeRepository;

    public List<CheckinListResponse> getCheckinList(CheckinListRequest request) {
        List<Object[]> rows;
        if ("admin".equalsIgnoreCase(request.getPermission())) {
            rows = employeeCheckRepository.findAllCheckinFullJoin();
        } else {
            rows = employeeCheckRepository.findCheckinByEmployeeEmail(request.getEmail());
        }
        List<CheckinListResponse> result = new ArrayList<>();
        for (Object[] row : rows) {
            CheckinListResponse res = new CheckinListResponse();
            res.setMaCheck(((Number)row[0]).longValue());
            res.setFirstName((String)row[1]);
            res.setLastName((String)row[2]);
            res.setEmail((String)row[3]);
            res.setConfident(Math.round(((Number)row[4]).doubleValue() * 100.0) / 100.0); // làm tròn 2 số
            res.setImg((String)row[5]);
            res.setTime(String.valueOf(row[6]));
            res.setType((String)row[7]);
            res.setStatus((String)row[8]);
            CheckinListResponse.DeviceInfo device = new CheckinListResponse.DeviceInfo();
            device.setId((String)row[9]);
            device.setName((String)row[10]);
            res.setDevice(device);
            CheckinListResponse.BranchInfo branch = new CheckinListResponse.BranchInfo();
            branch.setId((String)row[11]);
            branch.setName((String)row[12]);
            branch.setAddress((String)row[13]);
            res.setBranch(branch);
            result.add(res);
        }
        return result;
    }

    public void editCheckin(Long maCheck, String status, String email) {
        EmployeeCheck check = employeeCheckRepository.findById(maCheck)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy checkin với maCheck: " + maCheck));
        check.setStatus(status);
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy nhân viên với email: " + email));
        check.setEmployee(employee);
        employeeCheckRepository.save(check);
    }

    public void batchEditCheckin(List<Long> maChecks, String status, String email) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy nhân viên với email: " + email));
        for (Long maCheck : maChecks) {
            employeeCheckRepository.findById(maCheck).ifPresent(check -> {
                check.setStatus(status);
                check.setEmployee(employee);
                employeeCheckRepository.save(check);
            });
        }
    }
} 