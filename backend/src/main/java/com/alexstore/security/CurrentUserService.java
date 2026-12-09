package com.alexstore.security;

import com.alexstore.entity.Customer;
import com.alexstore.entity.User;
import com.alexstore.exception.ApiException;
import com.alexstore.repository.CustomerRepository;
import com.alexstore.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;

    public CurrentUserService(UserRepository userRepository, CustomerRepository customerRepository) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
    }

    public User user() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw ApiException.unauthorized("Please sign in to continue.");
        }
        return userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> ApiException.unauthorized("Please sign in to continue."));
    }

    public Customer customer() {
        User user = user();
        return customerRepository.findByUserEmailIgnoreCase(user.getEmail())
                .orElseThrow(() -> ApiException.forbidden("No customer profile linked to this account."));
    }
}
