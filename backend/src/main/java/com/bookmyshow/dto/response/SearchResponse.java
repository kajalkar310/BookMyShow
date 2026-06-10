package com.bookmyshow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SearchResponse {
    private List<SearchResultItem> results;
    private Integer total;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SearchResultItem {
        private String type;
        private Long id;
        private String title;
        private String subtitle;
        private String imageUrl;
    }
}
