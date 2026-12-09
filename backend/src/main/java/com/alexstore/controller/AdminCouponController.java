package com.alexstore.controller;

import com.alexstore.dto.AdminDtos.CouponDto;
import com.alexstore.dto.AdminDtos.CouponRequest;
import com.alexstore.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/coupons")
public class AdminCouponController {

    private final AdminService adminService;

    public AdminCouponController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping
    public List<CouponDto> coupons() {
        return adminService.coupons();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CouponDto create(@Valid @RequestBody CouponRequest request) {
        return adminService.createCoupon(request);
    }

    @PutMapping("/{id}")
    public CouponDto update(@PathVariable Long id, @Valid @RequestBody CouponRequest request) {
        return adminService.updateCoupon(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@PathVariable Long id) {
        adminService.deactivateCoupon(id);
    }
}
