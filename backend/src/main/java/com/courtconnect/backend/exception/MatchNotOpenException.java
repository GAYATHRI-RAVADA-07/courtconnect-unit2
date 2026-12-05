package com.courtconnect.backend.exception;

public class MatchNotOpenException extends RuntimeException{

    public MatchNotOpenException(String message) {
        super(message);
    }
}
