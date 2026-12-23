package com.taskflow.auth.service;

import com.taskflow.auth.dto.LoginRequest;
import com.taskflow.auth.dto.OAuth2TokenResponse;
import com.taskflow.auth.dto.RegisterRequest;
import com.taskflow.common.exception.BadRequestException;
import com.taskflow.security.JwtCookieService;
import com.taskflow.security.JwtService;
import com.taskflow.user.dto.UserResponse;
import com.taskflow.user.entity.AuthProvider;
import com.taskflow.user.entity.Role;
import com.taskflow.user.entity.User;
import com.taskflow.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JwtCookieService jwtCookieService;
    private final long expirationSeconds;
    private final Set<String> adminEmails;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            JwtCookieService jwtCookieService,
            @Value("${app.jwt.expiration-ms}") long expirationMs,
            @Value("${app.admin-emails:}") String adminEmailsRaw
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.jwtCookieService = jwtCookieService;
        this.expirationSeconds = expirationMs / 1000L;
        this.adminEmails = Arrays.stream(adminEmailsRaw.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toSet());
    }

    @Transactional
    public UserResponse register(RegisterRequest request, HttpServletResponse response) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new BadRequestException("An account with this email already exists.");
        }

        Role role = adminEmails.contains(normalizedEmail) ? Role.ADMIN : Role.USER;
        User user = User.builder()
                .name(request.name().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .provider(AuthProvider.LOCAL)
                .providerId(normalizedEmail)
                .role(role)
                .build();

        User saved = userRepository.save(user);
        String jwt = jwtService.generateToken(saved);
        jwtCookieService.addTokenCookie(response, jwt);
        return UserResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public UserResponse login(LoginRequest request, HttpServletResponse response) {
        User user = authenticate(request.email(), request.password());
        String jwt = jwtService.generateToken(user);
        jwtCookieService.addTokenCookie(response, jwt);
        return UserResponse.from(user);
    }

    @Transactional(readOnly = true)
    public OAuth2TokenResponse issueToken(String username, String password, HttpServletResponse response) {
        User user = authenticate(username, password);
        String jwt = jwtService.generateToken(user);
        jwtCookieService.addTokenCookie(response, jwt);
        String scope = user.getRole() == Role.ADMIN ? "read write admin" : "read write";
        return new OAuth2TokenResponse(jwt, "Bearer", expirationSeconds, scope);
    }

    private User authenticate(String email, String rawPassword) {
        String normalizedEmail = email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (user.getPasswordHash() == null || !passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }
        return user;
    }
}
