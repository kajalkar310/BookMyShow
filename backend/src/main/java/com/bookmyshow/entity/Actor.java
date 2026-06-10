package com.bookmyshow.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "actors")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Actor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "image_url")
    private String imageUrl;

    @ManyToMany(mappedBy = "actors", fetch = FetchType.LAZY)
    @Builder.Default
    private List<Movie> movies = new ArrayList<>();
}
