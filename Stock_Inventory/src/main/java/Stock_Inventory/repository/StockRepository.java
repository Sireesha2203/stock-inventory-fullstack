// Example (ensure your actual file matches this or is compatible)
package Stock_Inventory.repository;

import Stock_Inventory.model.Stock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StockRepository extends JpaRepository<Stock, Long> {
    Optional<Stock> findByProduct_ProductId(Long productId);
}