package com.uni.riddle.model;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.Instant;

@Entity
@Table(
        name = "team_progress",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_team_progress_team_riddle",
                columnNames = {"team_id", "riddle_id"}))
public class TeamProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Team team;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "riddle_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Riddle riddle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private RiddleStatus status = RiddleStatus.LOCKED;

    @Column(name = "solved_at")
    private Instant solvedAt;

    /** FK to players. Intentionally no ON DELETE CASCADE. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "solved_by")
    private Player solvedBy;

    /**
     * When this riddle became the team's current riddle. The hint countdowns run from this moment,
     * separately for every riddle and every team.
     */
    @Column(name = "activated_at")
    private Instant activatedAt;

    protected TeamProgress() {
    }

    public TeamProgress(Team team, Riddle riddle, RiddleStatus status) {
        this.team = team;
        this.riddle = riddle;
        this.status = status;
    }

    public Long getId() { return id; }

    public Team getTeam() { return team; }
    public void setTeam(Team team) { this.team = team; }

    public Riddle getRiddle() { return riddle; }
    public void setRiddle(Riddle riddle) { this.riddle = riddle; }

    public RiddleStatus getStatus() { return status; }
    public void setStatus(RiddleStatus status) { this.status = status; }

    public Instant getSolvedAt() { return solvedAt; }
    public void setSolvedAt(Instant solvedAt) { this.solvedAt = solvedAt; }

    public Player getSolvedBy() { return solvedBy; }
    public void setSolvedBy(Player solvedBy) { this.solvedBy = solvedBy; }

    public Instant getActivatedAt() { return activatedAt; }
    public void setActivatedAt(Instant activatedAt) { this.activatedAt = activatedAt; }
}
