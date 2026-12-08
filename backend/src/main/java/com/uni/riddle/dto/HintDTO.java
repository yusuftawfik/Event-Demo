package com.uni.riddle.dto;

import java.time.Instant;

/**
 * A hint as seen by one team. Hints unlock on a countdown that starts when the team starts
 * the riddle. Nothing is bought with points.
 *
 * <p>Anti-cheat: {@code hintText} is {@code null} until the countdown has finished
 * ({@code unlocked} is true). {@code unlocksAt} is always sent so the app can show the countdown.
 */
public record HintDTO(
        Long id,
        int hintOrder,
        Instant unlocksAt,
        boolean unlocked,
        String hintText) {
}
