package com.supportpilot.dto.request;

import lombok.Data;

@Data
public class ResolveTicketRequest {
    private String status;
    private String resolutionNotes;
    private String customerEmail;
}
