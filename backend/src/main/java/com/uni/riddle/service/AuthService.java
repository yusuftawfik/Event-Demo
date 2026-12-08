package com.uni.riddle.service;

import com.uni.riddle.dto.JoinRequest;
import com.uni.riddle.dto.JoinResponse;
import com.uni.riddle.model.Player;
import com.uni.riddle.model.Riddle;
import com.uni.riddle.model.RiddleStatus;
import com.uni.riddle.model.Team;
import com.uni.riddle.model.TeamProgress;
import com.uni.riddle.repository.PlayerRepository;
import com.uni.riddle.repository.RiddleRepository;
import com.uni.riddle.repository.TeamProgressRepository;
import com.uni.riddle.repository.TeamRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private static final int MAX_NICKNAME_LENGTH = 30;
    private static final int MAX_FULL_NAME_LENGTH = 60;
    private static final int MAX_CIC_ID_LENGTH = 30;

    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;
    private final RiddleRepository riddleRepository;
    private final TeamProgressRepository teamProgressRepository;
    private final JwtService jwtService;

    public AuthService(TeamRepository teamRepository,
                       PlayerRepository playerRepository,
                       RiddleRepository riddleRepository,
                       TeamProgressRepository teamProgressRepository,
                       JwtService jwtService) {
        this.teamRepository = teamRepository;
        this.playerRepository = playerRepository;
        this.riddleRepository = riddleRepository;
        this.teamProgressRepository = teamProgressRepository;
        this.jwtService = jwtService;
    }

    /** The cleaned-up details from the Registration screen. */
    private record Registration(String nickname, String fullName, String cicId) {
    }

    // ------------------------------------------------------------------- join

    /**
     * Called after someone scans their team's QR code and registers. The code inside the QR
     * is the team's join code. The first person to join a team becomes its leader.
     */
    @Transactional
    public JoinResponse join(JoinRequest request) {
        if (request == null || isBlank(request.joinCode())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Team code is required.");
        }
        Registration registration = validateRegistration(request.nickname(), request.fullName(), request.cicId());
        String joinCode = request.joinCode().trim();

        Team found = teamRepository.findByJoinCode(joinCode)
                .or(() -> teamRepository.findByJoinCode(joinCode.toUpperCase(Locale.ROOT)))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invalid team code."));

        // Lock the team row so two teammates scanning at the same instant cannot both become
        // leader or both initialize progress.
        Team team = teamRepository.findByIdForUpdate(found.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invalid team code."));

        Player player = findOrCreatePlayer(team, registration);

        if (team.getLeaderId() == null) {
            team.setLeaderId(player.getId());
            teamRepository.save(team);
        }

        initializeProgressIfFirstJoin(team);
        return buildResponse(team, player);
    }

    // ---------------------------------------------------------------- helpers

    /** Trim and check the Registration details. */
    private Registration validateRegistration(String nickname, String fullName, String cicId) {
        if (isBlank(nickname) || isBlank(fullName) || isBlank(cicId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Name, CIC ID and username are required.");
        }
        String cleanNickname = nickname.trim();
        String cleanFullName = fullName.trim();
        String cleanCicId = cicId.trim().toUpperCase(Locale.ROOT);

        if (cleanNickname.length() > MAX_NICKNAME_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Username must be at most " + MAX_NICKNAME_LENGTH + " characters.");
        }
        if (cleanFullName.length() > MAX_FULL_NAME_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Name must be at most " + MAX_FULL_NAME_LENGTH + " characters.");
        }
        if (cleanCicId.length() > MAX_CIC_ID_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "CIC ID must be at most " + MAX_CIC_ID_LENGTH + " characters.");
        }
        return new Registration(cleanNickname, cleanFullName, cleanCicId);
    }

    /**
     * Same CIC ID in the same team: give back the same player (so a player who cleared their
     * browser can get back in). Same CIC ID in another team is refused.
     */
    private Player findOrCreatePlayer(Team team, Registration registration) {
        Optional<Player> byCicId = playerRepository.findFirstByCicId(registration.cicId());
        if (byCicId.isPresent()) {
            Player existing = byCicId.get();
            if (!existing.getTeam().getId().equals(team.getId())) {
                throw new ApiException(HttpStatus.CONFLICT, "This CIC ID is already registered with another team.");
            }
            return existing;
        }

        Optional<Player> byNickname = playerRepository.findByTeamIdAndNicknameIgnoreCase(
                team.getId(), registration.nickname());
        if (byNickname.isPresent()) {
            Player existing = byNickname.get();
            if (existing.getCicId() != null) {
                throw new ApiException(HttpStatus.CONFLICT, "That username is already taken in this team.");
            }
            // A player created before CIC IDs existed: adopt the new registration details.
            existing.setCicId(registration.cicId());
            existing.setFullName(registration.fullName());
            return playerRepository.save(existing);
        }

        Player created = new Player(team, registration.nickname(), UUID.randomUUID().toString());
        created.setFullName(registration.fullName());
        created.setCicId(registration.cicId());
        return playerRepository.save(created);
    }

    private JoinResponse buildResponse(Team team, Player player) {
        String token = jwtService.generateToken(player);
        boolean leader = player.getId().equals(team.getLeaderId());
        return new JoinResponse(
                token,
                new JoinResponse.PlayerInfo(player.getId(), player.getNickname(), leader),
                new JoinResponse.TeamInfo(team.getId(), team.getName(), team.getScore(),
                        team.getAvatar(), team.getJoinCode()));
    }

    /**
     * First teammate to join: riddle #1 becomes ACTIVE (its hint countdowns start now),
     * every other riddle LOCKED.
     */
    private void initializeProgressIfFirstJoin(Team team) {
        if (teamProgressRepository.existsByTeamId(team.getId())) {
            return;
        }
        Instant now = Instant.now();
        List<Riddle> riddles = riddleRepository.findAllByOrderByOrderIndexAsc();
        List<TeamProgress> rows = new ArrayList<>(riddles.size());
        for (int i = 0; i < riddles.size(); i++) {
            Riddle riddle = riddles.get(i);
            boolean first = riddle.getOrderIndex() == 1 || (i == 0 && riddles.stream().noneMatch(r -> r.getOrderIndex() == 1));
            TeamProgress row = new TeamProgress(team, riddle, first ? RiddleStatus.ACTIVE : RiddleStatus.LOCKED);
            if (first) {
                row.setActivatedAt(now);
            }
            rows.add(row);
        }
        teamProgressRepository.saveAll(rows);
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
