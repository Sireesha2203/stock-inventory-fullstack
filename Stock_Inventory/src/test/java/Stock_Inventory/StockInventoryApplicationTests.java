
package Stock_Inventory;

import Stock_Inventory.dto.SupplierRequest;
import Stock_Inventory.exception.EntityNotFoundException;
import Stock_Inventory.model.Supplier;
import Stock_Inventory.repository.SupplierRepository;
import Stock_Inventory.service.SupplierService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean; // Use MockBean for integration tests

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@SpringBootTest // Loads the full Spring application context
class StockInventoryApplicationTests {

   
    @MockBean // This mock replaces the real SupplierRepository bean in the context
    private SupplierRepository supplierRepository;

    @Autowired // This will inject the actual SupplierService bean created by Spring
    private SupplierService supplierService;


    // --- Common Test Data ---
    private Supplier supplier1;
    private Supplier supplier2;
    private SupplierRequest supplierRequest;
    private SupplierRequest updateRequest;

    @BeforeEach
    void setUp() {
        // Initialize common objects before each test
        supplier1 = new Supplier(1L, "Supplier A", "contactA@example.com", "Electronics");
        supplier2 = new Supplier(2L, "Supplier B", "contactB@example.com", "Hardware");
        supplierRequest = new SupplierRequest("New Supplier", "new@example.com", "Tools");
        updateRequest = new SupplierRequest("Supplier A Updated", "updated@example.com", "New Products");



        // Reset mocks before each test to ensure test isolation
        reset(supplierRepository);
    }

    @Test
    void contextLoads() {
        // Simple test to ensure the Spring context loads successfully
        assertNotNull(supplierService);
    }

    
    //SupplierService Tests

    @Test
    void service_createSupplier_Success() {
        when(supplierRepository.save(any(Supplier.class))).thenReturn(supplier1);

        Supplier createdSupplier = supplierService.createSupplier(supplierRequest);

        assertNotNull(createdSupplier);
        assertEquals(supplier1.getName(), createdSupplier.getName());
        verify(supplierRepository, times(1)).save(any(Supplier.class));
    }

    @Test
    void service_getAllSuppliers_ReturnsListOfSuppliers() {
        when(supplierRepository.findAll()).thenReturn(Arrays.asList(supplier1, supplier2));

        List<Supplier> suppliers = supplierService.getAllSuppliers();

        assertNotNull(suppliers);
        assertEquals(2, suppliers.size());
        verify(supplierRepository, times(1)).findAll();
    }

    @Test
    void service_getSupplierById_Found() {
        when(supplierRepository.findById(1L)).thenReturn(Optional.of(supplier1));

        Optional<Supplier> foundSupplier = supplierService.getSupplierById(1L);

        assertTrue(foundSupplier.isPresent());
        assertEquals(supplier1.getName(), foundSupplier.get().getName());
        verify(supplierRepository, times(1)).findById(1L);
    }

    @Test
    void service_getSupplierById_NotFound() {
        when(supplierRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<Supplier> foundSupplier = supplierService.getSupplierById(99L);

        assertFalse(foundSupplier.isPresent());
        verify(supplierRepository, times(1)).findById(99L);
    }

    @Test
    void service_updateSupplier_Success() {
        Supplier updatedSupplier = new Supplier(1L, "Supplier A Updated", "updated@example.com", "New Products");

        when(supplierRepository.findById(1L)).thenReturn(Optional.of(supplier1));
        when(supplierRepository.save(any(Supplier.class))).thenReturn(updatedSupplier);

        Supplier result = supplierService.updateSupplier(1L, updateRequest);

        assertNotNull(result);
        assertEquals(updatedSupplier.getName(), result.getName());
        verify(supplierRepository, times(1)).findById(1L);
        verify(supplierRepository, times(1)).save(any(Supplier.class));
    }

    @Test
    void service_updateSupplier_NotFound_ThrowsEntityNotFoundException() {
        when(supplierRepository.findById(99L)).thenReturn(Optional.empty());

        Exception exception = assertThrows(EntityNotFoundException.class, () -> {
            supplierService.updateSupplier(99L, updateRequest);
        });

        assertEquals("Supplier not found with id 99", exception.getMessage());
        verify(supplierRepository, times(1)).findById(99L);
        verify(supplierRepository, never()).save(any(Supplier.class));
    }

    @Test
    void service_deleteSupplier_Success() {
        when(supplierRepository.existsById(1L)).thenReturn(true);
        doNothing().when(supplierRepository).deleteById(1L);

        assertDoesNotThrow(() -> supplierService.deleteSupplier(1L));

        verify(supplierRepository, times(1)).existsById(1L);
        verify(supplierRepository, times(1)).deleteById(1L);
    }

    @Test
    void service_deleteSupplier_NotFound_ThrowsEntityNotFoundException() {
        when(supplierRepository.existsById(99L)).thenReturn(false);

        Exception exception = assertThrows(EntityNotFoundException.class, () -> {
            supplierService.deleteSupplier(99L);
        });

        assertEquals("Supplier not found with id 99", exception.getMessage());
        verify(supplierRepository, times(1)).existsById(99L);
        verify(supplierRepository, never()).deleteById(anyLong());
    }

}