package com.uni.riddle.service;

import com.uni.riddle.model.Riddle;
import org.springframework.stereotype.Service;

/**
 * The ONE place that decides how many points a solved riddle is worth.
 *
 * <p>Right now it is simple: every riddle gives its own points. Later this is where the
 * "points depend on how many hints the team waited for" formula (and eventually Elo) goes.
 * Nothing else in the game needs to change when this is replaced.
 */
@Service
public class ScoringService {

    /**
     * @param riddle        the riddle that was just solved
     * @param hintsUnlocked how many of its hints had already unlocked (by countdown) when it was solved
     * @return the points to add to the team's score
     */
    public int pointsForSolve(Riddle riddle, int hintsUnlocked) {
        return riddle.getPoints();
    }
}
