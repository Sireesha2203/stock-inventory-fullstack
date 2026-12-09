package Stock_Inventory.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.util.Set; // For one-to-many relationship with OrderItem

@Entity
@Table(name = "product")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(exclude = {"stock", "orderItems"}) // Exclude relationships to prevent infinite loops
@ToString(exclude = {"stock", "orderItems"}) // Exclude relationships to prevent infinite loops
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long productId;

    @NotBlank(message = "Product name is required")
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    private Double price;

    // --- JPA Relationships ---

    // One-to-one relationship with Stock.
    // `mappedBy = "product"`: Product is the inverse side, Stock owns the foreign key.
    // `cascade = CascadeType.ALL`: Ensures persist, merge, remove operations on Product cascade to Stock.
    // `orphanRemoval = true`: Ensures that if a Stock is disassociated from a Product, it's deleted from DB.
    // `fetch = FetchType.LAZY`: Fetch Stock only when explicitly accessed.
    @OneToOne(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Stock stock;

    // One-to-many relationship with OrderItem.
    // `mappedBy = "product"`: Product is the inverse side, OrderItem owns the foreign key.
    // `fetch = FetchType.LAZY`: Fetch OrderItems only when explicitly accessed.
    // IMPORTANT: DO NOT use CascadeType.REMOVE here as it would delete order history.
    @OneToMany(mappedBy = "product", fetch = FetchType.LAZY)
    private Set<OrderItem> orderItems; // Use Set for collections for better performance
}



//// src/main/java/Stock_Inventory/model/Product.java
//package Stock_Inventory.model;
//
//import jakarta.persistence.*;
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//import com.fasterxml.jackson.annotation.JsonIdentityInfo;
//import com.fasterxml.jackson.annotation.ObjectIdGenerators;
//
//@Entity
//@Table(name = "product")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//@JsonIdentityInfo(generator = ObjectIdGenerators.PropertyGenerator.class, property = "productId")
//public class Product {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long productId;
//
//    @Column(nullable = false)
//    private String name;
//
//    @Column(columnDefinition = "TEXT")
//    private String description;
//
//    @Column(nullable = false)
//    private Double price;
//
//    @Transient // Stock level is managed by the Stock entity but displayed with Product
//    private Integer stockLevel;
//}