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
-- 2. 반려동물 백신 (VaccineMaster) 초기 데이터
-- ==========================================
-- 강아지 (DOG) 필수/권장 백신
INSERT IGNORE INTO vaccines (species, name, total_rounds, created_at, updated_at) VALUES
                                                                               ('DOG', '종합백신', 5, NOW(), NOW()),
                                                                               ('DOG', '코로나 장염', 2, NOW(), NOW()),
                                                                               ('DOG', '켄넬코프', 2, NOW(), NOW()),
                                                                               ('DOG', '광견병', 1, NOW(), NOW()),
                                                                               ('DOG', '인플루엔자', 2, NOW(), NOW());

-- 고양이 (CAT) 필수/권장 백신
INSERT IGNORE INTO vaccines (species, name, total_rounds, created_at, updated_at) VALUES
                                                                               ('CAT', '종합백신', 3, NOW(), NOW()),
                                                                               ('CAT', '광견병', 1, NOW(), NOW()),
                                                                               ('CAT', '백혈병', 2, NOW(), NOW()),
                                                                               ('CAT', '복막염', 2, NOW(), NOW());