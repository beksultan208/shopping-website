package com.clothesshop.model;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Data
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private BigDecimal price;

    @Enumerated(EnumType.STRING)
    private Category category;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    private String brand;
    private String color;

    @ElementCollection
    private List<String> sizes = new ArrayList<>();

    @ElementCollection
    private List<String> imageUrls = new ArrayList<>();

    private Integer stockQuantity;
    private boolean inStock = true;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}