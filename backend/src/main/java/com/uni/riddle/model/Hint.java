package com.uni.riddle.model;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(
        name = "hints",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_hints_riddle_order",
                columnNames = {"riddle_id", "hint_order"}))
public class Hint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "riddle_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Riddle riddle;

    @Column(name = "hint_order", nullable = false)
    private int hintOrder;

    /** Never expose before the hint's countdown has finished for the requesting team. */
    @Column(name = "hint_text", nullable = false, length = 1000)
    private String hintText;

    /**
     * How many seconds after a team starts the riddle this hint unlocks
     * (for example 300 = 5 minutes, 600 = 10 minutes, 900 = 15 minutes).
     */
    @Column(name = "unlock_after_seconds", nullable = false, columnDefinition = "integer default 300")
    private int unlockAfterSeconds = 300;

    protected Hint() {
    }

    public Hint(Riddle riddle, int hintOrder, String hintText, int unlockAfterSeconds) {
        this.riddle = riddle;
        this.hintOrder = hintOrder;
        this.hintText = hintText;
        this.unlockAfterSeconds = unlockAfterSeconds;
    }

    public Long getId() { return id; }

    public Riddle getRiddle() { return riddle; }
    public void setRiddle(Riddle riddle) { this.riddle = riddle; }

    public int getHintOrder() { return hintOrder; }
    public void setHintOrder(int hintOrder) { this.hintOrder = hintOrder; }

    public String getHintText() { return hintText; }
    public void setHintText(String hintText) { this.hintText = hintText; }

    public int getUnlockAfterSeconds() { return unlockAfterSeconds; }
    public void setUnlockAfterSeconds(int unlockAfterSeconds) { this.unlockAfterSeconds = unlockAfterSeconds; }
}
