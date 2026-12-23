package com.taskflow.auth.controller;

import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.security.JwtCookieService;
import com.taskflow.security.UserPrincipal;
import com.taskflow.user.dto.UserResponse;
import com.taskflow.user.entity.User;
import com.taskflow.user.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Current user profile and logout endpoints")
public class AuthController {

    private final UserRepository userRepository;
    private final JwtCookieService jwtCookieService;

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
