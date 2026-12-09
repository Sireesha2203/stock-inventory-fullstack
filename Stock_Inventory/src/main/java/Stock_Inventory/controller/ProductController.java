package Stock_Inventory.controller;

import Stock_Inventory.dto.ProductCreateRequest;
import Stock_Inventory.dto.ProductResponseDTO;
import Stock_Inventory.dto.ProductUpdateRequest;
import Stock_Inventory.exception.EntityNotFoundException;
import Stock_Inventory.dto.ProductQuantityUpdateRequest; // Ensure this is imported if used
import Stock_Inventory.service.ProductService;
//import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @PostMapping
    public ResponseEntity<ProductResponseDTO> createProduct(@Valid @RequestBody ProductCreateRequest request) {
        try {
            ProductResponseDTO productDTO = productService.createProduct(request);
            return new ResponseEntity<>(productDTO, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.CONFLICT); // Product with same name already exists
        }
    }

    @GetMapping
    public ResponseEntity<List<ProductResponseDTO>> getAllProducts() {
        List<ProductResponseDTO> products = productService.getAllProducts();
        return new ResponseEntity<>(products, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> getProductById(@PathVariable Long id) {
        return productService.getProductById(id)
                .map(product -> new ResponseEntity<>(product, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductUpdateRequest request) {
        try {
            ProductResponseDTO updatedProduct = productService.updateProduct(id, request);
            return ResponseEntity.ok(updatedProduct);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // If you have an endpoint for quantity update
    @PostMapping("/{productId}/quantity") // Changed to POST for quantity updates if you prefer, or keep as PUT
    public ResponseEntity<ProductResponseDTO> updateProductQuantity(
            @PathVariable Long productId,
            @Valid @RequestBody ProductQuantityUpdateRequest request) {
        try {
            ProductResponseDTO updatedProduct = productService.updateProductQuantity(productId, request);
            return ResponseEntity.ok(updatedProduct);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.BAD_REQUEST); // Quantity cannot be negative
        }
    }

    // --- MODIFIED: deleteProduct method ---
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable Long id) { // Changed return type to String for error message
        try {
            productService.deleteProduct(id);
            return new ResponseEntity<>("Product deleted successfully", HttpStatus.NO_CONTENT); // 204 No Content
        } catch (EntityNotFoundException e) {
            return new ResponseEntity<>("Product not found with ID: " + id, HttpStatus.NOT_FOUND);
        } catch (IllegalArgumentException e) {
            // This catches the exception from ProductService if the product is in orders
            return new ResponseEntity<>(e.getMessage(), HttpStatus.CONFLICT); // 409 Conflict
        } catch (Exception e) {
            System.err.println("Error deleting product: " + e.getMessage());
            return new ResponseEntity<>("Internal server error during product deletion: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
