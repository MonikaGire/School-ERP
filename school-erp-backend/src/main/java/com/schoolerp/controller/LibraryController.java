package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.dto.response.PageResponse;
import com.schoolerp.entity.BookIssue;
import com.schoolerp.entity.LibraryBook;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.BookIssueRepository;
import com.schoolerp.repository.LibraryBookRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/library")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Library")
public class LibraryController {

    private final LibraryBookRepository bookRepo;
    private final BookIssueRepository issueRepo;

    @GetMapping("/books")
    public ResponseEntity<ApiResponse<PageResponse<LibraryBook>>> listBooks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        var pageable = PageRequest.of(page, size);
        var result = (search != null && !search.isBlank())
                ? bookRepo.findByIsDeletedFalseAndTitleContainingIgnoreCase(search, pageable)
                : bookRepo.findByIsDeletedFalse(pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.of(result)));
    }

    @PostMapping("/books")
    @Transactional
    public ResponseEntity<ApiResponse<LibraryBook>> addBook(@RequestBody Map<String, Object> body) {
        LibraryBook book = LibraryBook.builder()
                .isbn(body.containsKey("isbn") ? (String) body.get("isbn") : null)
                .title(body.get("title").toString())
                .author(body.containsKey("author") ? (String) body.get("author") : null)
                .publisher(body.containsKey("publisher") ? (String) body.get("publisher") : null)
                .edition(body.containsKey("edition") ? (String) body.get("edition") : null)
                .category(body.containsKey("category") ? (String) body.get("category") : null)
                .subject(body.containsKey("subject") ? (String) body.get("subject") : null)
                .totalCopies(body.containsKey("totalCopies") && body.get("totalCopies") != null
                        ? Integer.valueOf(body.get("totalCopies").toString()) : 1)
                .availableCopies(body.containsKey("availableCopies") && body.get("availableCopies") != null
                        ? Integer.valueOf(body.get("availableCopies").toString()) : 1)
                .location(body.containsKey("location") ? (String) body.get("location") : null)
                .price(body.containsKey("price") && body.get("price") != null
                        ? new BigDecimal(body.get("price").toString()) : null)
                .purchaseDate(body.containsKey("purchaseDate") && body.get("purchaseDate") != null
                        ? LocalDate.parse(body.get("purchaseDate").toString()) : null)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Book added", bookRepo.save(book)));
    }

    @PutMapping("/books/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<LibraryBook>> updateBook(@PathVariable Long id,
                                                                @RequestBody Map<String, Object> body) {
        LibraryBook book = bookRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LibraryBook", id));
        if (body.containsKey("title")) book.setTitle(body.get("title").toString());
        if (body.containsKey("author")) book.setAuthor((String) body.get("author"));
        if (body.containsKey("publisher")) book.setPublisher((String) body.get("publisher"));
        if (body.containsKey("category")) book.setCategory((String) body.get("category"));
        if (body.containsKey("totalCopies") && body.get("totalCopies") != null)
            book.setTotalCopies(Integer.valueOf(body.get("totalCopies").toString()));
        if (body.containsKey("availableCopies") && body.get("availableCopies") != null)
            book.setAvailableCopies(Integer.valueOf(body.get("availableCopies").toString()));
        if (body.containsKey("location")) book.setLocation((String) body.get("location"));
        return ResponseEntity.ok(ApiResponse.success("Updated", bookRepo.save(book)));
    }

    @GetMapping("/issues")
    public ResponseEntity<ApiResponse<List<BookIssue>>> listIssues(
            @RequestParam(required = false) String status) {
        List<BookIssue> issues;
        if (status != null) {
            issues = issueRepo.findByStatusAndIsDeletedFalse(BookIssue.IssueStatus.valueOf(status));
        } else {
            issues = issueRepo.findAll().stream().filter(i -> !i.isDeleted()).toList();
        }
        return ResponseEntity.ok(ApiResponse.success(issues));
    }

    @PostMapping("/issues")
    @Transactional
    public ResponseEntity<ApiResponse<BookIssue>> issueBook(@RequestBody Map<String, Object> body) {
        Long bookId = Long.valueOf(body.get("bookId").toString());
        LibraryBook book = bookRepo.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("LibraryBook", bookId));

        if (book.getAvailableCopies() <= 0)
            throw new BadRequestException("No copies available for this book");

        BookIssue issue = BookIssue.builder()
                .book(book)
                .borrowerType(BookIssue.BorrowerType.valueOf(body.get("borrowerType").toString()))
                .borrowerId(Long.valueOf(body.get("borrowerId").toString()))
                .issueDate(body.containsKey("issueDate") && body.get("issueDate") != null
                        ? LocalDate.parse(body.get("issueDate").toString()) : LocalDate.now())
                .dueDate(body.containsKey("dueDate") && body.get("dueDate") != null
                        ? LocalDate.parse(body.get("dueDate").toString()) : null)
                .status(BookIssue.IssueStatus.ISSUED)
                .build();

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepo.save(book);
        return ResponseEntity.ok(ApiResponse.success("Book issued", issueRepo.save(issue)));
    }

    @PutMapping("/issues/{id}/return")
    @Transactional
    public ResponseEntity<ApiResponse<BookIssue>> returnBook(@PathVariable Long id,
                                                              @RequestBody(required = false) Map<String, Object> body) {
        BookIssue issue = issueRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BookIssue", id));

        LocalDate returnDate = (body != null && body.containsKey("returnDate") && body.get("returnDate") != null)
                ? LocalDate.parse(body.get("returnDate").toString()) : LocalDate.now();
        issue.setReturnDate(returnDate);
        issue.setStatus(BookIssue.IssueStatus.RETURNED);

        // Calculate fine: 1 per day overdue
        if (issue.getDueDate() != null && returnDate.isAfter(issue.getDueDate())) {
            long overdueDays = ChronoUnit.DAYS.between(issue.getDueDate(), returnDate);
            issue.setFineAmount(BigDecimal.valueOf(overdueDays));
        }

        // Restore available copies
        LibraryBook book = issue.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepo.save(book);

        return ResponseEntity.ok(ApiResponse.success("Book returned", issueRepo.save(issue)));
    }

    @GetMapping("/overdue")
    public ResponseEntity<ApiResponse<List<BookIssue>>> overdue() {
        LocalDate today = LocalDate.now();
        List<BookIssue> issued = issueRepo.findByStatusAndIsDeletedFalse(BookIssue.IssueStatus.ISSUED);
        List<BookIssue> overdue = issued.stream()
                .filter(i -> i.getDueDate() != null && i.getDueDate().isBefore(today))
                .toList();
        return ResponseEntity.ok(ApiResponse.success(overdue));
    }
}
