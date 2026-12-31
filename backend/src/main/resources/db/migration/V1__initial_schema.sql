create table users (
    id                 uuid primary key default uuidv7(),
    username           varchar(20) not null unique,
    name               varchar(50) not null,
    password           text not null,
    admin              boolean not null,
    totp_key           bytea not null,
    totp_confirmed     boolean not null,
    totp_last_step     bigint not null,
    totp_failures      integer not null,
    totp_locked_until  timestamptz,
    totp_recovery_code text
);

create table invitations (
    code       text primary key,
    admin      boolean not null,
    expires_at timestamptz not null
);

create table categories (
    id      uuid primary key default uuidv7(),
    user_id uuid not null references users on delete cascade,
    name    varchar(50) not null,
    icon    varchar(50) not null,
    color   varchar(7) not null,
    budget  numeric(12, 2) check (budget > 0),
    unique (id, user_id)
);
comment on column categories.budget is 'Planned expenses per month';

-- "Food" and "food" are the same name
create unique index on categories (user_id, lower(name));

create table transactions (
    id          uuid primary key default uuidv7(),
    user_id     uuid not null references users on delete cascade,
    category_id uuid not null,
    date        date not null,
    amount      numeric(12, 2) not null check (amount <> 0),
    description varchar(200) not null,
    -- Includes the user, so that nobody can use the category of someone else
    foreign key (category_id, user_id) references categories (id, user_id)
);
comment on column transactions.amount is 'Negative for expenses, positive for income';

create index on transactions (user_id, date);
create index on transactions (category_id, user_id);

-- The tables of Spring Session, see schema-postgresql.sql in spring-session-jdbc
create table spring_session (
    primary_id            char(36) primary key,
    session_id            char(36) not null unique,
    creation_time         bigint not null,
    last_access_time      bigint not null,
    max_inactive_interval integer not null,
    expiry_time           bigint not null,
    principal_name        varchar(100)
);

create index on spring_session (expiry_time);
create index on spring_session (principal_name);

create table spring_session_attributes (
    session_primary_id char(36) references spring_session on delete cascade,
    attribute_name     varchar(200),
    attribute_bytes    bytea not null,
    primary key (session_primary_id, attribute_name)
);
