package com.uni.riddle.model;

import jakarta.persistence.*;

@Entity
@Table(name = "riddles")
public class Riddle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_index", nullable = false, unique = true)
    private int orderIndex;

    @Column(nullable = false)
    private String title;

    @Column(name = "prompt_text", nullable = false, length = 2000)
    private String promptText;

    /** Always stored trimmed + upper-cased (Locale.ROOT). Never expose via DTOs. */
    @Column(name = "answer_normalized", nullable = false)
    private String answerNormalized;

    @Column(nullable = false)
    private int points = 100;

    /** Revealed only after the riddle is solved. Never expose while unsolved. */
    @Column(name = "reward_clue", length = 1000)
    private String rewardClue;

    /** File name of the Search Zone picture shown on the Clues screen, such as "zone-1.png". */
    @Column(name = "zone_image")
    private String zoneImage;

    protected Riddle() {
    }

    public Riddle(int orderIndex, String title, String promptText, String answerNormalized,
                  int points, String rewardClue) {
        this.orderIndex = orderIndex;
        this.title = title;
        this.promptText = promptText;
        this.answerNormalized = answerNormalized;
        this.points = points;
        this.rewardClue = rewardClue;
    }

    public Long getId() { return id; }

    public int getOrderIndex() { return orderIndex; }
    public void setOrderIndex(int orderIndex) { this.orderIndex = orderIndex; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getPromptText() { return promptText; }
    public void setPromptText(String promptText) { this.promptText = promptText; }

    public String getAnswerNormalized() { return answerNormalized; }
    public void setAnswerNormalized(String answerNormalized) { this.answerNormalized = answerNormalized; }

    public int getPoints() { return points; }
    public void setPoints(int points) { this.points = points; }

    public String getRewardClue() { return rewardClue; }
    public void setRewardClue(String rewardClue) { this.rewardClue = rewardClue; }

    public String getZoneImage() { return zoneImage; }
    public void setZoneImage(String zoneImage) { this.zoneImage = zoneImage; }
}
