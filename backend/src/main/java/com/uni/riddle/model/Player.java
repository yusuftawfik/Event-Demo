package com.uni.riddle.model;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.Instant;

@Entity
@Table(name = "players")
public class Player {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Team team;

    /** The username typed on the Registration screen. */
    @Column(nullable = false)
    private String nickname;

    /** The real name typed on the Registration screen. Null for players created before this existed. */
    @Column(name = "full_name")
    private String fullName;

    /** The CIC ID typed on the Registration screen (stored upper case). Null for older players. */
    @Column(name = "cic_id")
    private String cicId;

    @Column(name = "session_token", unique = true)
    private String sessionToken;

    @Column(name = "joined_at", nullable = false, updatable = false)
    private Instant joinedAt = Instant.now();

    protected Player() {
    }

    public Player(Team team, String nickname, String sessionToken) {
        this.team = team;
        this.nickname = nickname;
        this.sessionToken = sessionToken;
    }

    public Long getId() { return id; }

    public Team getTeam() { return team; }
    public void setTeam(Team team) { this.team = team; }

    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getCicId() { return cicId; }
    public void setCicId(String cicId) { this.cicId = cicId; }

    public String getSessionToken() { return sessionToken; }
    public void setSessionToken(String sessionToken) { this.sessionToken = sessionToken; }

    public Instant getJoinedAt() { return joinedAt; }
}
