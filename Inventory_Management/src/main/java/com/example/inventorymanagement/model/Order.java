package com.example.inventorymanagement.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "orders") 
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long orderId;
    
   
    private Integer quantity;
    private LocalDate orderDate;
    private String status; // Pending, Shipped, Delivered
    
   // @JsonIgnoreProperties("customer")
    @JoinColumn(name = "customer_id", nullable = false)
    @ManyToOne(fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"email", "name", "phoneNo", "password", "address", "orders"})
    private CustomerRegistration customer;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "order_product",
        joinColumns = @JoinColumn(name = "order_id"),
        inverseJoinColumns = @JoinColumn(name = "product_id")
    )
    @JsonIgnoreProperties("orders") // <--- THIS IS THE KEY CHANGE
    private Set<Product> products;
}
