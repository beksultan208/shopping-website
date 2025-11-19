package com.clothesshop.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;

    // Новый метод: отправка кода верификации
    public void sendVerificationCode(String to, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Ваш код верификации - Clothes Shop");
        message.setText(
                "Здравствуйте!\n\n" +
                        "Спасибо за регистрацию в Clothes Shop.\n\n" +
                        "Ваш код верификации: " + code + "\n\n" +
                        "Код действителен в течение 5 минут.\n\n" +
                        "Если вы не регистрировались на нашем сайте, просто проигнорируйте это письмо.\n\n" +
                        "С уважением,\n" +
                        "Команда Clothes Shop"
        );

        try {
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Ошибка отправки email: " + e.getMessage());
        }
    }
}
