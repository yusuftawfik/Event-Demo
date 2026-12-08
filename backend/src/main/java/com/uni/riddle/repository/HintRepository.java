package com.uni.riddle.repository;

import com.uni.riddle.model.Hint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HintRepository extends JpaRepository<Hint, Long> {

    List<Hint> findByRiddleIdOrderByHintOrderAsc(Long riddleId);

    List<Hint> findAllByOrderByRiddleOrderIndexAscHintOrderAsc();
}
