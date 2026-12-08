package com.uni.riddle.service;

import com.uni.riddle.config.PlayerPrincipal;
import com.uni.riddle.model.Player;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

@Service
public class JwtService {

    private static final String CLAIM_PLAYER_ID = "playerId";
    private static final String CLAIM_TEAM_ID = "teamId";
    private static final String CLAIM_NICKNAME = "nickname";

    private final SecretKey key;
    private final Duration expiration;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-hours}") long expirationHours) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("app.jwt.secret must be at least 32 characters long");
        }
        this.key = Keys.hmacShaKeyFor(bytes);
        this.expiration = Duration.ofHours(expirationHours);
    }

    public String generateToken(Player player) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(player.getId()))
                .claim(CLAIM_PLAYER_ID, player.getId())
                .claim(CLAIM_TEAM_ID, player.getTeam().getId())
                .claim(CLAIM_NICKNAME, player.getNickname())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(expiration)))
                .signWith(key)
                .compact();
    }

    /** Returns the principal for a valid, unexpired token, or empty if it is invalid in any way. */
    public Optional<PlayerPrincipal> parse(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            Number playerId = claims.get(CLAIM_PLAYER_ID, Number.class);
            Number teamId = claims.get(CLAIM_TEAM_ID, Number.class);
            String nickname = claims.get(CLAIM_NICKNAME, String.class);
            if (playerId == null || teamId == null || nickname == null) {
                return Optional.empty();
            }
            return Optional.of(new PlayerPrincipal(playerId.longValue(), teamId.longValue(), nickname));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
