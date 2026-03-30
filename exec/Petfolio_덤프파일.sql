CREATE TABLE `pets` (
	`id`	INT	NOT NULL,
	`breed_id`	INT	NOT NULL,
	`group_id`	INT	NOT NULL,
	`name`	VARCHAR(64)	NOT NULL,
	`birthdate`	DATE	NOT NULL,
	`gender`	ENUM('MALE', 'FEMALE')	NOT NULL,
	`weight`	DECIMAL(5,2)	NULL,
	`image_url`	TEXT	NULL,
	`is_neutered`	BOOLEAN	NULL,
	`memo`	TEXT	NULL,
	`status`	ENUM('ACTIVE', 'INACTIVE')	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `vaccines` (
	`id`	TINYINT	NOT NULL	COMMENT '마스터 테이블',
	`species`	ENUM('DOG', 'CAT')	NOT NULL,
	`name`	VARCHAR(64)	NOT NULL	COMMENT '종합백신, 광견병 등',
	`total_rounds`	TINYINT	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `consumables` (
	`id`	INT	NOT NULL,
	`group_id`	INT	NOT NULL,
	`name`	VARCHAR(256)	NOT NULL,
	`purchase_cycle_days`	INT	NOT NULL,
	`last_purchase_date`	DATE	NULL,
	`next_purchase_date`	DATE	NULL,
	`purchase_url`	VARCHAR(256)	NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `accounts` (
	`id`	INT	NOT NULL,
	`bank_name`	VARCHAR(64)	NOT NULL,
	`real_account_number`	VARCHAR(64)	NOT NULL,
	`fintech_use_num`	VARCHAR(64)	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `categories` (
	`id`	TINYINT	NOT NULL	COMMENT '마스터 테이블',
	`name`	VARCHAR(64)	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `transaction_details` (
	`id`	BIGINT	NOT NULL	COMMENT '사용자가 한 거래 내역에서 카테고리로 쪼갠 금액',
	`transaction_id`	BIGINT	NOT NULL,
	`category_id`	TINYINT	NOT NULL,
	`amount`	BIGINT	NOT NULL	COMMENT '카테고리별로 쪼개진 금액',
	`memo`	VARCHAR(256)	NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `stickers` (
	`id`	INT	NOT NULL,
	`pet_id`	INT	NOT NULL,
	`category_id`	TINYINT	NOT NULL,
	`image_url`	TEXT	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `user_merchant_mappings` (
	`id`	INT	NOT NULL,
	`user_id`	INT	NOT NULL,
	`merchant_name`	VARCHAR(128)	NOT NULL,
	`is_pet_expense`	BOOLEAN	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `transaction_detail_pets` (
	`id`	BIGINT	NOT NULL,
	`transaction_detail_id`	BIGINT	NOT NULL	COMMENT '사용자가 한 거래 내역에서 카테고리로 쪼갠 금액',
	`pet_id`	INT	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `transactions` (
	`id`	BIGINT	NOT NULL	COMMENT '은행에서 긁어온 실제 결제',
	`category_id`	TINYINT	NULL	COMMENT 'ai 1차 분류 카테고리 식별자',
	`amount`	BIGINT	NOT NULL,
	`merchant_name`	VARCHAR(128)	NULL	COMMENT '결제처',
	`is_pet_expense`	BOOLEAN	NOT NULL	COMMENT 'AI가 펫 지출로 1차 분류했는지 여부',
	`transaction_date`	DATETIME	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `breeds` (
	`id`	TINYINT	NOT NULL	COMMENT '마스터 테이블',
	`species`	ENUM('DOG', 'CAT')	NOT NULL,
	`name`	VARCHAR(64)	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `pet_consumables` (
	`id`	INT	NOT NULL,
	`consumable_id`	INT	NOT NULL,
	`pet_id`	INT	NOT NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `groups` (
	`id`	INT	NOT NULL,
	`invite_code`	VARCHAR(64)	NOT NULL	COMMENT 'Unique',
	`name`	VARCHAR(64)	NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `users` (
	`id`	INT	NOT NULL,
	`group_id`	INT	NULL,
	`name`	VARCHAR(64)	NOT NULL,
	`nickname`	VARCHAR(64)	NULL,
	`email`	VARCHAR(256)	NOT NULL,
	`password`	VARCHAR(128)	NULL	COMMENT 'null if ouath',
	`user_tokens`	TEXT	NOT NULL,
	`provider`	ENUM('LOCAL', 'GOOGLE')	NOT NULL,
	`role`	ENUM('HOST', 'MEMBER', 'GUEST')	NOT NULL,
	`status`	ENUM('ACTIVE', 'DELETED')	NOT NULL,
	`image_url`	TEXT	NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

CREATE TABLE `pet_vaccinations` (
	`id`	INT	NOT NULL,
	`vaccine_id`	INT	NOT NULL,
	`pet_id`	INT	NOT NULL,
	`current_round`	TINYINT	NOT NULL,
	`vaccination_date`	DATE	NOT NULL,
	`next_due_date`	DATE	NULL,
	`created_at`	DATETIME	NOT NULL,
	`updated_at`	DATETIME	NOT NULL
);

ALTER TABLE `pets` ADD CONSTRAINT `PK_PETS` PRIMARY KEY (
	`id`
);

ALTER TABLE `vaccines` ADD CONSTRAINT `PK_VACCINES` PRIMARY KEY (
	`id`
);

ALTER TABLE `consumables` ADD CONSTRAINT `PK_CONSUMABLES` PRIMARY KEY (
	`id`
);

ALTER TABLE `accounts` ADD CONSTRAINT `PK_ACCOUNTS` PRIMARY KEY (
	`id`
);

ALTER TABLE `categories` ADD CONSTRAINT `PK_CATEGORIES` PRIMARY KEY (
	`id`
);

ALTER TABLE `transaction_details` ADD CONSTRAINT `PK_TRANSACTION_DETAILS` PRIMARY KEY (
	`id`
);

ALTER TABLE `stickers` ADD CONSTRAINT `PK_STICKERS` PRIMARY KEY (
	`id`
);

ALTER TABLE `user_merchant_mappings` ADD CONSTRAINT `PK_USER_MERCHANT_MAPPINGS` PRIMARY KEY (
	`id`
);

ALTER TABLE `transaction_detail_pets` ADD CONSTRAINT `PK_TRANSACTION_DETAIL_PETS` PRIMARY KEY (
	`id`
);

ALTER TABLE `transactions` ADD CONSTRAINT `PK_TRANSACTIONS` PRIMARY KEY (
	`id`
);

ALTER TABLE `breeds` ADD CONSTRAINT `PK_BREEDS` PRIMARY KEY (
	`id`
);

ALTER TABLE `pet_consumables` ADD CONSTRAINT `PK_PET_CONSUMABLES` PRIMARY KEY (
	`id`
);

ALTER TABLE `groups` ADD CONSTRAINT `PK_GROUPS` PRIMARY KEY (
	`id`
);

ALTER TABLE `users` ADD CONSTRAINT `PK_USERS` PRIMARY KEY (
	`id`
);

ALTER TABLE `pet_vaccinations` ADD CONSTRAINT `PK_PET_VACCINATIONS` PRIMARY KEY (
	`id`
);

