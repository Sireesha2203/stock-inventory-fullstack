package Stock_Inventory.service;

import Stock_Inventory.dto.OrderCreateRequest;
import Stock_Inventory.dto.OrderResponseDTO;
import Stock_Inventory.exception.EntityNotFoundException;
import Stock_Inventory.model.Customer;
import Stock_Inventory.model.Order; // Fixed import statement
import Stock_Inventory.model.OrderItem;
import Stock_Inventory.model.Product;
import Stock_Inventory.model.Stock;
import Stock_Inventory.model.OrderStatus;
import Stock_Inventory.repository.CustomerRepository;
import Stock_Inventory.repository.OrderRepository;
import Stock_Inventory.repository.ProductRepository;
import Stock_Inventory.repository.StockRepository;
//import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private StockRepository stockRepository;

    private OrderResponseDTO convertToDto(Order order) {
        OrderResponseDTO dto = new OrderResponseDTO();
        dto.setOrderId(order.getOrderId());
        dto.setOrderDate(order.getOrderDate());
        dto.setStatus(order.getStatus());
        dto.setTotalAmount(order.getTotalAmount() != null ? order.getTotalAmount() : order.calculateTotalAmount());

        if (order.getCustomer() != null) {
            dto.setCustomerId(order.getCustomer().getCustomerId());
            dto.setCustomerEmail(order.getCustomer().getEmail());
        } else {
            dto.setCustomerEmail("N/A");
        }

        if (order.getOrderItems() != null) {
            List<OrderResponseDTO.OrderItemResponseDTO> itemDtos = order.getOrderItems().stream()
                    .map(item -> {
                        OrderResponseDTO.OrderItemResponseDTO itemDto = new OrderResponseDTO.OrderItemResponseDTO();
                        itemDto.setId(item.getOrderItemId());
                        itemDto.setQuantity(item.getQuantity());
                        itemDto.setPriceAtOrder(item.getPriceAtOrder());

                        if (item.getProduct() != null) {
                            itemDto.setProductId(item.getProduct().getProductId());
                            itemDto.setProductName(item.getProduct().getName());
                        } else {
                            itemDto.setProductName("Unknown Product");
                        }
                        return itemDto;
                    })
                    .collect(Collectors.toList());
            dto.setOrderItems(itemDtos);
        } else {
            dto.setOrderItems(new ArrayList<>());
        }
        return dto;
    }

    public OrderResponseDTO createOrder(OrderCreateRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new EntityNotFoundException("Customer not found with id: " + request.getCustomerId()));

        Order order = new Order();
        order.setCustomer(customer);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(OrderStatus.PENDING);

        List<OrderItem> orderItems = new ArrayList<>();
        double totalOrderAmount = 0.0;

        // Corrected type for itemRequest to explicitly use the nested DTO
        for (OrderCreateRequest.OrderItemRequest itemRequest : request.getOrderItems()) {
            // Corrected to use getter methods for OrderItemRequest
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + itemRequest.getProductId()));

            Stock stock = stockRepository.findByProduct_ProductId(itemRequest.getProductId())
                    .orElseThrow(() -> new EntityNotFoundException("Stock entry not found for product ID: " + itemRequest.getProductId()));

            // Corrected to use getter methods for OrderItemRequest
            if (stock.getQuantity() < itemRequest.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock for product: " + product.getName() + ". Available: " + stock.getQuantity() + ", Requested: " + itemRequest.getQuantity());
            }

            stock.setQuantity(stock.getQuantity() - itemRequest.getQuantity());
            stockRepository.save(stock);

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            // Corrected to use getter methods for OrderItemRequest
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPriceAtOrder(product.getPrice());
            orderItem.setOrder(order);
            orderItems.add(orderItem);

            totalOrderAmount += product.getPrice() * itemRequest.getQuantity();
        }

        order.setOrderItems(orderItems);
        order.setTotalAmount(totalOrderAmount);

        Order savedOrder = orderRepository.save(order);
        return convertToDto(savedOrder);
    }

    public List<OrderResponseDTO> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public Optional<OrderResponseDTO> getOrderById(Long id) {
        return orderRepository.findById(id).map(this::convertToDto);
    }

    public OrderResponseDTO updateOrderStatus(Long id, OrderStatus newStatus) {
        return orderRepository.findById(id).map(order -> {
            order.setStatus(newStatus);
            Order updatedOrder = orderRepository.save(order);
            return convertToDto(updatedOrder);
        }).orElseThrow(() -> new EntityNotFoundException("Order not found with id " + id));
    }

    // NEWLY MODIFIED updateOrder method to fix orphan removal issue
    public OrderResponseDTO updateOrder(Long id, OrderCreateRequest request) {
        Order existingOrder = orderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Order not found with id: " + id));

        // Update customer if ID is different
        if (!existingOrder.getCustomer().getCustomerId().equals(request.getCustomerId())) {
             Customer newCustomer = customerRepository.findById(request.getCustomerId())
                    .orElseThrow(() -> new EntityNotFoundException("New Customer not found with id: " + request.getCustomerId()));
             existingOrder.setCustomer(newCustomer);
        }

        // --- CRUCIAL FIX FOR ORPHAN REMOVAL ---
        // 1. Create a NEW list for new order items.
        List<OrderItem> newOrderItemsList = new ArrayList<>();
        double newTotalAmount = 0.0;

        // Corrected type for itemRequest to explicitly use the nested DTO
        for (OrderCreateRequest.OrderItemRequest itemRequest : request.getOrderItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + itemRequest.getProductId()));

            // NOTE: Stock is NOT adjusted here during order item replacement/update.
            // Stock changes are primarily handled during initial order creation.
            // For robust updates involving stock, you'd need more complex logic
            // (e.g., compare old quantities with new, adjust stock accordingly).

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPriceAtOrder(product.getPrice());
            orderItem.setOrder(existingOrder); // Important: Link new item to the existing order
            newOrderItemsList.add(orderItem);

            newTotalAmount += product.getPrice() * itemRequest.getQuantity();
        }

        // 2. Clear the old collection and set the new one.
        // This effectively tells Hibernate to delete the old orphaned items and persist the new ones.
        existingOrder.getOrderItems().clear(); // This orphans the old items
        existingOrder.getOrderItems().addAll(newOrderItemsList); // Add all new items to the managed collection

        existingOrder.setTotalAmount(newTotalAmount);
        existingOrder.setOrderDate(LocalDateTime.now()); // Update order date on modification
        // If you want to update status via this PUT as well, ensure the request has a status field
        // existingOrder.setStatus(OrderStatus.valueOf(request.getStatus().toUpperCase()));


        Order updatedOrder = orderRepository.save(existingOrder);
        return convertToDto(updatedOrder);
    }

    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new EntityNotFoundException("Order not found with id " + id);
        }
        orderRepository.deleteById(id);
    }
}
