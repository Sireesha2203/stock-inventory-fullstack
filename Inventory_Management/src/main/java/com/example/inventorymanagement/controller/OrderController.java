
package com.example.inventorymanagement.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.inventorymanagement.model.CustomerRegistration;
import com.example.inventorymanagement.model.Order;
import com.example.inventorymanagement.service.OrderService;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return new ResponseEntity<>(orderService.getAllOrders(), HttpStatus.OK);
    }
    
    
    @GetMapping("/{id}")
    public ResponseEntity<Order> getProductById(@PathVariable Long id) {
        Optional<Order> orderOptional = orderService.getOrderById(id); // Renamed to avoid conflict

        if (orderOptional.isPresent()) {
            Order order = orderOptional.get(); // Get the actual Product object
            return new ResponseEntity<>(order, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
//
//    @PostMapping
//    public ResponseEntity<Order> addProduct(@RequestBody Order order) {
//        Order savedOrder = orderService.addOrder(order);
//        return new ResponseEntity<>(savedOrder, HttpStatus.CREATED);
//    }
    
    
    
    
    @PostMapping() // This maps to /api/orders
    public ResponseEntity<Order> addProduct(@RequestBody Order order) { // This is likely line 42
        try {
            Order newOrder = orderService.addOrder(order);
            return new ResponseEntity<>(newOrder, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            // Handle cases where product is not found or invalid input
            return new ResponseEntity<>(null, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            // Catch any other unexpected errors
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Order> updateOrder(@PathVariable Long id, @RequestBody Order order) {
        Order updatedOrder = orderService.updateOrder(id, order);
        if (updatedOrder != null) {
            return new ResponseEntity<>(updatedOrder, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
    	orderService.deleteOrder(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}

