package Stock_Inventory.repository;

import Stock_Inventory.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional; // Import Optional

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    // Custom query method to find a Product by its name
    Optional<Product> findByName(String name);
}
