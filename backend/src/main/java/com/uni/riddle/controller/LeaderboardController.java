package com.uni.riddle.controller;

import com.uni.riddle.dto.TeamScoreDTO;
import com.uni.riddle.service.GameService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final GameService gameService;

    public LeaderboardController(GameService gameService) {
        this.gameService = gameService;
    }

    /** Teams sorted by score DESC. */
    @GetMapping
    public List<TeamScoreDTO> leaderboard() {
        return gameService.getLeaderboard();
    }
}
