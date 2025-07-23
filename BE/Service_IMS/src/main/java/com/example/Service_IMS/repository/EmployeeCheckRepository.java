package com.example.Service_IMS.repository;

import com.example.Service_IMS.entity.EmployeeCheck;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface EmployeeCheckRepository extends JpaRepository<EmployeeCheck, Long> {
    // Query cho admin: lấy tất cả checkin join đủ 4 bảng
    @Query(value = "SELECT ec.maCheck, e.firstname, e.lastname, e.email, ec.confident, ec.img, ec.time, ec.type, ec.status, d.id as device_id, d.name as device_name, b.id as branch_id, b.name as branch_name, b.address as branch_address " +
            "FROM Employee_Check ec " +
            "JOIN Employee e ON ec.Employee_email = e.email " +
            "JOIN Device d ON ec.Device_id = d.id " +
            "JOIN Branch b ON d.Branchid = b.id ", nativeQuery = true)
    List<Object[]> findAllCheckinFullJoin();

    // Query cho member: lấy checkin theo email nhân viên
    @Query(value = "SELECT ec.maCheck, e.firstname, e.lastname, e.email, ec.confident, ec.img, ec.time, ec.type, ec.status, d.id as device_id, d.name as device_name, b.id as branch_id, b.name as branch_name, b.address as branch_address " +
            "FROM Employee_Check ec " +
            "JOIN Employee e ON ec.Employee_email = e.email " +
            "JOIN Device d ON ec.Device_id = d.id " +
            "JOIN Branch b ON d.Branchid = b.id " +
            "WHERE e.email = :email", nativeQuery = true)
    List<Object[]> findCheckinByEmployeeEmail(@Param("email") String email);
} 