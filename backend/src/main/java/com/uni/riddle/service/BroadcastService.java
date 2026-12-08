package com.uni.riddle.service;

import com.uni.riddle.dto.LeaderboardMessage;
import com.uni.riddle.dto.TeamEventMessage;
import com.uni.riddle.dto.TeamScoreDTO;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;

@Service
public class BroadcastService {

    public static final String LEADERBOARD_TOPIC = "/topic/leaderboard";
    public static final String TEAM_TOPIC_PREFIX = "/topic/team/";

    private final SimpMessagingTemplate messagingTemplate;

    public BroadcastService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void broadcastLeaderboard(List<TeamScoreDTO> rankings) {
        runAfterCommit(() -> messagingTemplate.convertAndSend(LEADERBOARD_TOPIC, new LeaderboardMessage(rankings)));
    }

    public void broadcastTeamEvent(Long teamId, TeamEventMessage event) {
        runAfterCommit(() -> messagingTemplate.convertAndSend(TEAM_TOPIC_PREFIX + teamId, event));
    }

    /**
     * Inside a transaction, defer the push until the commit succeeded so clients never receive an
     * event for data that is rolled back (or not yet visible). Outside one, send immediately.
     */
    private void runAfterCommit(Runnable send) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    send.run();
                }
            });
        } else {
            send.run();
        }
    }
}
