package com.example.steriltrack.controller;

import com.example.steriltrack.dto.SterilizationOrderRequest;
import com.example.steriltrack.dto.SterilizationOrderResponse;
import com.example.steriltrack.model.SterilizationStatus;
import com.example.steriltrack.service.SterilizationOrderService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:8081"})
public class SterilizationOrderController {
    private final SterilizationOrderService service;

    public SterilizationOrderController(SterilizationOrderService service) {
        this.service = service;
    }

    @GetMapping
    public Page<SterilizationOrderResponse> search(
            @RequestParam(required = false) String term,
            @RequestParam(required = false) SterilizationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "priority", "receivedAt"));
        return service.search(term, status, pageable);
    }

    @GetMapping("/{id}")
    public SterilizationOrderResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<SterilizationOrderResponse> create(@Valid @RequestBody SterilizationOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public SterilizationOrderResponse update(@PathVariable Long id, @Valid @RequestBody SterilizationOrderRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
