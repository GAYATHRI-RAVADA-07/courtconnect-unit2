package com.courtconnect.backend.exception;

public class InvalidParticipationStatusException extends RuntimeException{

    public InvalidParticipationStatusException(String message) {
        super(message);
    }
}
