package com.example.inventorymanagement.model;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "customer") 
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerRegistration {
	 @Id
	 @GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long customerId;
	 
	@Column(name="email", unique=true, nullable=false)
	private String email;
	
	@Column(name="customer_name", nullable=false)
	private String name;
	
	@Column(name="phone_number",unique=true, nullable=false)
	private Long phoneNo;
	
	@Column(name="customer_password",unique=true, nullable=false)
	private String password;
	
	@Column(name="customer_address", nullable=false)
	private String address;
	
	//cascade = CascadeType.ALL


	@OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, orphanRemoval = true)
	@JsonIgnoreProperties({"products","customer"})
	private List<Order> orders;



}
