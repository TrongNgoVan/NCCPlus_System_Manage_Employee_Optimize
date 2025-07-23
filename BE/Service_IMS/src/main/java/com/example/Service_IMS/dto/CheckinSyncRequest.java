package com.example.Service_IMS.dto;

import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime;

public class CheckinSyncRequest {
    private LocalDateTime time;
    private Double confident;
    private MultipartFile img;  // File ảnh thay vì String
    private String type;
    private String status;
    private String email;
    private String deviceId;

    public CheckinSyncRequest() {}
    
    public LocalDateTime getTime() { return time; }
    public void setTime(LocalDateTime time) { this.time = time; }
    public Double getConfident() { return confident; }
    public void setConfident(Double confident) { this.confident = confident; }
    public MultipartFile getImg() { return img; }
    public void setImg(MultipartFile img) { this.img = img; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }
} 