package com.schoolerp.repository;

import com.schoolerp.entity.BookIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookIssueRepository extends JpaRepository<BookIssue, Long> {

    List<BookIssue> findByStatusAndIsDeletedFalse(BookIssue.IssueStatus status);

    List<BookIssue> findByBorrowerTypeAndBorrowerIdAndIsDeletedFalse(BookIssue.BorrowerType type, Long id);
}
