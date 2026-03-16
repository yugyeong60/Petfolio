-- ==========================================
-- 1. 지출 카테고리 (CategoryMaster) 초기 데이터
-- ==========================================
INSERT IGNORE INTO categories (name, created_at, updated_at) VALUES
                                                          ('사료', NOW(), NOW()),
                                                          ('간식', NOW(), NOW()),
                                                          ('영양제', NOW(), NOW()),
                                                          ('병원/약국', NOW(), NOW()),
                                                          ('미용', NOW(), NOW()),
                                                          ('장난감/용품', NOW(), NOW()),
                                                          ('펫시터/유치원', NOW(), NOW()),
                                                          ('기타', NOW(), NOW());


-- ==========================================
-- 2. 품종 초기 데이터
-- ==========================================
INSERT IGNORE INTO breeds (species, name, created_at, updated_at) VALUES
                                                               ('DOG', '말티즈', NOW(), NOW()),
                                                               ('DOG', '푸들', NOW(), NOW()),
                                                               ('DOG', '믹스견', NOW(), NOW()),
                                                               ('DOG', '포메라니안', NOW(), NOW()),
                                                               ('DOG', '비숑 프리제', NOW(), NOW()),
                                                               ('DOG', '치와와', NOW(), NOW()),
                                                               ('DOG', '시추', NOW(), NOW()),
                                                               ('DOG', '요크셔테리어', NOW(), NOW()),
                                                               ('DOG', '닥스훈트', NOW(), NOW()),
                                                               ('DOG', '페키니즈', NOW(), NOW()),
                                                               ('DOG', '시바이누', NOW(), NOW()),
                                                               ('DOG', '미니어쳐 슈나우져', NOW(), NOW()),
                                                               ('DOG', '제페니즈 스피츠', NOW(), NOW()),
                                                               ('DOG', '불독', NOW(), NOW()),
                                                               ('DOG', '웰시코기 펨브로크', NOW(), NOW()),
                                                               ('DOG', '보더콜리', NOW(), NOW()),
                                                               ('DOG', '아메리칸 코커스파니엘', NOW(), NOW()),
                                                               ('DOG', '비글', NOW(), NOW()),
                                                               ('DOG', '말라뮤트', NOW(), NOW()),
                                                               ('DOG', '도베르만', NOW(), NOW()),
                                                               ('DOG', '롯트와일러', NOW(), NOW()),
                                                               ('DOG', '러프콜리', NOW(), NOW()),
                                                               ('DOG', '사모예드', NOW(), NOW()),
                                                               ('DOG', '셰퍼트', NOW(), NOW()),
                                                               ('DOG', '허스키', NOW(), NOW()),
                                                               ('DOG', '골든리트리버', NOW(), NOW()),
                                                               ('DOG', '진도개', NOW(), NOW()),
                                                               ('DOG', '삽살개', NOW(), NOW()),
                                                               ('DOG', '제주개', NOW(), NOW()),
                                                               ('DOG', '풍산개', NOW(), NOW());

INSERT IGNORE INTO breeds (species, name, created_at, updated_at) VALUES
                                                               ('CAT', '코리안숏헤어', NOW(), NOW()),
                                                               ('CAT', '아메리칸숏헤어', NOW(), NOW()),
                                                               ('CAT', '러시안블루', NOW(), NOW()),
                                                               ('CAT', '페르시안', NOW(), NOW()),
                                                               ('CAT', '스코티쉬폴드', NOW(), NOW()),
                                                               ('CAT', '샴', NOW(), NOW()),
                                                               ('CAT', '터키쉬앙고라', NOW(), NOW()),
                                                               ('CAT', '노르웨이숲', NOW(), NOW()),
                                                               ('CAT', '랙돌', NOW(), NOW());