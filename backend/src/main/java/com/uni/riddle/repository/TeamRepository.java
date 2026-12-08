package com.uni.riddle.repository;

import com.uni.riddle.model.Team;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TeamRepository extends JpaRepository<Team, Long> {

    Optional<Team> findByJoinCode(String joinCode);

    boolean existsByName(String name);

    /**
     * Leaderboard: highest score first. If two teams have the same score, the team that reached it
     * first (earlier lastScoredAt) ranks higher. Teams with no points yet are ordered by creation time.
     */
    List<Team> findAllByOrderByScoreDescLastScoredAtAscCreatedAtAsc();

    List<Team> findAllByOrderByScoreDescCreatedAtAsc();

    List<Team> findAllByOrderByScoreDesc();

    /** Row lock for score updates inside @Transactional submitAnswer / unlockHint. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Team t where t.id = :id")
    Optional<Team> findByIdForUpdate(@Param("id") Long id);
}
