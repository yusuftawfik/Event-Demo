package com.uni.riddle.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "teams")
public class Team {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(name = "join_code", nullable = false, unique = true)
    private String joinCode;

    @Column(nullable = false)
    private int score = 0;

    /** Avatar number (1 to 8) picked on the Team Creation screen. The default lets old rows load. */
    @Column(nullable = false, columnDefinition = "integer default 1")
    private int avatar = 1;

    /** Id of the team leader: the first player to join the team (by scanning its QR code). */
    @Column(name = "leader_id")
    private Long leaderId;

    /** When the team last gained points. Used to break ties: the team that reached a score first ranks higher. */
    @Column(name = "last_scored_at")
    private Instant lastScoredAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Team() {
    }

    public Team(String name, String joinCode) {
        this.name = name;
        this.joinCode = joinCode;
    }

    public Team(String name, String joinCode, int avatar) {
        this.name = name;
        this.joinCode = joinCode;
        this.avatar = avatar;
    }

    public Long getId() { return id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getJoinCode() { return joinCode; }
    public void setJoinCode(String joinCode) { this.joinCode = joinCode; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public int getAvatar() { return avatar; }
    public void setAvatar(int avatar) { this.avatar = avatar; }

    public Long getLeaderId() { return leaderId; }
    public void setLeaderId(Long leaderId) { this.leaderId = leaderId; }

    public Instant getLastScoredAt() { return lastScoredAt; }
    public void setLastScoredAt(Instant lastScoredAt) { this.lastScoredAt = lastScoredAt; }

    public Instant getCreatedAt() { return createdAt; }
}
