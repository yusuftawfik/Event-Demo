package com.uni.riddle.dto;

/**
 * Result of an answer submission.
 *
 * <p>{@code rewardClue} and {@code gameState} are only populated when {@code correct} is true,
 * i.e. after the riddle has been solved, so a wrong answer never leaks anything.
 */
public record SubmitAnswerResponse(
        boolean correct,
        String message,
        int pointsAwarded,
        int teamScore,
        String rewardClue,
        GameStateDTO gameState) {

    public static SubmitAnswerResponse wrong(int teamScore) {
        return new SubmitAnswerResponse(false, "Incorrect answer, try again.", 0, teamScore, null, null);
    }

    public static SubmitAnswerResponse right(int pointsAwarded, int teamScore, String rewardClue,
                                             GameStateDTO gameState) {
        return new SubmitAnswerResponse(true, "Correct!", pointsAwarded, teamScore, rewardClue, gameState);
    }
}
