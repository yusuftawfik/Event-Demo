package com.uni.riddle.dto;

import java.util.List;

/** What the Team Info screen shows: the team banner and the list of members (leader first). */
public record TeamDetailsDTO(Long id, String name, int avatar, String joinCode, List<Member> members) {

    public record Member(Long id, String nickname, boolean leader) {
    }
}
