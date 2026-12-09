package Stock_Inventory.service;

import Stock_Inventory.dto.StockAddRequest;
import Stock_Inventory.dto.StockUpdateRequest;
import Stock_Inventory.exception.EntityNotFoundException;
import Stock_Inventory.dto.StockResponseDTO;
import Stock_Inventory.model.Product;
import Stock_Inventory.model.Stock;
import Stock_Inventory.repository.ProductRepository;
import Stock_Inventory.repository.StockRepository;
//import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class StockService {

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private ProductRepository productRepository;

    // Helper method to map Stock entity to StockResponseDTO
    private StockResponseDTO convertToDto(Stock stock) {
        StockResponseDTO dto = new StockResponseDTO();
        dto.setStockId(stock.getStockId());
        dto.setQuantity(stock.getQuantity());
        dto.setReorderLevel(stock.getReorderLevel());
        if (stock.getProduct() != null) {
            dto.setProductId(stock.getProduct().getProductId());
            dto.setProductName(stock.getProduct().getName()); // CRITICAL: Populate product name
        } else {
            dto.setProductName("Unknown Product"); // Fallback if product is null
        }
        return dto;
    }

    public StockResponseDTO createStock(StockAddRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + request.getProductId()));

        if (stockRepository.findByProduct_ProductId(request.getProductId()).isPresent()) {
            throw new IllegalArgumentException("Stock entry already exists for product ID: " + request.getProductId() + ". Use update operations instead.");
        }

        Stock stock = new Stock();
        stock.setProduct(product);
        stock.setQuantity(request.getQuantity());
        stock.setReorderLevel(request.getReorderLevel());
        Stock savedStock = stockRepository.save(stock);
        return convertToDto(savedStock);
    }

    public List<StockResponseDTO> getAllStocks() {
        return stockRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public Optional<StockResponseDTO> getStockById(Long id) {
        return stockRepository.findById(id).map(this::convertToDto);
    }

    public Optional<StockResponseDTO> getStockByProductId(Long productId) {
        return stockRepository.findByProduct_ProductId(productId).map(this::convertToDto);
    }

    public StockResponseDTO updateStock(Long id, StockUpdateRequest request) {
        return stockRepository.findById(id).map(stock -> {
            if (!stock.getProduct().getProductId().equals(request.getProductId())) {
                throw new IllegalArgumentException("Product ID in request (" + request.getProductId() + ") does not match product ID of stock entry (" + stock.getProduct().getProductId() + ").");
            }
            stock.setQuantity(request.getQuantity());
            stock.setReorderLevel(request.getReorderLevel());
            Stock updatedStock = stockRepository.save(stock);
            return convertToDto(updatedStock);
        }).orElseThrow(() -> new EntityNotFoundException("Stock entry not found with id " + id));
    }

    @Transactional
    public StockResponseDTO updateStockQuantity(Long productId, Integer newQuantity) {
        Stock stock = stockRepository.findByProduct_ProductId(productId)
                .orElseThrow(() -> new EntityNotFoundException("Stock not found for product ID: " + productId));
        stock.setQuantity(newQuantity);
        Stock updatedStock = stockRepository.save(stock);
        return convertToDto(updatedStock);
    }

    @Transactional
    public StockResponseDTO updateReorderLevel(Long productId, Integer newReorderLevel) {
        Stock stock = stockRepository.findByProduct_ProductId(productId)
                .orElseThrow(() -> new EntityNotFoundException("Stock not found for product ID: " + productId));
        stock.setReorderLevel(newReorderLevel);
        Stock updatedStock = stockRepository.save(stock);
        return convertToDto(updatedStock);
    }

    @Transactional
    public void deleteStock(Long id) {
        if (!stockRepository.existsById(id)) {
            throw new EntityNotFoundException("Stock entry not found with id " + id);
        }
        stockRepository.deleteById(id);
    }
}
