-- Sample seed data for local testing (replace with real event data in Phase 5).
-- Runs on every startup (spring.sql.init.mode=always) AFTER Hibernate creates the tables
-- (spring.jpa.defer-datasource-initialization=true). Every INSERT is guarded with
-- WHERE NOT EXISTS so restarts against the file-backed H2 database never duplicate rows,
-- and the syntax works on both H2 and PostgreSQL.
-- Do not use semicolons inside string literals: Spring splits the script on them.

-- ---------------------------------------------------------------- teams
INSERT INTO teams (name, join_code, score, created_at)
SELECT 'Team Alpha', 'ALPHA-7K3Q', 0, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM teams WHERE join_code = 'ALPHA-7K3Q' OR name = 'Team Alpha');

INSERT INTO teams (name, join_code, score, created_at)
SELECT 'Team Bravo', 'BRAVO-4M9X', 0, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM teams WHERE join_code = 'BRAVO-4M9X' OR name = 'Team Bravo');

INSERT INTO teams (name, join_code, score, created_at)
SELECT 'Team Charlie', 'CHARLIE-2P8W', 0, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM teams WHERE join_code = 'CHARLIE-2P8W' OR name = 'Team Charlie');

-- -------------------------------------------------------------- riddles
-- The event has 4 riddles (the Figma map shows 4 nodes).
-- answer_normalized is already trimmed and UPPER CASE.
-- zone_image is the file name of the Search Zone picture, kept in frontend/public/zones/.
INSERT INTO riddles (order_index, title, prompt_text, answer_normalized, points, reward_clue, zone_image)
SELECT 1, 'Keys Without Locks',
       'I have keys but open no locks. I have space but no room. You can enter, but you can never go outside. What am I?',
       'KEYBOARD', 100,
       'CLUE 1 of 4: The final prize is hidden indoors.',
       'zone-1.png'
WHERE NOT EXISTS (SELECT 1 FROM riddles WHERE order_index = 1);

INSERT INTO riddles (order_index, title, prompt_text, answer_normalized, points, reward_clue, zone_image)
SELECT 2, 'Leave It Behind',
       'The more of me you take, the more you leave behind. What am I?',
       'FOOTSTEPS', 100,
       'CLUE 2 of 4: Look for a place with many books.',
       'zone-2.png'
WHERE NOT EXISTS (SELECT 1 FROM riddles WHERE order_index = 2);

INSERT INTO riddles (order_index, title, prompt_text, answer_normalized, points, reward_clue, zone_image)
SELECT 3, 'Break Before Use',
       'What has to be broken before you can use it?',
       'EGG', 100,
       'CLUE 3 of 4: The prize is near a window.',
       'zone-3.png'
WHERE NOT EXISTS (SELECT 1 FROM riddles WHERE order_index = 3);

INSERT INTO riddles (order_index, title, prompt_text, answer_normalized, points, reward_clue, zone_image)
SELECT 4, 'Hands That Cannot Clap',
       'I have hands but I cannot clap. What am I?',
       'CLOCK', 100,
       'CLUE 4 of 4: Look underneath the table nearest the window.',
       'zone-4.png'
WHERE NOT EXISTS (SELECT 1 FROM riddles WHERE order_index = 4);

-- ---------------------------------------------------------------- hints
-- Tiered: hint 1 is the vaguest, the last hint is the most revealing.
-- unlock_after_seconds counts from the moment a team starts that riddle:
-- 300 = 5 minutes, 600 = 10 minutes, 900 = 15 minutes. Change them here to change the timing.
INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 1, 'You are probably touching one right now.', 300
FROM riddles r
WHERE r.order_index = 1
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 1);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 2, 'It has a space bar and an enter key.', 600
FROM riddles r
WHERE r.order_index = 1
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 2);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 3, 'You use it to type. The answer starts with K.', 900
FROM riddles r
WHERE r.order_index = 1
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 3);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 1, 'Think about walking on sand or snow.', 300
FROM riddles r
WHERE r.order_index = 2
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 1);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 2, 'You make one with every step you take.', 600
FROM riddles r
WHERE r.order_index = 2
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 2);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 3, 'It is plural and starts with F. Your shoes leave them.', 900
FROM riddles r
WHERE r.order_index = 2
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 3);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 1, 'It is a common breakfast ingredient.', 300
FROM riddles r
WHERE r.order_index = 3
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 1);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 2, 'It comes from a hen and has a shell.', 600
FROM riddles r
WHERE r.order_index = 3
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 2);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 3, 'Three letters. Scrambled, fried or boiled.', 900
FROM riddles r
WHERE r.order_index = 3
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 3);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 1, 'You can find one on a wall or on a wrist.', 300
FROM riddles r
WHERE r.order_index = 4
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 1);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 2, 'It ticks and tells you the hour.', 600
FROM riddles r
WHERE r.order_index = 4
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 2);

INSERT INTO hints (riddle_id, hint_order, hint_text, unlock_after_seconds)
SELECT r.id, 3, 'Five letters. It has a face but no eyes.', 900
FROM riddles r
WHERE r.order_index = 4
  AND NOT EXISTS (SELECT 1 FROM hints h WHERE h.riddle_id = r.id AND h.hint_order = 3);

-- ------------------------------------------------- keep existing data in step with this file
-- The INSERTs above only add rows that do not exist yet. If the database was created by an
-- earlier version of this file, its rows would keep their old values, so these statements
-- bring them up to date. They are safe to run on every startup.

-- Hint timing: hint 1 at 5 minutes, hint 2 at 10 minutes, hint 3 at 15 minutes.
UPDATE hints SET unlock_after_seconds = 300 WHERE hint_order = 1;
UPDATE hints SET unlock_after_seconds = 600 WHERE hint_order = 2;
UPDATE hints SET unlock_after_seconds = 900 WHERE hint_order = 3;

-- Search Zone picture of each riddle.
UPDATE riddles SET zone_image = 'zone-1.png' WHERE order_index = 1;
UPDATE riddles SET zone_image = 'zone-2.png' WHERE order_index = 2;
UPDATE riddles SET zone_image = 'zone-3.png' WHERE order_index = 3;
UPDATE riddles SET zone_image = 'zone-4.png' WHERE order_index = 4;

-- A riddle that was already active before start times were recorded gets its clock started now.
UPDATE team_progress SET activated_at = CURRENT_TIMESTAMP WHERE status = 'ACTIVE' AND activated_at IS NULL;

-- Team avatar numbers (1 to 8, pictures live in frontend/public/avatars/).
UPDATE teams SET avatar = 1 WHERE join_code = 'ALPHA-7K3Q';
UPDATE teams SET avatar = 2 WHERE join_code = 'BRAVO-4M9X';
UPDATE teams SET avatar = 3 WHERE join_code = 'CHARLIE-2P8W';
