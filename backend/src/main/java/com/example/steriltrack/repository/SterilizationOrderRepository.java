package com.example.steriltrack.repository;

import com.example.steriltrack.model.SterilizationOrder;
import com.example.steriltrack.model.SterilizationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SterilizationOrderRepository extends JpaRepository<SterilizationOrder, Long> {
    @Query("""
            select o from SterilizationOrder o
            where (:status is null or o.status = :status)
              and (:term is null or lower(o.instrumentSet) like lower(concat('%', :term, '%'))
                   or lower(o.hospitalArea) like lower(concat('%', :term, '%'))
                   or lower(o.responsibleTechnician) like lower(concat('%', :term, '%')))
            """)
    Page<SterilizationOrder> search(@Param("term") String term,
                                    @Param("status") SterilizationStatus status,
                                    Pageable pageable);
}
