package com.example.inventorymanagement.controller;

import com.example.inventorymanagement.model.Stock;
import com.example.inventorymanagement.model.Product;
import com.example.inventorymanagement.service.StockService;
import com.example.inventorymanagement.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/stock")
public class StockController {

    @Autowired
    private StockService stockService;

    @Autowired
    private ProductService productService;

    @GetMapping("/{productId}")
    public ResponseEntity<Stock> getStockByProductId(@PathVariable Long productId) {
        Optional<Stock> stock = stockService.getStockByProductId(productId);
        return stock.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<Stock>> getAllStockEntries() {
        return ResponseEntity.ok(stockService.getAllStockEntries());
    }

    @PutMapping("/{productId}")
    public ResponseEntity<Stock> updateStock(@PathVariable Long productId, @RequestBody Stock stock) {
        Optional<Product> product = productService.getProductById(productId);
        return product.map(p -> ResponseEntity.ok(stockService.updateStockByProduct(p, stock.getQuantity())))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{productId}")
    public ResponseEntity<Stock> addStock(@PathVariable Long productId, @RequestBody Stock stock) {
        Optional<Product> product = productService.getProductById(productId);
        return product.map(p -> ResponseEntity.ok(stockService.addStock(p, stock.getQuantity(), stock.getReorderLevel())))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}







