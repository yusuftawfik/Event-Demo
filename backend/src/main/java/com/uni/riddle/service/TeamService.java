package com.uni.riddle.service;

import com.uni.riddle.config.PlayerPrincipal;
import com.uni.riddle.dto.TeamDetailsDTO;
import com.uni.riddle.dto.TeamQrDTO;
import com.uni.riddle.model.Player;
import com.uni.riddle.model.Team;
import com.uni.riddle.repository.PlayerRepository;
import com.uni.riddle.repository.TeamRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;

    public TeamService(TeamRepository teamRepository, PlayerRepository playerRepository) {
        this.teamRepository = teamRepository;
        this.playerRepository = playerRepository;
    }

    /** The logged-in player's own team: banner details plus members, leader first, then in join order. */
    @Transactional(readOnly = true)
    public TeamDetailsDTO getTeamDetails(PlayerPrincipal principal) {
        Team team = teamRepository.findById(principal.teamId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Team no longer exists."));

        List<Player> players = new ArrayList<>(playerRepository.findByTeamId(team.getId()));
        players.sort(Comparator
                .comparing((Player p) -> !p.getId().equals(team.getLeaderId())) // false (the leader) sorts first
                .thenComparing(Player::getJoinedAt)
                .thenComparing(Player::getId));

        List<TeamDetailsDTO.Member> members = new ArrayList<>(players.size());
        for (Player p : players) {
            members.add(new TeamDetailsDTO.Member(p.getId(), p.getNickname(), p.getId().equals(team.getLeaderId())));
        }

        return new TeamDetailsDTO(team.getId(), team.getName(), team.getAvatar(), team.getJoinCode(), members);
    }

    /**
     * Every team with its join code, for printing QR codes. Join codes are secret (anyone who has one
     * can join that team), so this is only reachable through the testing/organizer tools, see DevController.
     */
    @Transactional(readOnly = true)
    public List<TeamQrDTO> listTeamsForQr() {
        List<TeamQrDTO> result = new ArrayList<>();
        for (Team team : teamRepository.findAll(Sort.by("name"))) {
            result.add(new TeamQrDTO(team.getId(), team.getName(), team.getAvatar(), team.getJoinCode()));
        }
        return result;
    }
}
