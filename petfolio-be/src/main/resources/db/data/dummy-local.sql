-- dummy-local.sql
-- ==========================================
-- 1. 더미 가계부(UserGroup) 및 유저 매핑
INSERT IGNORE INTO `groups` (id, created_at, updated_at)
VALUES (1, NOW(), NOW());

-- 2. 더미 유저 생성 (id = 1 고정)
INSERT IGNORE INTO users (id, group_id,name, nickname, email, password, user_tokens, created_at, updated_at)
VALUES (1, 1, '테스트', '테스트','test_seungho@ssafy.com','$2a$10$ceoRkPjI22rFU53Br7jpNuqbRniacICeEo77VHP2YdzZ54pIQmQ6u', '53e61dc6-d82d-4c2d-a0b2-358c68ce9526', NOW(), NOW());

-- 3. 더미 카드 생성 (user_id = 1, id = 1 고정)
INSERT IGNORE INTO cards (id, user_id, card_name, card_no, cvc, card_unique_no, card_issuer_name, is_manual, created_at, updated_at)
VALUES (1, 1, 'SSAFY 스마일카드', '1001774890743462', '513', '싸피은행', '1001-2812dfc38f99476', b'0', NOW(), NOW());

-- 3-2. 💡 수동 등록용 가상 카드 '현금 지갑' (is_manual = 1)
INSERT IGNORE INTO cards (id, user_id, card_name, card_no, cvc, card_unique_no, card_issuer_name, is_manual, created_at, updated_at)
VALUES (2, 1, '현금 지갑', 'CASH-WALLET', '000', 'MANUAL-CASH-WALLET', 'Petfolio',b'1', NOW(), NOW());
-- 4. 더미 반려동물
-- 1번 펫: 말티즈(breed_id: 1), 1번 그룹 소속이라 가정
INSERT IGNORE INTO pets (
    id, created_at, updated_at, birthdate, gender,
    image_url, is_neutered, name,
    weight, breed_id, group_id
) VALUES (
             1, NOW(), NOW(), '2023-05-10', 'MALE',
             'https://example.com/images/maltese.jpg', b'1', '구름이',
             4.50, 1, 1
         );

-- 2번 펫: 푸들(breed_id: 2), 1번 그룹 소속이라 가정
INSERT IGNORE INTO pets (
    id, created_at, updated_at, birthdate, gender,
    image_url, is_neutered, name,
    weight, breed_id, group_id
) VALUES (
             2, NOW(), NOW(), '2022-11-25', 'FEMALE',
             NULL, b'0', '초코',
             6.20, 2, 1
         );
-- 5. 원본 결제 내역
INSERT IGNORE INTO transactions (id, card_id, amount, merchant_name, created_at, updated_at, transaction_date)
VALUES (100, 1, 100000, '싸피펫샵',NOW(), NOW(), NOW());
