package com.uni.riddle.repository;

import com.uni.riddle.model.Riddle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RiddleRepository extends JpaRepository<Riddle, Long> {

    List<Riddle> findAllByOrderByOrderIndexAsc();

    Optional<Riddle> findByOrderIndex(int orderIndex);
}
