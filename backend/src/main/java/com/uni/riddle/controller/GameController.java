package com.uni.riddle.controller;

import com.uni.riddle.config.PlayerPrincipal;
import com.uni.riddle.dto.GameStateDTO;
import com.uni.riddle.dto.SubmitAnswerRequest;
import com.uni.riddle.dto.SubmitAnswerResponse;
import com.uni.riddle.service.GameService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/game")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @GetMapping("/state")
    public GameStateDTO state(@AuthenticationPrincipal PlayerPrincipal principal) {
        return gameService.getState(principal);
    }

    @PostMapping("/riddles/{id}/submit")
    public SubmitAnswerResponse submit(@AuthenticationPrincipal PlayerPrincipal principal,
                                       @PathVariable("id") Long riddleId,
                                       @RequestBody SubmitAnswerRequest request) {
        return gameService.submitAnswer(principal, riddleId, request);
    }
}
