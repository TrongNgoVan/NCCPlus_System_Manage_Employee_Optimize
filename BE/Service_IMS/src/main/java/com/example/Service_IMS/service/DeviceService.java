package com.example.Service_IMS.service;

import com.example.Service_IMS.dto.DeviceRequest;
import com.example.Service_IMS.dto.DeviceResponse;
import com.example.Service_IMS.entity.Branch;
import com.example.Service_IMS.entity.Device;
import com.example.Service_IMS.repository.BranchRepository;
import com.example.Service_IMS.repository.DeviceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class DeviceService {
    @Autowired
    private DeviceRepository deviceRepository;
    @Autowired
    private BranchRepository branchRepository;

    public List<DeviceResponse> getAllDevices() {
        return deviceRepository.findAll().stream().map(this::toResponse).toList();
    }

    public DeviceResponse addDevice(DeviceRequest request) {
        Device device = new Device();
        device.setId(UUID.randomUUID().toString());
        device.setName(request.getName());
        device.setType(request.getType());
        Branch branch = branchRepository.findById(request.getBranchId())
                .orElseThrow(() -> new RuntimeException("Branch not found"));
        device.setBranch(branch);
        return toResponse(deviceRepository.save(device));
    }

    public DeviceResponse updateDevice(String id, DeviceRequest request) {
        Optional<Device> optional = deviceRepository.findById(id);
        if (optional.isEmpty()) throw new RuntimeException("Device not found");
        Device device = optional.get();
        device.setName(request.getName());
        device.setType(request.getType());
        Branch branch = branchRepository.findById(request.getBranchId())
                .orElseThrow(() -> new RuntimeException("Branch not found"));
        device.setBranch(branch);
        return toResponse(deviceRepository.save(device));
    }

    public void deleteDevice(String id) {
        deviceRepository.deleteById(id);
    }

    private DeviceResponse toResponse(Device device) {
        String branchId = device.getBranch() != null ? device.getBranch().getId() : null;
        String branchName = device.getBranch() != null ? device.getBranch().getName() : null;
        return new DeviceResponse(device.getId(), device.getName(), device.getType(), branchId, branchName);
    }
} 