package com.taskflow.auth.controller;

import com.taskflow.auth.dto.OAuth2TokenResponse;
import com.taskflow.auth.service.AuthService;
import com.taskflow.common.exception.BadRequestException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/oauth2")
@RequiredArgsConstructor
@Tag(name = "OAuth2 Token Server", description = "Self-hosted OAuth2 token endpoint issuing Bearer JWTs")
public class OAuth2TokenController {

    private final AuthService authService;

    @PostMapping(value = "/token", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    @Operation(summary = "Exchange user credentials for an OAuth2 Bearer access token")
    public ResponseEntity<OAuth2TokenResponse> token(
            @RequestParam("grant_type") String grantType,
            @RequestParam("username") String username,
            @RequestParam("password") String password,
            HttpServletResponse response
    ) {
        if (!"password".equalsIgnoreCase(grantType)) {
            throw new BadRequestException("Unsupported grant_type. Use 'password'.");
        }
        return ResponseEntity.ok(authService.issueToken(username, password, response));
    }
}
