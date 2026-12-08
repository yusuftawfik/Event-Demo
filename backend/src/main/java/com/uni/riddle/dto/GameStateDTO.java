package com.uni.riddle.dto;

import java.time.Instant;
import java.util.List;

/**
 * Full snapshot of one team's game. Used by GET /api/game/state and embedded in team events.
 *
 * <p>{@code serverTime} is the server's clock at the moment the snapshot was built. The app
 * compares it with the phone's own clock so the hint countdowns are right even when a phone's
 * clock is wrong.
 */
public record GameStateDTO(
        Long teamId,
        String teamName,
        int score,
        int solvedCount,
        int totalRiddles,
        boolean allSolved,
        Instant serverTime,
        List<RiddleDTO> riddles,
        List<CollectedClue> collectedClues) {

    /** A reward clue the team has earned by solving a riddle. */
    public record CollectedClue(Long riddleId, int orderIndex, String title, String clue) {
    }
}
