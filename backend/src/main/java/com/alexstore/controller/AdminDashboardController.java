package com.alexstore.controller;

import com.alexstore.dto.AdminDtos.DashboardDto;
import com.alexstore.service.AdminService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final AdminService adminService;

    public AdminDashboardController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping
    public DashboardDto dashboard() {
        return adminService.dashboard();
    }
}
