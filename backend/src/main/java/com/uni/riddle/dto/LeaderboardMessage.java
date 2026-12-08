package com.uni.riddle.dto;

import java.util.List;

/** Payload pushed to /topic/leaderboard: {@code { rankings: TeamScoreDTO[] }}. */
public record LeaderboardMessage(List<TeamScoreDTO> rankings) {
}
