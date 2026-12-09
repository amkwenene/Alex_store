package com.alexstore.dto;

import com.alexstore.enums.Province;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AddressDtos {

    private AddressDtos() {
    }

    public record AddressDto(
            Long id,
            String label,
            String line1,
            String line2,
            String city,
            Province province,
            String postalCode,
            String country,
            boolean defaultAddress) {
    }

    public record AddressRequest(
            @NotBlank @Size(max = 40) String label,
            @NotBlank @Size(max = 180) String line1,
            @Size(max = 180) String line2,
            @NotBlank @Size(max = 80) String city,
            @NotNull Province province,
            @NotBlank @Pattern(regexp = "\\d{4}", message = "Postal code must be 4 digits") String postalCode,
            @Size(max = 60) String country,
            boolean defaultAddress) {
    }
}
