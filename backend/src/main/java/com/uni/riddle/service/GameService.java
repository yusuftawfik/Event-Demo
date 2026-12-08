package com.uni.riddle.service;

import com.uni.riddle.config.PlayerPrincipal;
import com.uni.riddle.dto.GameStateDTO;
import com.uni.riddle.dto.HintDTO;
import com.uni.riddle.dto.RiddleDTO;
import com.uni.riddle.dto.SubmitAnswerRequest;
import com.uni.riddle.dto.SubmitAnswerResponse;
import com.uni.riddle.dto.TeamEventMessage;
import com.uni.riddle.dto.TeamScoreDTO;
import com.uni.riddle.model.Hint;
import com.uni.riddle.model.Player;
import com.uni.riddle.model.Riddle;
import com.uni.riddle.model.RiddleStatus;
import com.uni.riddle.model.Team;
import com.uni.riddle.model.TeamProgress;
import com.uni.riddle.repository.HintRepository;
import com.uni.riddle.repository.PlayerRepository;
import com.uni.riddle.repository.RiddleRepository;
import com.uni.riddle.repository.TeamProgressRepository;
import com.uni.riddle.repository.TeamRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class GameService {

    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;
    private final RiddleRepository riddleRepository;
    private final HintRepository hintRepository;
    private final TeamProgressRepository teamProgressRepository;
    private final BroadcastService broadcastService;
    private final ScoringService scoringService;

    public GameService(TeamRepository teamRepository,
                       PlayerRepository playerRepository,
                       RiddleRepository riddleRepository,
                       HintRepository hintRepository,
                       TeamProgressRepository teamProgressRepository,
                       BroadcastService broadcastService,
                       ScoringService scoringService) {
        this.teamRepository = teamRepository;
        this.playerRepository = playerRepository;
        this.riddleRepository = riddleRepository;
        this.hintRepository = hintRepository;
        this.teamProgressRepository = teamProgressRepository;
        this.broadcastService = broadcastService;
        this.scoringService = scoringService;
    }

    // ------------------------------------------------------------------ reads

    @Transactional(readOnly = true)
    public GameStateDTO getState(PlayerPrincipal principal) {
        Team team = teamRepository.findById(principal.teamId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Team no longer exists."));
        return buildState(team);
    }

    @Transactional(readOnly = true)
    public List<TeamScoreDTO> getLeaderboard() {
        return buildLeaderboard();
    }

    // ----------------------------------------------------------- submitAnswer

    @Transactional
    public SubmitAnswerResponse submitAnswer(PlayerPrincipal principal, Long riddleId, SubmitAnswerRequest request) {
        if (request == null || request.answer() == null || request.answer().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Answer is required.");
        }

        // Lock order is always team -> progress, so concurrent teammates serialize cleanly.
        Team team = teamRepository.findByIdForUpdate(principal.teamId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Team no longer exists."));
        if (!principal.playerId().equals(team.getLeaderId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only your team leader can submit answers.");
        }
        TeamProgress progress = teamProgressRepository.findByTeamIdAndRiddleIdForUpdate(team.getId(), riddleId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Riddle not found."));

        if (progress.getStatus() == RiddleStatus.LOCKED) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This riddle is still locked.");
        }
        if (progress.getStatus() == RiddleStatus.SOLVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Your team already solved this riddle.");
        }

        Riddle riddle = progress.getRiddle();
        String normalized = request.answer().trim().toUpperCase(Locale.ROOT);
        boolean correct = MessageDigest.isEqual(
                normalized.getBytes(StandardCharsets.UTF_8),
                riddle.getAnswerNormalized().getBytes(StandardCharsets.UTF_8));

        if (!correct) {
            return SubmitAnswerResponse.wrong(team.getScore());
        }

        Player player = playerRepository.findById(principal.playerId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Player no longer exists."));

        Instant now = Instant.now();

        // How many hints had unlocked by countdown when the team solved it. The scoring service
        // decides what that is worth (today: nothing, every riddle gives its own points).
        int hintsUnlocked = countUnlockedHints(riddle, activatedAtOf(progress, team), now);
        int points = scoringService.pointsForSolve(riddle, hintsUnlocked);

        progress.setStatus(RiddleStatus.SOLVED);
        progress.setSolvedBy(player);
        progress.setSolvedAt(now);
        teamProgressRepository.save(progress);

        team.setScore(team.getScore() + points);
        team.setLastScoredAt(now);
        teamRepository.save(team);

        activateNextRiddle(team, riddle, now);

        GameStateDTO state = buildState(team);
        broadcastService.broadcastTeamEvent(team.getId(),
                new TeamEventMessage(TeamEventMessage.RIDDLE_SOLVED, state, player.getNickname()));
        broadcastService.broadcastLeaderboard(buildLeaderboard());

        return SubmitAnswerResponse.right(points, team.getScore(), riddle.getRewardClue(), state);
    }

    /** The next riddle becomes ACTIVE now, and its hint countdowns start now. */
    private void activateNextRiddle(Team team, Riddle solved, Instant now) {
        Riddle next = null;
        for (Riddle r : riddleRepository.findAllByOrderByOrderIndexAsc()) {
            if (r.getOrderIndex() > solved.getOrderIndex()) {
                next = r;
                break;
            }
        }
        if (next == null) {
            return; // last riddle solved
        }
        final Riddle nextRiddle = next;
        TeamProgress nextProgress = teamProgressRepository.findByTeamIdAndRiddleId(team.getId(), nextRiddle.getId())
                .orElseGet(() -> new TeamProgress(team, nextRiddle, RiddleStatus.LOCKED));
        if (nextProgress.getStatus() == RiddleStatus.LOCKED) {
            nextProgress.setStatus(RiddleStatus.ACTIVE);
            nextProgress.setActivatedAt(now);
            teamProgressRepository.save(nextProgress);
        }
    }

    // ------------------------------------------------------- testing tool

    /**
     * TESTING ONLY (see DevController): puts the logged-in player's team back at the very start.
     * Riddle 1 becomes ACTIVE with a fresh hint clock, every other riddle LOCKED, score back to 0.
     * Teammates' screens update through the live team feed.
     */
    @Transactional
    public GameStateDTO resetProgress(PlayerPrincipal principal) {
        Team team = teamRepository.findByIdForUpdate(principal.teamId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Team no longer exists."));

        Instant now = Instant.now();
        Map<Long, TeamProgress> existing = new HashMap<>();
        for (TeamProgress tp : teamProgressRepository.findByTeamId(team.getId())) {
            existing.put(tp.getRiddle().getId(), tp);
        }

        List<Riddle> riddles = riddleRepository.findAllByOrderByOrderIndexAsc();
        for (int i = 0; i < riddles.size(); i++) {
            Riddle riddle = riddles.get(i);
            TeamProgress tp = existing.get(riddle.getId());
            if (tp == null) {
                tp = new TeamProgress(team, riddle, RiddleStatus.LOCKED);
            }
            boolean first = i == 0;
            tp.setStatus(first ? RiddleStatus.ACTIVE : RiddleStatus.LOCKED);
            tp.setActivatedAt(first ? now : null);
            tp.setSolvedAt(null);
            tp.setSolvedBy(null);
            teamProgressRepository.save(tp);
        }

        team.setScore(0);
        team.setLastScoredAt(null);
        teamRepository.save(team);

        GameStateDTO state = buildState(team);
        broadcastService.broadcastTeamEvent(team.getId(),
                new TeamEventMessage(TeamEventMessage.PROGRESS_RESET, state, principal.nickname()));
        broadcastService.broadcastLeaderboard(buildLeaderboard());
        return state;
    }

    // ---------------------------------------------------------------- mapping

    /** When the team started this riddle. Falls back to the team's creation time for old rows without one. */
    private static Instant activatedAtOf(TeamProgress progress, Team team) {
        return progress.getActivatedAt() != null ? progress.getActivatedAt() : team.getCreatedAt();
    }

    private int countUnlockedHints(Riddle riddle, Instant activatedAt, Instant now) {
        int count = 0;
        for (Hint hint : hintRepository.findByRiddleIdOrderByHintOrderAsc(riddle.getId())) {
            if (!now.isBefore(activatedAt.plusSeconds(hint.getUnlockAfterSeconds()))) {
                count++;
            }
        }
        return count;
    }

    private GameStateDTO buildState(Team team) {
        Instant now = Instant.now();
        List<Riddle> riddles = riddleRepository.findAllByOrderByOrderIndexAsc();

        Map<Long, TeamProgress> progressByRiddle = new HashMap<>();
        for (TeamProgress tp : teamProgressRepository.findByTeamId(team.getId())) {
            progressByRiddle.put(tp.getRiddle().getId(), tp);
        }

        Map<Long, List<Hint>> hintsByRiddle = new LinkedHashMap<>();
        for (Hint h : hintRepository.findAllByOrderByRiddleOrderIndexAscHintOrderAsc()) {
            hintsByRiddle.computeIfAbsent(h.getRiddle().getId(), k -> new ArrayList<>()).add(h);
        }

        List<RiddleDTO> riddleDtos = new ArrayList<>(riddles.size());
        List<GameStateDTO.CollectedClue> clues = new ArrayList<>();
        int solvedCount = 0;

        for (Riddle riddle : riddles) {
            TeamProgress tp = progressByRiddle.get(riddle.getId());
            RiddleStatus status = tp != null ? tp.getStatus() : RiddleStatus.LOCKED;

            switch (status) {
                case LOCKED -> riddleDtos.add(new RiddleDTO(
                        riddle.getId(), riddle.getOrderIndex(), null, null, riddle.getPoints(),
                        RiddleStatus.LOCKED, null, null, null, null, List.of()));
                case ACTIVE -> riddleDtos.add(new RiddleDTO(
                        riddle.getId(), riddle.getOrderIndex(), riddle.getTitle(), riddle.getPromptText(),
                        riddle.getPoints(), RiddleStatus.ACTIVE, null, null, null, riddle.getZoneImage(),
                        toHintDtos(hintsByRiddle.get(riddle.getId()), activatedAtOf(tp, team), now, false)));
                case SOLVED -> {
                    solvedCount++;
                    String solvedBy = tp.getSolvedBy() != null ? tp.getSolvedBy().getNickname() : null;
                    riddleDtos.add(new RiddleDTO(
                            riddle.getId(), riddle.getOrderIndex(), riddle.getTitle(), riddle.getPromptText(),
                            riddle.getPoints(), RiddleStatus.SOLVED, riddle.getRewardClue(),
                            solvedBy, tp.getSolvedAt(), riddle.getZoneImage(),
                            toHintDtos(hintsByRiddle.get(riddle.getId()), activatedAtOf(tp, team), now, true)));
                    if (riddle.getRewardClue() != null) {
                        clues.add(new GameStateDTO.CollectedClue(
                                riddle.getId(), riddle.getOrderIndex(), riddle.getTitle(), riddle.getRewardClue()));
                    }
                }
            }
        }

        int total = riddles.size();
        return new GameStateDTO(team.getId(), team.getName(), team.getScore(), solvedCount, total,
                total > 0 && solvedCount == total, now, riddleDtos, clues);
    }

    /**
     * Anti-cheat: the hint text is only included once the countdown has finished
     * (or the riddle is already solved, when there is nothing left to protect).
     */
    private List<HintDTO> toHintDtos(List<Hint> hints, Instant activatedAt, Instant now, boolean solved) {
        if (hints == null) {
            return List.of();
        }
        List<HintDTO> result = new ArrayList<>(hints.size());
        for (Hint h : hints) {
            Instant unlocksAt = activatedAt.plusSeconds(h.getUnlockAfterSeconds());
            boolean unlocked = solved || !now.isBefore(unlocksAt);
            result.add(new HintDTO(h.getId(), h.getHintOrder(), unlocksAt, unlocked,
                    unlocked ? h.getHintText() : null));
        }
        return result;
    }

    private List<TeamScoreDTO> buildLeaderboard() {
        List<TeamScoreDTO> rankings = new ArrayList<>();
        for (Team t : teamRepository.findAllByOrderByScoreDescLastScoredAtAscCreatedAtAsc()) {
            int solved = (int) teamProgressRepository.countByTeamIdAndStatus(t.getId(), RiddleStatus.SOLVED);
            rankings.add(new TeamScoreDTO(t.getId(), t.getName(), t.getScore(), solved, t.getAvatar()));
        }
        return rankings;
    }
}
