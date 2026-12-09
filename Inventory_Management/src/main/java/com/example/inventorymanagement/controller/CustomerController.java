
package com.example.inventorymanagement.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.inventorymanagement.model.CustomerRegistration;
import com.example.inventorymanagement.service.CustomerService;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @GetMapping
    public ResponseEntity<List<CustomerRegistration>> getAllCustomer() {
        return new ResponseEntity<>(customerService.getAllCustomers(), HttpStatus.OK);
    }
    

    @GetMapping("/{id}")
    public ResponseEntity<CustomerRegistration> getCustomerById(@PathVariable Long id) {
        Optional<CustomerRegistration> customerOptional = customerService.getCustomerById(id); // Renamed to avoid conflict

        if (customerOptional.isPresent()) {
            CustomerRegistration customer = customerOptional.get(); // Get the actual Product object
            return new ResponseEntity<>(customer, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
    
    
    @PostMapping
    public ResponseEntity<CustomerRegistration> addCustomer(@RequestBody CustomerRegistration customer) {
        CustomerRegistration savedCustomer = customerService.addCustomer(customer);
        return new ResponseEntity<>(savedCustomer, HttpStatus.CREATED);
    }

    
    @PutMapping("/{id}")
    public ResponseEntity<CustomerRegistration> updateCustomer(@PathVariable Long id, @RequestBody CustomerRegistration customer) {
        CustomerRegistration updatedProduct = customerService.updateCustomer(id, customer);
        if (updatedProduct != null) {
            return new ResponseEntity<>(updatedProduct, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}

