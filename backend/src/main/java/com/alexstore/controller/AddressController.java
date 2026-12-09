package com.alexstore.controller;

import com.alexstore.dto.AddressDtos.AddressDto;
import com.alexstore.dto.AddressDtos.AddressRequest;
import com.alexstore.security.CurrentUserService;
import com.alexstore.service.AddressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    private final AddressService addressService;
    private final CurrentUserService currentUserService;

    public AddressController(AddressService addressService, CurrentUserService currentUserService) {
        this.addressService = addressService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public List<AddressDto> list() {
        return addressService.list(currentUserService.customer());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressDto create(@Valid @RequestBody AddressRequest request) {
        return addressService.create(currentUserService.customer(), request);
    }

    @PutMapping("/{id}")
    public AddressDto update(@PathVariable Long id, @Valid @RequestBody AddressRequest request) {
        return addressService.update(currentUserService.customer(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        addressService.delete(currentUserService.customer(), id);
    }
}
