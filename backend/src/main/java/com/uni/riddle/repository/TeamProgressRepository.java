package com.uni.riddle.repository;

import com.uni.riddle.model.RiddleStatus;
import com.uni.riddle.model.TeamProgress;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TeamProgressRepository extends JpaRepository<TeamProgress, Long> {

    List<TeamProgress> findByTeamId(Long teamId);

    List<TeamProgress> findByTeamIdOrderByRiddleOrderIndexAsc(Long teamId);

    Optional<TeamProgress> findByTeamIdAndRiddleId(Long teamId, Long riddleId);

    boolean existsByTeamId(Long teamId);

    long countByTeamIdAndStatus(Long teamId, RiddleStatus status);

    /** Row lock so two teammates submitting at once cannot both solve the same riddle. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from TeamProgress p where p.team.id = :teamId and p.riddle.id = :riddleId")
    Optional<TeamProgress> findByTeamIdAndRiddleIdForUpdate(@Param("teamId") Long teamId,
                                                           @Param("riddleId") Long riddleId);
}
