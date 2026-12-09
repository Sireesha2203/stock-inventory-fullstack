package com.example.inventorymanagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.inventorymanagement.model.CustomerRegistration;
import com.example.inventorymanagement.model.Product;
import com.example.inventorymanagement.repository.CustomerRepository;
import com.example.inventorymanagement.repository.ProductRepository;

import java.util.List;
import java.util.Optional;


@Service
public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    public List<CustomerRegistration> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Optional<CustomerRegistration> getCustomerById(Long id) {
        return customerRepository.findById(id);
    }

    public CustomerRegistration addCustomer(CustomerRegistration customer) {
        return customerRepository.save(customer);
    }

    public CustomerRegistration updateCustomer(Long id, CustomerRegistration customer) {
        return customerRepository.findById(id)
                .map(existingProduct -> {
                	existingProduct.setEmail(customer.getEmail());
                    existingProduct.setName(customer.getName());
                    existingProduct.setPhoneNo(customer.getPhoneNo());
                    existingProduct.setPassword(customer.getPassword());
                    existingProduct.setAddress(customer.getAddress());
                    return customerRepository.save(existingProduct);
                })
                .orElse(null); // Or throw an exception
    }

    public void deleteCustomer(Long id) {
    	customerRepository.deleteById(id);
    }
}