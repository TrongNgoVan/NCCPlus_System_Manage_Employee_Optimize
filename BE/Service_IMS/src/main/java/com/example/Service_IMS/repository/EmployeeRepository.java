package com.example.Service_IMS.repository;

import com.example.Service_IMS.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
 
public interface EmployeeRepository extends JpaRepository<Employee, String> {
    Optional<Employee> findByEmail(String email);

    @Modifying
    @Transactional
    @Query(value = "INSERT INTO Employee (email, firstname, lastname) VALUES (:email, :firstName, :lastName)", nativeQuery = true)
    void insertEmployee(@Param("email") String email, @Param("firstName") String firstName, @Param("lastName") String lastName);

    @Modifying
    @Transactional
    @Query(value = "UPDATE Employee SET firstname = :firstName, lastname = :lastName WHERE email = :email", nativeQuery = true)
    void updateEmployeeName(@Param("email") String email, @Param("firstName") String firstName, @Param("lastName") String lastName);
} 