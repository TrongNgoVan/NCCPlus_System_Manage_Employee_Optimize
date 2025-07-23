package com.example.Service_IMS.dto;

public class CheckinListResponse {
    private Long maCheck;
    private String firstName;
    private String lastName;
    private Double confident;
    private String img;
    private String time;
    private String type;
    private String status;
    private String email;
    private DeviceInfo device;
    private BranchInfo branch;

    public static class DeviceInfo {
        private String id;
        private String name;
        // getters/setters
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }
    public static class BranchInfo {
        private String id;
        private String name;
        private String address;
        // getters/setters
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
    }
    // getters/setters
    public Long getMaCheck() { return maCheck; }
    public void setMaCheck(Long maCheck) { this.maCheck = maCheck; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public Double getConfident() { return confident; }
    public void setConfident(Double confident) { this.confident = confident; }
    public String getImg() { return img; }
    public void setImg(String img) { this.img = img; }
    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public DeviceInfo getDevice() { return device; }
    public void setDevice(DeviceInfo device) { this.device = device; }
    public BranchInfo getBranch() { return branch; }
    public void setBranch(BranchInfo branch) { this.branch = branch; }
} 