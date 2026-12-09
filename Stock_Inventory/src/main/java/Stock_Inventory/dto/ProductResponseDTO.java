package Stock_Inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponseDTO {
    private Long productId; // Explicitly using productId to match entity
    private String name;
    private String description;
    private Double price;
    private Integer stockLevel; // Include stock level for convenience
    private Integer reorderLevel; // Also include reorder level for display if needed
}
	