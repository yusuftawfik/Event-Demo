package com.uni.riddle.controller;

import com.uni.riddle.config.PlayerPrincipal;
import com.uni.riddle.dto.GameStateDTO;
import com.uni.riddle.dto.TeamQrDTO;
import com.uni.riddle.service.ApiException;
import com.uni.riddle.service.GameService;
import com.uni.riddle.service.TeamService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * TESTING / ORGANIZER TOOLS. Must never be reachable during the real event.
 * They only work while app.dev-tools.enabled is true in application.yml
 * (or the DEV_TOOLS environment variable is true). When it is false, every call
 * here answers "not found" as if the endpoints did not exist.
 */
@RestController
@RequestMapping("/api/dev")
public class DevController {

    private final GameService gameService;
    private final TeamService teamService;
    private final boolean devToolsEnabled;

    public DevController(GameService gameService,
                         TeamService teamService,
                         @Value("${app.dev-tools.enabled:false}") boolean devToolsEnabled) {
        this.gameService = gameService;
        this.teamService = teamService;
        this.devToolsEnabled = devToolsEnabled;
    }

    /** Puts the caller's team back at the start: riddle 1 active, score 0. */
    @PostMapping("/reset-progress")
    public GameStateDTO resetProgress(@AuthenticationPrincipal PlayerPrincipal principal) {
        requireDevTools();
        return gameService.resetProgress(principal);
    }

    /**
     * Every team with its join code, for the QR printing page (qr-codes.html).
     * No login, because organizers print before the event. Join codes are secret, which is why
     * this only works while the dev tools are switched on.
     */
    @GetMapping("/teams")
    public List<TeamQrDTO> teamsForQr() {
        requireDevTools();
        return teamService.listTeamsForQr();
    }

    private void requireDevTools() {
        if (!devToolsEnabled) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Not found.");
        }
    }
}
