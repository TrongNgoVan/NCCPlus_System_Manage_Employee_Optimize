package com.example.Service_IMS.service;

import com.example.Service_IMS.dto.BranchRequest;
import com.example.Service_IMS.dto.BranchResponse;
import com.example.Service_IMS.entity.Branch;
import com.example.Service_IMS.repository.BranchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class BranchService {
    @Autowired
    private BranchRepository branchRepository;

    public List<BranchResponse> getAllBranches() {
        return branchRepository.findAll().stream().map(this::toResponse).toList();
    }

    public BranchResponse addBranch(BranchRequest request) {
        Branch branch = new Branch();
        branch.setId(UUID.randomUUID().toString());
        branch.setName(request.getName());
        branch.setAddress(request.getAddress());
        return toResponse(branchRepository.save(branch));
    }

    public BranchResponse updateBranch(String id, BranchRequest request) {
        Optional<Branch> optional = branchRepository.findById(id);
        if (optional.isEmpty()) throw new RuntimeException("Branch not found");
        Branch branch = optional.get();
        branch.setName(request.getName());
        branch.setAddress(request.getAddress());
        return toResponse(branchRepository.save(branch));
    }

    public void deleteBranch(String id) {
        branchRepository.deleteById(id);
    }

    private BranchResponse toResponse(Branch branch) {
        return new BranchResponse(branch.getId(), branch.getName(), branch.getAddress());
    }
} 