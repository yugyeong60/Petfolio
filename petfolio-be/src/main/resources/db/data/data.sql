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

