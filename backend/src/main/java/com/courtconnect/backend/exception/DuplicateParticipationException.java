package com.courtconnect.backend.exception;

public class DuplicateParticipationException extends RuntimeException {

    public DuplicateParticipationException(String message) {
        super(message);
    }
}
