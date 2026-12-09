package Stock_Inventory.controller;

import Stock_Inventory.dto.StockAddRequest;
import Stock_Inventory.dto.StockUpdateRequest;
import Stock_Inventory.dto.StockResponseDTO;
import Stock_Inventory.service.StockService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stocks")
@Validated
public class StockController {

    @Autowired
    private StockService stockService;

    @PostMapping
    public ResponseEntity<StockResponseDTO> createStock(@Valid @RequestBody StockAddRequest request) {
        try {
            StockResponseDTO stockDTO = stockService.createStock(request);
            return new ResponseEntity<>(stockDTO, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>(null, HttpStatus.CONFLICT);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return new ResponseEntity<>(null, HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping
    public ResponseEntity<List<StockResponseDTO>> getAllStocks() {
        List<StockResponseDTO> stocks = stockService.getAllStocks();
        return new ResponseEntity<>(stocks, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockResponseDTO> getStockById(@PathVariable Long id) {
        return stockService.getStockById(id)
                .map(stock -> new ResponseEntity<>(stock, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<StockResponseDTO> getStockByProductId(@PathVariable Long productId) {
        return stockService.getStockByProductId(productId)
                .map(stock -> new ResponseEntity<>(stock, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/product/{productId}/quantity")
    public ResponseEntity<StockResponseDTO> updateStockQuantity(
            @PathVariable Long productId,
            @RequestParam @Min(value = 0, message = "Quantity cannot be negative") Integer newQuantity) {
        try {
            StockResponseDTO updatedStockDTO = stockService.updateStockQuantity(productId, newQuantity);
            return ResponseEntity.ok(updatedStockDTO);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/product/{productId}/reorder-level")
    public ResponseEntity<StockResponseDTO> updateReorderLevel(
            @PathVariable Long productId,
            @RequestParam @Min(value = 0, message = "Reorder level cannot be negative") Integer newReorderLevel) {
        try {
            StockResponseDTO updatedStockDTO = stockService.updateReorderLevel(productId, newReorderLevel);
            return ResponseEntity.ok(updatedStockDTO);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStock(@PathVariable Long id) {
        try {
            stockService.deleteStock(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}
