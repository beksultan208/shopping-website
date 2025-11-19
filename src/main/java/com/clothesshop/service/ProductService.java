package com.clothesshop.service;

import com.clothesshop.model.Product;
import com.clothesshop.model.Category;
import com.clothesshop.model.Gender;
import com.clothesshop.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {
    private final ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) throws Exception {
        return productRepository.findById(id)
                .orElseThrow(() -> new Exception("Product not found"));
    }

    public List<Product> searchProducts(Category category, Gender gender,
                                        BigDecimal minPrice, BigDecimal maxPrice,
                                        String brand, String search) {
        return productRepository.findByFilters(category, gender, minPrice,
                maxPrice, brand, search);
    }

    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product product) throws Exception {
        Product existing = getProductById(id);
        existing.setName(product.getName());
        existing.setDescription(product.getDescription());
        existing.setPrice(product.getPrice());
        existing.setCategory(product.getCategory());
        existing.setGender(product.getGender());
        existing.setBrand(product.getBrand());
        existing.setColor(product.getColor());
        existing.setSizes(product.getSizes());
        existing.setImageUrls(product.getImageUrls());
        existing.setStockQuantity(product.getStockQuantity());
        existing.setInStock(product.isInStock());
        return productRepository.save(existing);
    }
}