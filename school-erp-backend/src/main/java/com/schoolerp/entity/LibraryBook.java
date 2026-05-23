package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "library_books")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LibraryBook extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String isbn;

    @Column(nullable = false)
    private String title;

    private String author;
    private String publisher;
    private String edition;
    private String category;
    private String subject;

    @Builder.Default
    private Integer totalCopies = 1;

    @Builder.Default
    private Integer availableCopies = 1;

    private String location;
    private BigDecimal price;
    private LocalDate purchaseDate;
}
