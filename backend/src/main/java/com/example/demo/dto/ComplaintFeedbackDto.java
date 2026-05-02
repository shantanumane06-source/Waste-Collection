package com.example.demo.dto;

import lombok.Data;

public class ComplaintFeedbackDto {

    @Data
    public static class ComplaintRequest {
        private String issueType;
        private String message;
    }

    @Data
    public static class FeedbackRequest {
        private Integer rating;
        private String message;
    }
}
