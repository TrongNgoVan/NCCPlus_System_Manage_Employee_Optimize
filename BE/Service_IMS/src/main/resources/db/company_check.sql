
CREATE TABLE `branch` (
  `id` varchar(36) NOT NULL,
  `name` varchar(50) NOT NULL,
  `address` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;


CREATE TABLE `device` (
  `id` varchar(36) NOT NULL,
  `type` varchar(50) NOT NULL,
  `name` varchar(50) NOT NULL,
  `Branchid` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT fk_device_branch FOREIGN KEY (`Branchid`) REFERENCES `branch`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

CREATE TABLE `employee` (
  `email` varchar(50) NOT NULL,
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;



CREATE TABLE `employee_check` (
  `maCheck` int(11) NOT NULL AUTO_INCREMENT,
  `time` datetime NOT NULL,
  `confident` double(10,4) NOT NULL,
  `img` varchar(255) NOT NULL,
  `type` varchar(20) DEFAULT NULL,
  `status` varchar(20) NOT NULL,
  `Employee_email` varchar(50) NOT NULL,
  `Device_id` varchar(20) NOT NULL,
  PRIMARY KEY (`maCheck`),
  KEY `Employee_email` (`Employee_email`),
  KEY `Device_id` (`Device_id`),
  CONSTRAINT `employee_check_ibfk_1` FOREIGN KEY (`Employee_email`) REFERENCES `employee` (`email`),
  CONSTRAINT `employee_check_ibfk_2` FOREIGN KEY (`Device_id`) REFERENCES `device` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;



INSERT INTO `branch` (`id`, `name`, `address`) VALUES
('HN1', 'NCCPlus Hà Nội 1', 'Tầng 2 tòa CT3 The Pride, đường Tố Hữu, phường Hà Đông, thành phố Hà Nội.'),
('HN2', 'NCCPlus Hà Nội 2', 'Số 10, ngõ 1, đường Nguyễn Thị Định, phường Trung Hòa, quận Cầu Giấy, thành phố Hà Nội.'),
('QN', 'NCCPlus Quy Nhơn', 'Số 3 đường Phú Thọ, phường Tân Bình, tỉnh Quy Nhơn');

INSERT INTO `device` (`id`, `type`, `name`, `Branchid`) VALUES
('D01', 'Máy tính bảng', 'Máy tính bảng Ipad 24inch', 'HN1'),
('D02', 'Máy tính nhúng', 'Máy tính nhúng Rasperpi 30inch', 'HN2'),
('D03', 'Smartphone', 'Smartphone Iphone 16 Plus', 'QN'),
('D04', 'Laptop', 'Laptop DELL Vostro i7-3500', 'HN1');

INSERT INTO `employee` (`email`, `name`) VALUES
('trong.ngovan@ncc.asia', 'Ngọ Văn Trọng'),
('huynh.nguyenbahoang@ncc.asia', 'Nguyễn Bá Hoàng Huynh'),
('tu.phanvan@ncc.asia', 'Phan Văn Tú'),
('hiep.hoangdinh@ncc.asia', 'Hoàng Đình Hiệp'),
('hoang.dohuy@ncc.asia', 'Đỗ Huy Hoàng'),
('huan.nguyenanh@ncc.asia', 'Nguyễn Anh Huân'),
('hien.ngothu@ncc.asia', 'Ngô Thu Hiền');

INSERT INTO `employee_check` (`maCheck`, `time`, `confident`, `img`, `type`, `status`, `Employee_email`, `Device_id`) VALUES
(1, '2025-07-09 11:18:07', 0.8450, 'check_img/checkin_2025-07-09_11-18-07.jpg', 'Checkin', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(2, '2025-07-09 11:21:30', 0.7974, 'check_img/checkin_2025-07-09_11-21-30.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(3, '2025-07-09 11:21:51', 0.7800, 'check_img/checkin_2025-07-09_11-21-51.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(4, '2025-07-09 11:21:57', 0.8007, 'check_img/checkin_2025-07-09_11-21-57.jpg', 'Checkin', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(5, '2025-07-09 11:22:16', 0.6998, 'check_img/checkin_2025-07-09_11-22-16.jpg', 'Checkout', 'fake', 'trong.ngovan@ncc.asia', 'D01'),
(6, '2025-07-09 11:45:03', 0.7290, 'check_img/checkin_2025-07-09_11-45-03.jpg', 'Checkout', 'reject', 'huynh.nguyenbahoang@ncc.asia', 'D01'),
(7, '2025-07-09 11:45:15', 0.7984, 'check_img/checkin_2025-07-09_11-45-15.jpg', 'Checkout', 'pending', 'huynh.nguyenbahoang@ncc.asia', 'D01'),
(8, '2025-07-09 11:56:28', 0.8315, 'check_img/checkin_2025-07-09_11-56-28.jpg', 'Checkout', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(10, '2025-07-10 17:01:13', 0.8110, 'check_img/checkin_2025-07-10_17-01-13.jpg', 'Checkout', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(12, '2025-07-10 17:22:15', 0.7898, 'check_img/checkin_2025-07-10_17-22-15.jpg', 'Checkout', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(13, '2025-07-10 17:26:38', 0.7653, 'check_img/checkin_2025-07-10_17-26-38.jpg', 'Checkout', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(14, '2025-07-10 17:28:32', 0.7915, 'check_img/checkin_2025-07-10_17-28-32.jpg', 'Checkout', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(15, '2025-07-10 17:38:22', 0.6924, 'check_img/checkin_2025-07-10_17-38-22.jpg', 'Checkout', 'reject', 'huynh.nguyenbahoang@ncc.asia', 'D01'),
(16, '2025-07-10 17:39:32', 0.7806, 'check_img/checkin_2025-07-10_17-39-32.jpg', 'Checkout', 'pending', 'huynh.nguyenbahoang@ncc.asia', 'D01'),
(17, '2025-07-10 17:40:11', 0.7891, 'check_img/checkin_2025-07-10_17-40-11.jpg', 'Checkout', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(18, '2025-07-10 17:40:32', 0.8169, 'check_img/checkin_2025-07-10_17-40-32.jpg', 'Checkout', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(19, '2025-07-10 17:58:19', 0.5749, 'check_img/checkin_2025-07-10_17-58-19.jpg', 'Checkout', 'fake', 'trong.ngovan@ncc.asia', 'D01'),
(21, '2025-07-10 18:18:13', 0.8067, 'check_img/checkin_2025-07-10_18-18-13.jpg', 'Checkout', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(24, '2025-07-10 18:32:56', 0.7689, 'check_img/checkin_2025-07-10_18-32-56.jpg', 'Checkout', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(25, '2025-07-11 00:24:16', 0.8035, 'check_img/checkin_2025-07-11_00-24-16.jpg', 'Checkin', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(26, '2025-07-11 00:29:24', 0.8153, 'check_img/checkin_2025-07-11_00-29-24.jpg', 'Checkin', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(27, '2025-07-11 00:29:32', 0.7389, 'check_img/checkin_2025-07-11_00-29-32.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(28, '2025-07-11 03:19:10', 0.7933, 'check_img/checkin_2025-07-11_03-19-10.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(29, '2025-07-11 03:19:34', 0.6998, 'check_img/checkin_2025-07-11_03-19-34.jpg', 'Checkin', 'reject', 'trong.ngovan@ncc.asia', 'D01'),
(30, '2025-07-11 03:21:08', 0.7505, 'check_img/checkin_2025-07-11_03-21-08.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(31, '2025-07-11 03:24:36', 0.7582, 'check_img/checkin_2025-07-11_03-24-36.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(32, '2025-07-11 03:24:57', 0.8095, 'check_img/checkin_2025-07-11_03-24-57.jpg', 'Checkin', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(33, '2025-07-11 03:54:30', 0.8123, 'check_img/checkin_2025-07-11_03-54-30.jpg', 'Checkin', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(34, '2025-07-11 03:56:26', 0.7776, 'check_img/checkin_2025-07-11_03-56-26.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(35, '2025-07-11 04:07:43', 0.7787, 'check_img/checkin_2025-07-11_04-07-43.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(36, '2025-07-11 04:08:25', 0.7459, 'check_img/checkin_2025-07-11_04-08-25.jpg', 'Checkin', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(37, '2025-07-11 04:13:17', 0.7683, 'check_img/checkin_2025-07-11_04-13-17.jpg', 'Checkin', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(38, '2025-07-11 04:13:37', 0.7622, 'check_img/checkin_2025-07-11_04-13-37.jpg', 'Checkin', 'reject', 'trong.ngovan@ncc.asia', 'D01'),
(42, '2025-07-11 11:33:44', 0.7488, 'check_img/checkin_2025-07-11_11-33-44.jpg', 'Checkin', 'approve', 'hoang.dohuy@ncc.asia', 'D01'),
(43, '2025-07-11 11:47:59', 0.8061, 'check_img/checkin_2025-07-11_11-47-59.jpg', 'Checkout', 'approve', 'trong.ngovan@ncc.asia', 'D01'),
(44, '2025-07-11 11:52:08', 0.7934, 'check_img/checkin_2025-07-11_11-52-08.jpg', 'Checkout', 'pending', 'trong.ngovan@ncc.asia', 'D01'),
(45, '2025-07-11 11:53:22', 0.9381, 'check_img/checkin_2025-07-11_11-53-22.jpg', 'Checkout', 'approve', 'tu.phanvan@ncc.asia', 'D01'),
(46, '2025-07-11 11:53:43', 0.7919, 'check_img/checkin_2025-07-11_11-53-43.jpg', 'Checkout', 'reject', 'hiep.hoangdinh@ncc.asia', 'D01'),
(47, '2025-07-11 11:54:17', 0.7046, 'check_img/checkin_2025-07-11_11-54-17.jpg', 'Checkout', 'fake', 'hiep.hoangdinh@ncc.asia', 'D01'),
(48, '2025-07-11 11:58:12', 0.8127, 'check_img/checkin_2025-07-11_11-58-12.jpg', 'Checkout', 'fake', 'hiep.hoangdinh@ncc.asia', 'D01'),
(49, '2025-07-11 12:05:06', 0.8086, 'check_img/checkin_2025-07-11_12-05-06.jpg', 'Checkout', 'fake', 'hiep.hoangdinh@ncc.asia', 'D01'),
(50, '2025-07-11 12:05:32', 0.7595, 'check_img/checkin_2025-07-11_12-05-32.jpg', 'Checkout', 'pending', 'hiep.hoangdinh@ncc.asia', 'D01'),
(51, '2025-07-11 12:07:53', 0.6612, 'check_img/checkin_2025-07-11_12-07-53.jpg', 'Checkout', 'reject', 'trong.ngovan@ncc.asia', 'D04'),
(52, '2025-07-11 12:08:10', 0.8148, 'check_img/checkin_2025-07-11_12-08-10.jpg', 'Checkout', 'approve', 'huynh.nguyenbahoang@ncc.asia', 'D04'),
(53, '2025-07-11 12:08:44', 0.8232, 'check_img/checkin_2025-07-11_12-08-44.jpg', 'Checkout', 'approve', 'trong.ngovan@ncc.asia', 'D04'),
(54, '2025-07-11 12:09:00', 0.6602, 'check_img/checkin_2025-07-11_12-09-00.jpg', 'Checkout', 'reject', 'hien.ngothu@ncc.asia', 'D04'),
(55, '2025-07-11 12:09:36', 0.7449, 'check_img/checkin_2025-07-11_12-09-36.jpg', '', 'approve', 'hien.ngothu@ncc.asia', 'D04');


