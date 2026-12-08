package com.uni.riddle.dto;

/** One team as needed to print its QR code: the code inside the QR is the team's join code. */
public record TeamQrDTO(Long id, String name, int avatar, String joinCode) {
}
