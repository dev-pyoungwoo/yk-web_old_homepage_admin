package com.yk.brand.exception;

public class EntityNotFoundException extends RuntimeException {

    public EntityNotFoundException() {
        super("기본 메시지 - Not Found");
    }

    public EntityNotFoundException(String message) {
        super(message);
    }
}
