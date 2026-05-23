package com.schoolerp.repository;

import com.schoolerp.entity.AdmissionEnquiry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdmissionEnquiryRepository extends JpaRepository<AdmissionEnquiry, Long> {

    Page<AdmissionEnquiry> findByIsDeletedFalse(Pageable p);

    Page<AdmissionEnquiry> findByStatusAndIsDeletedFalse(AdmissionEnquiry.EnquiryStatus status, Pageable p);
}
