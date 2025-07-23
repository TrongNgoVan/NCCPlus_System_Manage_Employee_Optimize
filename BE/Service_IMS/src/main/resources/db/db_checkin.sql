
CREATE TABLE Branch (
    id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    address VARCHAR(255) NOT NULL
);


CREATE TABLE Device (
    id VARCHAR(20) PRIMARY KEY,
    type VARCHAR(20) NOT NULL,
    name VARCHAR(50) NOT NULL,
    Branchid VARCHAR(20),
    FOREIGN KEY (Branchid) REFERENCES Branch(id)
);


CREATE TABLE Employee (
    maNV VARCHAR(10) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(50) NOT NULL UNIQUE
);


CREATE TABLE Employee_Check (
    maCheck INT AUTO_INCREMENT PRIMARY KEY,
    time DATETIME NOT NULL,
    confident DOUBLE(10,4) NOT NULL,
    img VARCHAR(255) NOT NULL,
    type VARCHAR(20),
    status VARCHAR(20) NOT NULL,
    Employee_maNV VARCHAR(10) NOT NULL,
    Device_id VARCHAR(20) NOT NULL,
    FOREIGN KEY (Employee_maNV) REFERENCES Employee(maNV),
    FOREIGN KEY (Device_id) REFERENCES Device(id)
);

-- INSERT Branch và bảng Device
INSERT INTO Branch (id, name, address) VALUES
('HN1', 'Chi nhánh Hà Nội 1', 'Tầng 2 tòa CT3 The Pride, đường Tố Hữu, phường Hà Đông, thành phố Hà Nội.'),
('HN2', 'Chi nhánh Hà Nội 2', 'Số 10, ngõ 1, đường Nguyễn Thị Định, phường Trung Hòa, quận Cầu Giấy, thành phố Hà Nội.');

INSERT INTO Device (id, name, Branchid) VALUES
('D01', 'Máy tính bảng Ipad', 'HN1'),
('D02', 'Máy tính nhúng Rasperpi', 'HN2');


INSERT INTO Employee (maNV, name, email, password, positon, permision) VALUES
('NV01', 'Ngọ Văn Trọng', 'trong.ngovan@ncc.asia', 'Trongncc1308@', 'Intern', 'member'),
('NV02', 'Nguyễn Bá Hoàng Huynh', 'huynh.nguyenbahoang@ncc.asia', '123456', 'Intern', 'member'),
('NV05', 'Đỗ Huy Hoàng', 'hoang.dohuy@ncc.asia', 'admin123', 'Staff', 'admin'),
('NV03', 'Phan Văn Tú', 'tu.phanvan@ncc.asia', 'Trongncc1308@', 'Intern', 'member'),
('NV04', 'Hoàng Đình Hiệp', 'hiep.hoangdinh@ncc.asia', '123456', 'Intern', 'member');


INSERT INTO Employee_Check (maCheck, time, confident, img, type, status, Employee_maNV, Device_id) VALUES
(1, '2025-07-09 11:18:07', 0.845, 'check_img\\NV01\\checkin_2025-07-09_11-18-07.jpg', 'Checkin', 'approve', 'NV01', 'D01'),
(2, '2025-07-09 11:21:30', 0.7974, 'check_img\\NV01\\checkin_2025-07-09_11-21-30.jpg', 'Checkin', 'pending', 'NV01', 'D01'),
(3, '2025-07-09 11:21:51', 0.78, 'check_img\\NV01\\checkin_2025-07-09_11-21-51.jpg', 'Checkin', 'pending', 'NV01', 'D01'),
(4, '2025-07-09 11:21:57', 0.8007, 'check_img\\NV01\\checkin_2025-07-09_11-21-57.jpg', 'Checkin', 'approve', 'NV01', 'D01'),
(5, '2025-07-09 11:22:16', 0.6998, 'check_img\\NV01\\checkin_2025-07-09_11-22-16.jpg', 'Checkout', 'fake', 'NV01', 'D01'),
(6, '2025-07-09 11:45:03', 0.729, 'check_img\\NV02\\checkin_2025-07-09_11-45-03.jpg', 'Checkout', 'reject', 'NV02', 'D01'),
(7, '2025-07-09 11:45:15', 0.7984, 'check_img\\NV02\\checkin_2025-07-09_11-45-15.jpg', 'Checkout', 'pending', 'NV02', 'D01'),
(8, '2025-07-09 11:56:28', 0.8315, 'check_img\\NV01\\checkin_2025-07-09_11-56-28.jpg', 'Checkout', 'approve', 'NV01', 'D01');




