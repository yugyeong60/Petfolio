create table breeds
(
    id         int auto_increment
        primary key,
    created_at datetime(6)         not null,
    updated_at datetime(6)         not null,
    name       varchar(64)         not null,
    species    enum ('CAT', 'DOG') not null
);

create table categories
(
    id         int auto_increment
        primary key,
    created_at datetime(6) not null,
    updated_at datetime(6) not null,
    name       varchar(64) not null
);

create table disease
(
    code       varchar(64) not null
        primary key,
    created_at datetime(6) not null,
    updated_at datetime(6) not null,
    name       varchar(64) not null
);

create table flyway_schema_history
(
    installed_rank int                                 not null
        primary key,
    version        varchar(50)                         null,
    description    varchar(200)                        not null,
    type           varchar(20)                         not null,
    script         varchar(1000)                       not null,
    checksum       int                                 null,
    installed_by   varchar(100)                        not null,
    installed_on   timestamp default CURRENT_TIMESTAMP not null,
    execution_time int                                 not null,
    success        tinyint(1)                          not null
);

create index flyway_schema_history_s_idx
    on flyway_schema_history (success);

create table `groups`
(
    id          int auto_increment
        primary key,
    created_at  datetime(6) not null,
    updated_at  datetime(6) not null,
    invite_code varchar(64) not null,
    name        varchar(64) null,
    constraint UKosxxb9ssw4g78s0cgtistpeqg
        unique (invite_code)
);

create table consumables
(
    id                  int auto_increment
        primary key,
    created_at          datetime(6)  not null,
    updated_at          datetime(6)  not null,
    last_purchase_date  date         null,
    name                varchar(256) not null,
    next_purchase_date  date         null,
    purchase_cycle_days int          not null,
    purchase_url        text         null,
    group_id            int          not null,
    constraint FKjlp1hd3ewkwocqqyivc3ns2ee
        foreign key (group_id) references `groups` (id)
);

create table pets
(
    id          int auto_increment
        primary key,
    created_at  datetime(6)             not null,
    updated_at  datetime(6)             not null,
    birthdate   date                    not null,
    gender      enum ('FEMALE', 'MALE') not null,
    image_url   text                    null,
    is_deleted  bit                     not null,
    is_neutered bit                     not null,
    name        varchar(64)             not null,
    weight      decimal(5, 2)           not null,
    breed_id    int                     not null,
    group_id    int                     not null,
    constraint FKiowwxcvcynxvm1qk43i1u2fr3
        foreign key (group_id) references `groups` (id),
    constraint FKr2wnqcmtrr16oaipocajcdn7w
        foreign key (breed_id) references breeds (id)
);

create table ai_disease_predictions
(
    id             int auto_increment
        primary key,
    created_at     datetime(6)   not null,
    updated_at     datetime(6)   not null,
    estimated_cost int           not null,
    probability    decimal(5, 2) not null,
    target_age     int           null,
    disease_code   varchar(64)   not null,
    pet_id         int           not null,
    constraint FKewnwpu2lfc4sr3df6sj53xqiv
        foreign key (pet_id) references pets (id),
    constraint FKf0flqlmkinmdrg6hq66m0iep4
        foreign key (disease_code) references disease (code)
);

create table pet_consumables
(
    id            int auto_increment
        primary key,
    created_at    datetime(6) not null,
    updated_at    datetime(6) not null,
    consumable_id int         not null,
    pet_id        int         not null,
    constraint FKbat9mo6ffeus8uq1fip1vv15o
        foreign key (consumable_id) references consumables (id),
    constraint FKs3e9uopshc59xlig7b4299381
        foreign key (pet_id) references pets (id)
);

create table pet_diseases
(
    id           int auto_increment
        primary key,
    created_at   datetime(6) not null,
    updated_at   datetime(6) not null,
    disease_code varchar(64) not null,
    pet_id       int         not null,
    constraint FKhhj47cbmt296geern6yv3lbfo
        foreign key (disease_code) references disease (code),
    constraint FKmm6y69htvb29ntj1c1x40h8o7
        foreign key (pet_id) references pets (id)
);

create table stickers
(
    id          int auto_increment
        primary key,
    created_at  datetime(6) not null,
    updated_at  datetime(6) not null,
    category_id int         not null,
    image_url   text        not null,
    pet_id      int         not null,
    constraint FKfqyo3aacmg1aew0gkgth6e4tu
        foreign key (pet_id) references pets (id)
);

create table users
(
    id          int auto_increment
        primary key,
    created_at  datetime(6)                not null,
    updated_at  datetime(6)                not null,
    email       varchar(256)               not null,
    image_url   text                       null,
    name        varchar(64)                not null,
    nickname    varchar(64)                null,
    password    varchar(128)               null,
    provider    enum ('GOOGLE', 'LOCAL')   not null,
    role        enum ('GUEST', 'HOST')     not null,
    status      enum ('ACTIVE', 'DELETED') not null,
    user_tokens text                       not null,
    group_id    int                        null,
    constraint UK6dotkott2kjsp8vw4d0m25fb7
        unique (email),
    constraint FKkn9793748gm8ivdst52b37e7p
        foreign key (group_id) references `groups` (id)
);

create table cards
(
    id               int auto_increment
        primary key,
    card_issuer_name varchar(255) null,
    card_name        varchar(255) null,
    card_no          varchar(255) not null,
    card_unique_no   varchar(255) null,
    cvc              varchar(255) not null,
    user_id          int          not null,
    constraint FKcmanafgwbibfijy2o5isfk3d5
        foreign key (user_id) references users (id)
);

create table transactions
(
    id               bigint auto_increment
        primary key,
    created_at       datetime(6)  not null,
    updated_at       datetime(6)  not null,
    amount           bigint       not null,
    is_pet_expense   bit          not null,
    merchant_name    varchar(128) null,
    transaction_date datetime(6)  not null,
    card_id          int          not null,
    category_id      int          null,
    constraint FKjxdscq0bxpy0pl465vvsqc89j
        foreign key (card_id) references cards (id),
    constraint FKsqqi7sneo04kast0o138h19mv
        foreign key (category_id) references categories (id)
);

create table transaction_details
(
    id             bigint auto_increment
        primary key,
    created_at     datetime(6)  not null,
    updated_at     datetime(6)  not null,
    amount         bigint       not null,
    memo           varchar(256) null,
    category_id    int          not null,
    transaction_id bigint       not null,
    constraint FKe5ekfddlm8lfuxep0mnu8vh9r
        foreign key (category_id) references categories (id),
    constraint FKm5vjjt9jqvf7y69innpgqnipr
        foreign key (transaction_id) references transactions (id)
);

create table transaction_detail_pets
(
    id                    bigint auto_increment
        primary key,
    created_at            datetime(6) not null,
    updated_at            datetime(6) not null,
    allocated_amount      bigint      null,
    pet_id                int         not null,
    transaction_detail_id bigint      not null,
    constraint FK620u1p84pn8puenxx3vspj31x
        foreign key (transaction_detail_id) references transaction_details (id)
);

create table vaccines
(
    id           int auto_increment
        primary key,
    created_at   datetime(6)         not null,
    updated_at   datetime(6)         not null,
    name         varchar(64)         not null,
    species      enum ('CAT', 'DOG') not null,
    total_rounds int                 not null
);

create table pet_vaccinations
(
    id               int auto_increment
        primary key,
    created_at       datetime(6) not null,
    updated_at       datetime(6) not null,
    current_round    int         not null,
    next_due_date    date        null,
    vaccination_date date        not null,
    pet_id           int         not null,
    vaccine_id       int         not null,
    constraint FK85e241hsdjoxbqixbast2qp2n
        foreign key (vaccine_id) references vaccines (id),
    constraint FKqw2f3i8hcxlt4i6qw0rqd7dw4
        foreign key (pet_id) references pets (id)
);

