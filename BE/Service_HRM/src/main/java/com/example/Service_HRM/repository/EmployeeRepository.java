package com.example.Service_HRM.repository;

import com.example.Service_HRM.entity.Employee;
import com.example.Service_HRM.dto.EmployeeSyncCheckinDTO;
import com.example.Service_HRM.dto.EmployeeSyncAIDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, String> {
    
    Optional<Employee> findByEmail(String email);
    
    @Query(value = "SELECT e.email, e.firstName, e.lastName FROM Employee e", nativeQuery = true)
    List<Object[]> findAllEmailAndNameNative();

    @Query(value = "SELECT e.email, e.firstName, e.lastName, e.img FROM Employee e", nativeQuery = true)
    List<Object[]> findAllEmailNameImgNative();
}
