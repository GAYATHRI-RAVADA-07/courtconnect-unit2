package com.courtconnect.backend.exception;

public class MatchTimeConflictException extends RuntimeException{

    public MatchTimeConflictException(String message) {
        super(message);
    }
}
