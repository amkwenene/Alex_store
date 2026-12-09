package com.alexstore.service;

import com.alexstore.dto.AddressDtos.AddressDto;
import com.alexstore.dto.AddressDtos.AddressRequest;
import com.alexstore.entity.Address;
import com.alexstore.entity.Customer;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.AddressRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final DtoMapper mapper;

    public AddressService(AddressRepository addressRepository, DtoMapper mapper) {
        this.addressRepository = addressRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<AddressDto> list(Customer customer) {
        return addressRepository.findByCustomerIdOrderByDefaultAddressDescIdDesc(customer.getId())
                .stream().map(mapper::address).toList();
    }

    @Transactional
    public AddressDto create(Customer customer, AddressRequest request) {
        boolean first = addressRepository.countByCustomerId(customer.getId()) == 0;
        boolean makeDefault = first || request.defaultAddress();
        if (makeDefault) {
            clearDefaults(customer);
        }
        Address address = addressRepository.save(Address.builder()
                .customer(customer)
                .label(request.label().trim())
                .line1(request.line1().trim())
                .line2(trimToNull(request.line2()))
                .city(request.city().trim())
                .province(request.province())
                .postalCode(request.postalCode().trim())
                .country(request.country() == null || request.country().isBlank() ? "South Africa" : request.country().trim())
                .defaultAddress(makeDefault)
                .build());
        return mapper.address(address);
    }

    @Transactional
    public AddressDto update(Customer customer, Long id, AddressRequest request) {
        Address address = require(customer, id);
        if (request.defaultAddress() && !address.isDefaultAddress()) {
            clearDefaults(customer);
            address.setDefaultAddress(true);
        }
        address.setLabel(request.label().trim());
        address.setLine1(request.line1().trim());
        address.setLine2(trimToNull(request.line2()));
        address.setCity(request.city().trim());
        address.setProvince(request.province());
        address.setPostalCode(request.postalCode().trim());
        address.setCountry(request.country() == null || request.country().isBlank() ? "South Africa" : request.country().trim());
        return mapper.address(addressRepository.save(address));
    }

    @Transactional
    public void delete(Customer customer, Long id) {
        Address address = require(customer, id);
        boolean wasDefault = address.isDefaultAddress();
        addressRepository.delete(address);
        if (wasDefault) {
            addressRepository.findByCustomerIdOrderByDefaultAddressDescIdDesc(customer.getId()).stream()
                    .findFirst()
                    .ifPresent(next -> {
                        next.setDefaultAddress(true);
                        addressRepository.save(next);
                    });
        }
    }

    @Transactional(readOnly = true)
    public Address require(Customer customer, Long id) {
        return addressRepository.findByIdAndCustomerId(id, customer.getId())
                .orElseThrow(() -> ApiException.notFound("Address not found."));
    }

    private void clearDefaults(Customer customer) {
        List<Address> addresses = addressRepository.findByCustomerIdOrderByDefaultAddressDescIdDesc(customer.getId());
        addresses.forEach(address -> address.setDefaultAddress(false));
        addressRepository.saveAll(addresses);
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
