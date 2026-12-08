package com.uni.riddle.dto;

/**
 * Body of POST /api/auth/join. The team code comes from the Join Team screen;
 * nickname (the username), fullName and cicId come from the Registration screen.
 */
public record JoinRequest(String joinCode, String nickname, String fullName, String cicId) {
}
