package com.taskflow.security;

import com.taskflow.user.entity.AuthProvider;
import com.taskflow.user.entity.Role;
import com.taskflow.user.entity.User;
import com.taskflow.user.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

@Component
@Slf4j
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final JwtCookieService jwtCookieService;
    private final String frontendUrl;
    private final Set<String> adminEmails;

    public OAuth2AuthenticationSuccessHandler(
            UserRepository userRepository,
            JwtService jwtService,
            JwtCookieService jwtCookieService,
            @Value("${app.frontend-url}") String frontendUrl,
            @Value("${app.admin-emails:}") String adminEmailsRaw
    ) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.jwtCookieService = jwtCookieService;
        this.frontendUrl = frontendUrl;
        this.adminEmails = Arrays.stream(adminEmailsRaw.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toSet());
    }

    @Override
    @Transactional
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {
        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();

        String providerId = oauthUser.getAttribute("sub");
        String email = oauthUser.getAttribute("email");
        String name = oauthUser.getAttribute("name");
        String picture = oauthUser.getAttribute("picture");

        if (email == null || providerId == null) {
            log.warn("OAuth2 login missing required attributes (email/sub)");
            getRedirectStrategy().sendRedirect(request, response, frontendUrl + "/login?error=missing_profile");
            return;
        }

        String normalizedEmail = email.toLowerCase();
        boolean isConfiguredAdmin = adminEmails.contains(normalizedEmail);

        User user = userRepository
                .findByProviderAndProviderId(AuthProvider.GOOGLE, providerId)
                .or(() -> userRepository.findByEmail(normalizedEmail))
                .map(existing -> {
                    existing.setName(name != null ? name : existing.getName());
                    existing.setPicture(picture);
                    existing.setEmail(normalizedEmail);
                    if (isConfiguredAdmin) {
                        existing.setRole(Role.ADMIN);
                    }
                    return existing;
                })
                .orElseGet(() -> User.builder()
                        .email(normalizedEmail)
                        .name(name != null ? name : normalizedEmail)
                        .picture(picture)
                        .provider(AuthProvider.GOOGLE)
                        .providerId(providerId)
                        .role(isConfiguredAdmin ? Role.ADMIN : Role.USER)
                        .build());

        User saved = userRepository.save(user);

        String jwt = jwtService.generateToken(saved);
        jwtCookieService.addTokenCookie(response, jwt);

        // Never place JWTs in query parameters. Frontend calls /api/v1/auth/me using the HttpOnly cookie.
        getRedirectStrategy().sendRedirect(request, response, frontendUrl + "/oauth2/callback");
    }
}
