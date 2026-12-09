package com.example.inventorymanagement.model;

import java.util.List;
import jakarta.persistence.Id;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column; 
import jakarta.persistence.ElementCollection;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Supplier {
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long supplierId;

    @Column(name="supplier_name", nullable= false, length= 100)
    private String name;

    @Column(name= "contact_information", unique= true) 
    private Long contactInfo;

//    @ElementCollection
    @Column(name= "products_supplied", nullable= false)
    private List<String> productsSupplied;
    
//    @ElementCollection
    @Column(name = "quantity_supplied", nullable = false)
    private List<Integer> quantity; 
}