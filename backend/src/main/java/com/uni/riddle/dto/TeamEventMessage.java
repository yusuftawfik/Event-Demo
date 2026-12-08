package com.uni.riddle.dto;

/**
 * Payload pushed to /topic/team/{teamId}. {@code eventType} is "RIDDLE_SOLVED" or "HINT_UNLOCKED".
 */
public record TeamEventMessage(String eventType, GameStateDTO gameState, String triggeredBy) {

    public static final String RIDDLE_SOLVED = "RIDDLE_SOLVED";
    public static final String HINT_UNLOCKED = "HINT_UNLOCKED";
    /** Only used by the testing tool that restarts a team's progress. */
    public static final String PROGRESS_RESET = "PROGRESS_RESET";
}
