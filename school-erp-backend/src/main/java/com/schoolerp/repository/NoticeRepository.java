package com.schoolerp.repository;

import com.schoolerp.entity.Notice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {

    Page<Notice> findByIsDeletedFalseOrderByCreatedAtDesc(Pageable p);

    Page<Notice> findByIsPublishedTrueAndIsDeletedFalseOrderByPublishDateDesc(Pageable p);
}
