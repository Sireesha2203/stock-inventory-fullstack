package com.example.inventorymanagement.service;

import com.example.inventorymanagement.model.Stock;
import com.example.inventorymanagement.model.Product;
import com.example.inventorymanagement.repository.StockRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
public class StockService {

    @Autowired
    private StockRepository stockRepository;

    public Optional<Stock> getStockByProductId(Long productId) {
        return stockRepository.findById(productId);
    }

    public List<Stock> getAllStockEntries() {
        return stockRepository.findAll();
    }

    public Stock updateStockByProduct(Product product, Integer newStockLevel) {
        Optional<Stock> stockOpt = stockRepository.findByProduct(product);
        if (stockOpt.isPresent()) {
            Stock stock = stockOpt.get();
            stock.setQuantity(newStockLevel);
            return stockRepository.save(stock);
        }
        return null;
    }

    public Stock addStock(Product product, Integer quantity, Integer reorderLevel) {
        Stock stock = new Stock();
        stock.setProduct(product);
        stock.setQuantity(quantity);
        stock.setReorderLevel(reorderLevel);
        return stockRepository.save(stock);
    }
}







