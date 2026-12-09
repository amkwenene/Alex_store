package com.alexstore.repository;

import com.alexstore.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<Product> findByIdIn(List<Long> ids);
    long countByActiveTrue();
    long countByCategoryIdAndActiveTrue(Long categoryId);
}
