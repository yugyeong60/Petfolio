-- ==========================================
-- 1. 지출 카테고리 (CategoryMaster) 초기 데이터
-- ==========================================
INSERT IGNORE INTO categories (id, name, created_at, updated_at) VALUES
                                                          (1, '사료', NOW(), NOW()),
                                                          (2, '간식', NOW(), NOW()),
                                                          (3, '병원', NOW(), NOW()),
                                                          (4, '미용', NOW(), NOW()),
                                                          (5, '장난감', NOW(), NOW()),
                                                          (6, '용품', NOW(), NOW()),
                                                          (7, '펫시터', NOW(), NOW()),
                                                          (8, '기타', NOW(), NOW());


-- ==========================================
-- 2. 품종 초기 데이터
-- ==========================================
INSERT IGNORE INTO breeds (id, species, name, created_at, updated_at) VALUES
                                                                          (1, 'DOG', '말티즈', NOW(), NOW()),
                                                                          (2, 'DOG', '푸들', NOW(), NOW()),
                                                                          (3, 'DOG', '믹스견', NOW(), NOW()),
                                                                          (4, 'DOG', '포메라니안', NOW(), NOW()),
                                                                          (5, 'DOG', '비숑 프리제', NOW(), NOW()),
                                                                          (6, 'DOG', '치와와', NOW(), NOW()),
                                                                          (7, 'DOG', '시추', NOW(), NOW()),
                                                                          (8, 'DOG', '요크셔테리어', NOW(), NOW()),
                                                                          (9, 'DOG', '닥스훈트', NOW(), NOW()),
                                                                          (10, 'DOG', '페키니즈', NOW(), NOW()),
                                                                          (11, 'DOG', '시바이누', NOW(), NOW()),
                                                                          (12, 'DOG', '미니어쳐 슈나우져', NOW(), NOW()),
                                                                          (13, 'DOG', '제페니즈 스피츠', NOW(), NOW()),
                                                                          (14, 'DOG', '불독', NOW(), NOW()),
                                                                          (15, 'DOG', '웰시코기 펨브로크', NOW(), NOW()),
                                                                          (16, 'DOG', '보더콜리', NOW(), NOW()),
                                                                          (17, 'DOG', '아메리칸 코커스파니엘', NOW(), NOW()),
                                                                          (18, 'DOG', '비글', NOW(), NOW()),
                                                                          (19, 'DOG', '말라뮤트', NOW(), NOW()),
                                                                          (20, 'DOG', '도베르만', NOW(), NOW()),
                                                                          (21, 'DOG', '롯트와일러', NOW(), NOW()),
                                                                          (22, 'DOG', '러프콜리', NOW(), NOW()),
                                                                          (23, 'DOG', '사모예드', NOW(), NOW()),
                                                                          (24, 'DOG', '셰퍼트', NOW(), NOW()),
                                                                          (25, 'DOG', '허스키', NOW(), NOW()),
                                                                          (26, 'DOG', '골든리트리버', NOW(), NOW()),
                                                                          (27, 'DOG', '진도개', NOW(), NOW()),
                                                                          (28, 'DOG', '삽살개', NOW(), NOW()),
                                                                          (29, 'DOG', '제주개', NOW(), NOW()),
                                                                          (30, 'DOG', '풍산개', NOW(), NOW());

INSERT IGNORE INTO breeds (id, species, name, created_at, updated_at) VALUES
                                                                   (31, 'CAT', '코리안숏헤어', NOW(), NOW()),
                                                                   (32, 'CAT', '아메리칸숏헤어', NOW(), NOW()),
                                                                   (33, 'CAT', '러시안블루', NOW(), NOW()),
                                                                   (34, 'CAT', '페르시안', NOW(), NOW()),
                                                                   (35, 'CAT', '스코티쉬폴드', NOW(), NOW()),
                                                                   (36, 'CAT', '샴', NOW(), NOW()),
                                                                   (37, 'CAT', '터키쉬앙고라', NOW(), NOW()),
                                                                   (38, 'CAT', '노르웨이숲', NOW(), NOW()),
                                                                   (39, 'CAT', '랙돌', NOW(), NOW());