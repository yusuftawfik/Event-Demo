package com.uni.riddle.dto;

import com.uni.riddle.model.RiddleStatus;

import java.time.Instant;
import java.util.List;

/**
 * A riddle as seen by one team. There is deliberately no answer field at all.
 *
 * <p>Masking rules:
 * <ul>
 *   <li>{@code LOCKED}: {@code title}, {@code promptText}, {@code rewardClue}, {@code zoneImage}
 *       are {@code null} and {@code hints} is empty.</li>
 *   <li>{@code ACTIVE}: title, prompt and zone picture visible, {@code rewardClue} is {@code null}.</li>
 *   <li>{@code SOLVED}: {@code rewardClue}, {@code solvedBy} and {@code solvedAt} are visible too.</li>
 * </ul>
 *
 * <p>{@code zoneImage} is the file name of the Search Zone picture (such as "zone-1.png").
 */
public record RiddleDTO(
        Long id,
        int orderIndex,
        String title,
        String promptText,
        int points,
        RiddleStatus status,
        String rewardClue,
        String solvedBy,
        Instant solvedAt,
        String zoneImage,
        List<HintDTO> hints) {
}
