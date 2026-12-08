package com.uni.riddle.dto;

/** One row of the leaderboard. avatar is the team's avatar number (1 to 8). */
public record TeamScoreDTO(Long teamId, String teamName, int score, int solvedCount, int avatar) {
}
