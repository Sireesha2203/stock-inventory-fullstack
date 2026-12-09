package com.example.inventorymanagement.service;

import java.util.List;
import java.util.Optional;
 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.inventorymanagement.model.Supplier;
import com.example.inventorymanagement.repository.SupplierRepository;

@Service
public class SupplierService {
	@Autowired
    private SupplierRepository supplierRepository;
	

    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }
 
    public Optional<Supplier> getSupplierById(Long id) {
        return supplierRepository.findById(id);
    }
 
    public Supplier addSupplier(Supplier supplier) {
        return supplierRepository.save(supplier);
    }
 
    public Supplier updateSupplier(Long id, Supplier supplier) {
        return supplierRepository.findById(id)
                .map(existingProduct -> {
                    existingProduct.setName(supplier.getName());
                    existingProduct.setContactInfo(supplier.getContactInfo());
                    existingProduct.setProductsSupplied(supplier.getProductsSupplied());
                    existingProduct.setQuantity(supplier.getQuantity());
                    return supplierRepository.save(existingProduct);
                })
                .orElse(null); 
    }
 
    public void deleteSupplier(Long id) {
    	supplierRepository.deleteById(id);
    }
}