-- dummy-local.sql

-- 1. 더미 유저 생성 (id = 1 고정)
INSERT IGNORE INTO users (id, name, nickname, email, password, user_tokens, created_at, updated_at)
VALUES (1, '테스트', '테스트','test_seungho@ssafy.com','1234', '53e61dc6-d82d-4c2d-a0b2-358c68ce9526', NOW(), NOW());

-- 2. 더미 카드 생성 (user_id = 1, id = 1 고정)
INSERT IGNORE INTO cards (id, user_id, card_name ,card_no, cvc, card_unique_no, created_at, updated_at)
VALUES (1, 1, 'SSAFY 스마일카드', '1001774890743462', '513', '1001-2812dfc38f99476' ,NOW(), NOW());
