package com.example.inventorymanagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.inventorymanagement.model.Product;
import com.example.inventorymanagement.model.Stock;
import com.example.inventorymanagement.repository.ProductRepository;
import com.example.inventorymanagement.repository.StockRepository;

import java.util.List;
import java.util.Optional;


@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private StockRepository stockRepository;
    
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public Product addProduct(Product product) {
    	Product savedProduct = productRepository.save(product);
    	Stock stock=new Stock();
    	stock.setQuantity(product.getStockLevel());
    	stock.setReorderLevel(25);
    	stock.setProduct(savedProduct);
    	stockRepository.save(stock);
        return savedProduct;
    }
    
//    public Product addProduct(Product product, Integer quantity, Integer reorderLevel) {
//        if (product.getStock() == null) { 
//            Stock stock = new Stock();
//            stock.setProduct(product);
//            stock.setQuantity(quantity != null ? quantity : 0);
//            stock.setReorderLevel(reorderLevel != null ? reorderLevel : 5);
//            product.setStock(stock);
//        }
//        return productRepository.save(product);
//    }

    public Product updateProduct(Long id, Product product) {
        return productRepository.findById(id)
                .map(existingProduct -> {
                    existingProduct.setName(product.getName());
                    existingProduct.setDescription(product.getDescription());
                    existingProduct.setPrice(product.getPrice());
                    existingProduct.setStockLevel(product.getStockLevel());
                    return productRepository.save(existingProduct);
                })
                .orElse(null); // Or throw an exception
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}