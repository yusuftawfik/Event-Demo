package com.uni.riddle.dto;

/**
 * Response of POST /api/auth/join.
 * Contains only public identity data plus the JWT.
 */
public record JoinResponse(String token, PlayerInfo player, TeamInfo team) {

    /** leader is true for the first person who scanned the team's QR code. */
    public record PlayerInfo(Long id, String nickname, boolean leader) {
    }

    /** avatar is the team's avatar number (1 to 8); joinCode is the code inside the team's QR code. */
    public record TeamInfo(Long id, String name, int score, int avatar, String joinCode) {
    }
}
