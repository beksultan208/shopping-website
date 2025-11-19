package com.clothesshop.service;

import com.clothesshop.model.User;
import com.clothesshop.repository.UserRepository;
import com.clothesshop.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    public String register(User user) throws Exception {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new Exception("Email уже зарегистрирован");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Генерируем 6-значный код
        String code = generateVerificationCode();
        user.setVerificationCode(code);

        // Код действует 5 минут
        user.setCodeExpiresAt(LocalDateTime.now().plusMinutes(5));

        userRepository.save(user);

        // Отправляем код на email
        emailService.sendVerificationCode(user.getEmail(), code);

        return "Регистрация успешна! Проверьте вашу почту для получения кода верификации.";
    }

    public String verifyEmail(String email, String code) throws Exception {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exception("Пользователь не найден"));

        if (user.isEmailVerified()) {
            throw new Exception("Email уже подтвержден");
        }

        if (user.getVerificationCode() == null || !user.getVerificationCode().equals(code)) {
            throw new Exception("Неверный код верификации");
        }

        // Проверяем не истек ли код
        if (user.getCodeExpiresAt().isBefore(LocalDateTime.now())) {
            throw new Exception("Код верификации истек. Запросите новый код.");
        }

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        user.setCodeExpiresAt(null);
        userRepository.save(user);

        return "Email успешно подтвержден!";
    }

    public String resendVerificationCode(String email) throws Exception {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exception("Пользователь не найден"));

        if (user.isEmailVerified()) {
            throw new Exception("Email уже подтвержден");
        }

        // Генерируем новый код
        String code = generateVerificationCode();
        user.setVerificationCode(code);
        user.setCodeExpiresAt(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);

        // Отправляем новый код
        emailService.sendVerificationCode(user.getEmail(), code);

        return "Новый код верификации отправлен на вашу почту.";
    }

    public String login(String email, String password) throws Exception {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new Exception("Неверные учетные данные"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new Exception("Неверные учетные данные");
        }

        if (!user.isEmailVerified()) {
            throw new Exception("Пожалуйста, подтвердите ваш email перед входом");
        }

        return jwtUtil.generateToken(email);
    }

    // Генератор 6-значного кода
    private String generateVerificationCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000); // от 100000 до 999999
        return String.valueOf(code);
    }
}
