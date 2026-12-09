package com.alexstore.service;

import com.alexstore.dto.AuthDtos.AuthResponse;
import com.alexstore.dto.AuthDtos.LoginRequest;
import com.alexstore.dto.AuthDtos.RegisterRequest;
import com.alexstore.dto.AuthDtos.UserDto;
import com.alexstore.entity.Cart;
import com.alexstore.entity.Customer;
import com.alexstore.entity.User;
import com.alexstore.enums.CartStatus;
import com.alexstore.enums.Role;
import com.alexstore.exception.ApiException;
import com.alexstore.repository.CartRepository;
import com.alexstore.repository.CustomerRepository;
import com.alexstore.repository.UserRepository;
import com.alexstore.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       CustomerRepository customerRepository,
                       CartRepository cartRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }

        User user = userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(Role.CUSTOMER)
                .enabled(true)
                .createdAt(Instant.now())
                .build());

        Customer customer = customerRepository.save(Customer.builder()
                .user(user)
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .phone(request.phone())
                .createdAt(Instant.now())
                .build());

        cartRepository.save(Cart.builder()
                .customer(customer)
                .status(CartStatus.ACTIVE)
                .build());

        return new AuthResponse(jwtService.generateToken(user), toUserDto(user, customer));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                request.email().trim().toLowerCase(Locale.ROOT), request.password()));
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> ApiException.unauthorized("Incorrect email or password."));
        Customer customer = customerRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.unauthorized("No customer profile for this account."));
        return new AuthResponse(jwtService.generateToken(user), toUserDto(user, customer));
    }

    @Transactional(readOnly = true)
    public UserDto currentUser(Customer customer) {
        Customer fresh = customerRepository.findById(customer.getId())
                .orElseThrow(() -> ApiException.unauthorized("Please sign in to continue."));
        return toUserDto(fresh.getUser(), fresh);
    }

    private UserDto toUserDto(User user, Customer customer) {
        return new UserDto(user.getId(), user.getEmail(), user.getRole().name(),
                customer.getFirstName(), customer.getLastName());
    }
}
