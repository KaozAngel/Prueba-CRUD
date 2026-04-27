package com.example.steriltrack.service;

import com.example.steriltrack.dto.SterilizationOrderRequest;
import com.example.steriltrack.dto.SterilizationOrderResponse;
import com.example.steriltrack.exception.ResourceNotFoundException;
import com.example.steriltrack.model.SterilizationOrder;
import com.example.steriltrack.model.SterilizationStatus;
import com.example.steriltrack.repository.SterilizationOrderRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SterilizationOrderService {
    private final SterilizationOrderRepository repository;

    public SterilizationOrderService(SterilizationOrderRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Page<SterilizationOrderResponse> search(String term, SterilizationStatus status, Pageable pageable) {
        String normalizedTerm = term == null || term.isBlank() ? null : term.trim();
        return repository.search(normalizedTerm, status, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public SterilizationOrderResponse getById(Long id) {
        return repository.findById(id).map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Orden no encontrada: " + id));
    }

    @Transactional
    public SterilizationOrderResponse create(SterilizationOrderRequest request) {
        SterilizationOrder order = new SterilizationOrder();
        applyRequest(order, request);
        return toResponse(repository.save(order));
    }

    @Transactional
    public SterilizationOrderResponse update(Long id, SterilizationOrderRequest request) {
        SterilizationOrder order = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Orden no encontrada: " + id));
        applyRequest(order, request);
        return toResponse(repository.save(order));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Orden no encontrada: " + id);
        }
        repository.deleteById(id);
    }

    private void applyRequest(SterilizationOrder order, SterilizationOrderRequest request) {
        order.setInstrumentSet(request.instrumentSet().trim());
        order.setHospitalArea(request.hospitalArea().trim());
        order.setResponsibleTechnician(request.responsibleTechnician().trim());
        order.setMethod(request.method().trim());
        order.setStatus(request.status());
        order.setPriority(request.priority());
        order.setReceivedAt(request.receivedAt());
        order.setDueAt(request.dueAt());
        order.setObservations(request.observations());
    }

    private SterilizationOrderResponse toResponse(SterilizationOrder order) {
        return new SterilizationOrderResponse(
                order.getId(),
                order.getInstrumentSet(),
                order.getHospitalArea(),
                order.getResponsibleTechnician(),
                order.getMethod(),
                order.getStatus(),
                order.getPriority(),
                order.getReceivedAt(),
                order.getDueAt(),
                order.getObservations(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }
}
