package com.schoolerp.config;

import com.schoolerp.entity.User;
import com.schoolerp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String DEFAULT_PASSWORD = "Admin@123";

    @Override
    public void run(ApplicationArguments args) {
        userRepository.findByUsername("superadmin").ifPresentOrElse(
            existing -> {
                if (!passwordEncoder.matches(DEFAULT_PASSWORD, existing.getPasswordHash())) {
                    existing.setPasswordHash(passwordEncoder.encode(DEFAULT_PASSWORD));
                    userRepository.save(existing);
                    log.info("Super admin password reset to default");
                }
            },
            () -> {
                User admin = User.builder()
                        .username("superadmin")
                        .email("admin@school.edu")
                        .passwordHash(passwordEncoder.encode(DEFAULT_PASSWORD))
                        .role(User.Role.SUPER_ADMIN)
                        .isActive(true)
                        .build();
                userRepository.save(admin);
                log.info("Default super admin created — username: superadmin, password: {}", DEFAULT_PASSWORD);
            }
        );
    }
}
