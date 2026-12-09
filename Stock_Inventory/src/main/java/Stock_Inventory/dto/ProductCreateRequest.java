package Stock_Inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Min; // Use @Min for initial stock level
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductCreateRequest {
    @NotBlank(message = "Product name cannot be blank")
    private String name;

    private String description;

    @NotNull(message = "Product price cannot be null")
    @Positive(message = "Product price must be positive")
    private Double price;

    @NotNull(message = "Initial stock level is required")
    @Min(value = 0, message = "Initial stock level must be non-negative") // Changed validation to @Min
    private Integer initialStockLevel; // <--- THIS IS THE CRITICAL CHANGE: Renamed to match frontend
}
