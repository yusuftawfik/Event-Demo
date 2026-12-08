package com.uni.riddle.controller;

import com.uni.riddle.dto.JoinRequest;
import com.uni.riddle.dto.JoinResponse;
import com.uni.riddle.service.AuthService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /** Called after scanning a team's QR code and registering: team code plus registration details. */
    @PostMapping("/join")
    public JoinResponse join(@RequestBody JoinRequest request) {
        return authService.join(request);
    }
}
