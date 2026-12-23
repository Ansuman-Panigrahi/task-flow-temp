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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private JwtService jwtService;
    @Mock
    private JwtCookieService jwtCookieService;
    @Mock
    private HttpServletResponse response;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                userRepository,
                passwordEncoder,
                jwtService,
                jwtCookieService,
                86400000L,
                "admin@taskflow.local"
        );
    }

    @Test
    void registerCreatesUserAndSetsCookie() {
        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });
        when(jwtService.generateToken(any(User.class))).thenReturn("signed-jwt");

        UserResponse result = authService.register(
                new RegisterRequest("Jane", "Jane@Example.com", "secret123"),
                response
        );

        assertThat(result.email()).isEqualTo("jane@example.com");
        assertThat(result.role()).isEqualTo(Role.USER);
        assertThat(result.provider()).isEqualTo(AuthProvider.LOCAL);
        verify(jwtCookieService).addTokenCookie(response, "signed-jwt");
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.findByEmail("jane@example.com")).thenReturn(Optional.of(new User()));

        assertThatThrownBy(() -> authService.register(
                new RegisterRequest("Jane", "jane@example.com", "secret123"),
                response
        )).isInstanceOf(BadRequestException.class);
    }

    @Test
    void loginIssuesCookieForValidCredentials() {
        User user = User.builder()
                .id(UUID.randomUUID())
                .name("Admin")
                .email("admin@taskflow.local")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .provider(AuthProvider.LOCAL)
                .providerId("admin@taskflow.local")
                .role(Role.ADMIN)
                .build();

        when(userRepository.findByEmail("admin@taskflow.local")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("admin-jwt");

        UserResponse result = authService.login(new LoginRequest("admin@taskflow.local", "Admin@123"), response);

        assertThat(result.role()).isEqualTo(Role.ADMIN);
        verify(jwtCookieService).addTokenCookie(response, "admin-jwt");
    }

    @Test
    void loginRejectsWrongPassword() {
        User user = User.builder()
                .id(UUID.randomUUID())
                .email("user@taskflow.local")
                .passwordHash(passwordEncoder.encode("User@123"))
                .role(Role.USER)
                .build();

        when(userRepository.findByEmail("user@taskflow.local")).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> authService.login(new LoginRequest("user@taskflow.local", "wrong"), response))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void issueTokenReturnsBearerOAuth2Payload() {
        User user = User.builder()
                .id(UUID.randomUUID())
                .email("admin@taskflow.local")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .build();

        when(userRepository.findByEmail("admin@taskflow.local")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("oauth2-jwt");

        OAuth2TokenResponse token = authService.issueToken("admin@taskflow.local", "Admin@123", response);

        assertThat(token.accessToken()).isEqualTo("oauth2-jwt");
        assertThat(token.tokenType()).isEqualTo("Bearer");
        assertThat(token.expiresIn()).isEqualTo(86400L);
        assertThat(token.scope()).isEqualTo("read write admin");
    }
}
