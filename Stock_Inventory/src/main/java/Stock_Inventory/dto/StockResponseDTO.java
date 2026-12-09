package Stock_Inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StockResponseDTO {
    private Long stockId;
    private Long productId; // Include product ID
    private String productName; // CRITICAL: Added product name for display
    private Integer quantity;
    private Integer reorderLevel;
}
