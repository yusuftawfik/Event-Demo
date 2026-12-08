package com.uni.riddle.controller;

import com.uni.riddle.config.PlayerPrincipal;
import com.uni.riddle.dto.TeamDetailsDTO;
import com.uni.riddle.service.TeamService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/team")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    /** Team Info screen: banner details and members of the logged-in player's team. */
    @GetMapping
    public TeamDetailsDTO details(@AuthenticationPrincipal PlayerPrincipal principal) {
        return teamService.getTeamDetails(principal);
    }
}
