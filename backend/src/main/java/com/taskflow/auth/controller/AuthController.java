package com.taskflow.auth.controller;

import com.taskflow.auth.dto.LoginRequest;
import com.taskflow.auth.dto.RegisterRequest;
import com.taskflow.auth.service.AuthService;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.security.JwtCookieService;
import com.taskflow.security.UserPrincipal;
import com.taskflow.user.dto.UserResponse;
import com.taskflow.user.entity.User;
import com.taskflow.user.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Self-hosted registration, login, profile, and logout endpoints")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final JwtCookieService jwtCookieService;

    @PostMapping("/register")
    @Operation(summary = "Register a new account and issue a JWT cookie")
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request, response));
    }

    @PostMapping("/login")
    @Operation(summary = "Sign in with email and password and issue a JWT cookie")
    public ResponseEntity<UserResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        return ResponseEntity.ok(authService.login(request, response));
    }

    @GetMapping("/me")
    @Operation(summary = "Get the currently authenticated user profile and role")
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(UserResponse.from(user));
    }

    @PostMapping("/logout")
    @Operation(summary = "Clear the authentication cookie and log out")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        jwtCookieService.clearTokenCookie(response);
        return ResponseEntity.noContent().build();
    }
}
