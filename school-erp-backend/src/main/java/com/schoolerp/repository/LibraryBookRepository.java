package com.schoolerp.repository;

import com.schoolerp.entity.LibraryBook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LibraryBookRepository extends JpaRepository<LibraryBook, Long> {

    Page<LibraryBook> findByIsDeletedFalseAndTitleContainingIgnoreCase(String title, Pageable p);

    Page<LibraryBook> findByIsDeletedFalse(Pageable p);
}
