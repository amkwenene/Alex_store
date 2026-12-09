package com.alexstore.repository;

import com.alexstore.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByCustomerIdOrderByDefaultAddressDescIdDesc(Long customerId);
    Optional<Address> findByIdAndCustomerId(Long id, Long customerId);
    long countByCustomerId(Long customerId);
}
