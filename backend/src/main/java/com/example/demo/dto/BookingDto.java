package com.example.demo.dto;

import com.example.demo.entity.Booking;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class BookingDto {

    @Data
    public static class CreateRequest {
        private String wasteType;
        private String address;
        private String dateTime;
        private String subscription;
        private String payment;
    }

    @Data
    public static class Response {
        private Long id;
        private String wasteType;
        private String address;
        private LocalDateTime dateTime;
        private String status;
        private String subscription;
        private String payment;
        private BigDecimal amount;
        private String paymentStatus;
        private String collectorName;
        private String userName;
        private String razorpayOrderId;

        public static Response from(Booking b) {
            Response r = new Response();
            r.id            = b.getId();
            r.wasteType     = b.getWasteType()     != null ? b.getWasteType().name()     : null;
            r.address       = b.getAddress();
            r.dateTime      = b.getDateTime();
            r.status        = b.getStatus()        != null ? b.getStatus().name()        : null;
            r.subscription  = b.getSubscription()  != null ? b.getSubscription().name()  : null;
            r.payment       = b.getPayment()       != null ? b.getPayment().name()       : null;
            r.amount        = b.getAmount();
            r.paymentStatus = b.getPaymentStatus() != null ? b.getPaymentStatus().name() : null;
            r.collectorName = b.getCollector()     != null ? b.getCollector().getName()  : "Unassigned";
            r.userName      = b.getUser()          != null ? b.getUser().getName()       : null;
            r.razorpayOrderId = b.getRazorpayOrderId();
            return r;
        }
    }
}
