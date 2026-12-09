
package com.example.inventorymanagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.inventorymanagement.model.CustomerRegistration;
import com.example.inventorymanagement.model.Order;
import com.example.inventorymanagement.model.Product;
import com.example.inventorymanagement.repository.CustomerRepository;
import com.example.inventorymanagement.repository.OrderRepository;
import com.example.inventorymanagement.repository.ProductRepository;

import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;
    
//    @Autowired
//    private ProductRepository productRepository;

//    @Autowired
//    private CustomerRepository custRepo;
    
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }

    public Order addOrder(Order order) {
//        Optional<CustomerRegistration> optCustomer = custRepo.findById(customerId);
//        if(order.getQuantity()<= order.getProducts())
//        {
//        	return orderRepository.save(order);
//        }
//        order.setCustomer(optCustomer.get());
    	return orderRepository.save(order);
    }
    
    
//    public Order addOrder(Order order) {
//        // Line 31 of OrderService.java is where 'orderRepository.save(order)' is likely called.
//        // Before saving, ensure the 'product' property of 'order' is valid.
//
//        if (order.getProduct() == null || order.getProduct().getProductId() == null) {
//            // If the product or product ID is missing in the incoming order object
//            throw new IllegalArgumentException("Product information (especially Product ID) is required for an order.");
//        }
//
//        // Fetch the Product from the database to ensure it's a managed entity
//        // This is crucial for avoiding 'transient value' errors.
//        Optional<Product> optionalProduct = productRepository.findById(order.getProduct().getProductId());
//
//        if (optionalProduct.isEmpty()) {
//            throw new IllegalArgumentException("Product with ID " + order.getProduct().getProductId() + " not found.");
//        }
//
//        // Set the managed Product entity on the Order object
//        order.setProduct(optionalProduct.get());
//
//        // Now, save the order. The product is no longer null or transient.
//        return orderRepository.save(order); // This is likely line 31
//    }

    public Order updateOrder(Long id, Order order) {
        return orderRepository.findById(id)
                .map(existingProduct -> {
//                    existingProduct.setCustomer().setCustomerId(order.getCustomer().getCustomerId());
//                    existingProduct.setProductId(order.getProductId());
                    existingProduct.setQuantity(order.getQuantity());
                    existingProduct.setOrderDate(order.getOrderDate());
                    existingProduct.setStatus(order.getStatus());
                    return orderRepository.save(existingProduct);
                })
                .orElse(null); // Or throw an exception
    }

    public void deleteOrder(Long id) {
    	orderRepository.deleteById(id);
    }
}