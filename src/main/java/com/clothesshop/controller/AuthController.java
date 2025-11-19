package com.clothesshop.controller;

import com.clothesshop.model.User;
import com.clothesshop.service.AuthService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            String result = authService.register(user);
            return ResponseEntity.ok(new MessageResponse(result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            String token = authService.login(request.getEmail(), request.getPassword());
            return ResponseEntity.ok(new TokenResponse(token));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    // Новый endpoint: верификация по коду
    @PostMapping("/verify")
    public ResponseEntity<?> verifyEmail(@RequestBody VerifyRequest request) {
        try {
            String result = authService.verifyEmail(request.getEmail(), request.getCode());
            return ResponseEntity.ok(new MessageResponse(result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    // Новый endpoint: повторная отправка кода
    @PostMapping("/resend-code")
    public ResponseEntity<?> resendCode(@RequestBody ResendRequest request) {
        try {
            String result = authService.resendVerificationCode(request.getEmail());
            return ResponseEntity.ok(new MessageResponse(result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @Data
    static class LoginRequest {
        private String email;
        private String password;
    }

    @Data
    static class VerifyRequest {
        private String email;
        private String code;
    }

    @Data
    static class ResendRequest {
        private String email;
    }

    @Data
    @RequiredArgsConstructor
    static class TokenResponse {
        private final String token;
    }

    @Data
    @RequiredArgsConstructor
    static class MessageResponse {
        private final String message;
    }
}