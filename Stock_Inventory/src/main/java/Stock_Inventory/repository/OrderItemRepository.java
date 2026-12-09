package Stock_Inventory.repository;

import Stock_Inventory.model.OrderItem;
import Stock_Inventory.model.Product; // Import Product entity
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    // Custom query method to check if any OrderItem exists for a given Product
    boolean existsByProduct(Product product);
}
