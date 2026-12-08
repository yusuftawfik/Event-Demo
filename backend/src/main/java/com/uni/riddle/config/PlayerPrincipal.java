package com.uni.riddle.config;

/** The authenticated player, rebuilt from the JWT claims on every request. */
public record PlayerPrincipal(Long playerId, Long teamId, String nickname) {
}
