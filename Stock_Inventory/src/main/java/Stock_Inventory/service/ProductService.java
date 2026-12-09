package Stock_Inventory.service;

import Stock_Inventory.dto.ProductCreateRequest;
import Stock_Inventory.dto.ProductUpdateRequest;
import Stock_Inventory.exception.EntityNotFoundException;
import Stock_Inventory.dto.ProductQuantityUpdateRequest;
import Stock_Inventory.dto.ProductResponseDTO;
import Stock_Inventory.model.Product;
import Stock_Inventory.model.Stock;
import Stock_Inventory.repository.ProductRepository;
import Stock_Inventory.repository.StockRepository;
import Stock_Inventory.repository.OrderItemRepository; // <-- NEW: Import OrderItemRepository
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private OrderItemRepository orderItemRepository; // <-- NEW: Inject OrderItemRepository

    // Helper method to convert Product entity + Stock to ProductResponseDTO
    private ProductResponseDTO convertToDto(Product product) {
        ProductResponseDTO dto = new ProductResponseDTO();
        dto.setProductId(product.getProductId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());

        // Populate stockLevel and reorderLevel from the associated Stock entity
        stockRepository.findByProduct_ProductId(product.getProductId())
                .ifPresentOrElse(stock -> {
                    dto.setStockLevel(stock.getQuantity());
                    dto.setReorderLevel(stock.getReorderLevel());
                }, () -> {
                    // Fallback if no stock entry found (should ideally not happen after creation)
                    dto.setStockLevel(0);
                    dto.setReorderLevel(0);
                });
        return dto;
    }

    public ProductResponseDTO createProduct(ProductCreateRequest request) {
        // Check if product with same name already exists
        if (productRepository.findByName(request.getName()).isPresent()) {
            throw new EntityNotFoundException("Product with name '" + request.getName() + "' already exists.");
        }

        Product product = new Product();
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());

        Product savedProduct = productRepository.save(product);

        // Ensure a stock entry is created for the new product
        // This implicitly assumes one-to-one relationship between product and stock
        // and that stock creation is handled here.
        Stock stock = new Stock();
        stock.setProduct(savedProduct); // Link stock to the newly saved product
        stock.setQuantity(request.getInitialStockLevel());
        // Set a default reorder level or get it from the request if your DTO has it
        stock.setReorderLevel(5); // Default reorder level
        stockRepository.save(stock);

        return convertToDto(savedProduct);
    }

    public List<ProductResponseDTO> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public Optional<ProductResponseDTO> getProductById(Long id) {
        return productRepository.findById(id).map(this::convertToDto);
    }

    public ProductResponseDTO updateProduct(Long id, ProductUpdateRequest request) {
        return productRepository.findById(id).map(product -> {
            product.setName(request.getName());
            product.setDescription(request.getDescription());
            product.setPrice(request.getPrice());

            Product updatedProduct = productRepository.save(product);
            return convertToDto(updatedProduct);
        }).orElseThrow(() -> new EntityNotFoundException("Product not found with id " + id));
    }

    public ProductResponseDTO updateProductQuantity(Long productId, ProductQuantityUpdateRequest request) {
        return productRepository.findById(productId).map(product -> {
            Stock stock = stockRepository.findByProduct_ProductId(productId)
                    .orElseThrow(() -> new EntityNotFoundException("Stock entry not found for product id " + productId));

            int newQuantity = stock.getQuantity() + request.getQuantityChange();
            if (newQuantity < 0) {
                throw new IllegalArgumentException("Stock quantity cannot be negative for product: " + product.getName() + ". Attempted change: " + request.getQuantityChange() + ", Current stock: " + stock.getQuantity());
            }
            stock.setQuantity(newQuantity);
            stockRepository.save(stock);

            return convertToDto(product);
        }).orElseThrow(() -> new EntityNotFoundException("Product not found with id " + productId));
    }

    // --- MODIFIED: deleteProduct method ---
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Product not found with id " + id));

        // CRITICAL CHECK: Prevent deletion if the product is part of any order items
        if (orderItemRepository.existsByProduct(product)) {
            throw new EntityNotFoundException("Cannot delete product '" + product.getName() + "' (ID: " + id + ") as it is associated with existing orders. Please remove it from all orders first or consider marking it as inactive.");
        }

        // If the product is not in any order, proceed with deletion.
        // The associated stock entry will be automatically deleted due to cascade settings in Product entity.
        productRepository.delete(product);
    }
}
