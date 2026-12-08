package com.uni.riddle.repository;

import com.uni.riddle.model.Player;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlayerRepository extends JpaRepository<Player, Long> {

    Optional<Player> findBySessionToken(String sessionToken);

    List<Player> findByTeamId(Long teamId);

    Optional<Player> findByTeamIdAndNicknameIgnoreCase(Long teamId, String nickname);

    /** One person (CIC ID) can only belong to one team. */
    Optional<Player> findFirstByCicId(String cicId);

    long countByTeamId(Long teamId);
}
