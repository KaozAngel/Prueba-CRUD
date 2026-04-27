create table sterilization_orders (
    id bigserial primary key,
    instrument_set varchar(120) not null,
    hospital_area varchar(80) not null,
    responsible_technician varchar(80) not null,
    method varchar(40) not null,
    status varchar(30) not null,
    priority integer not null check (priority between 1 and 5),
    received_at timestamp not null,
    due_at timestamp,
    observations varchar(500),
    created_at timestamp not null,
    updated_at timestamp not null
);

create index idx_sterilization_orders_status on sterilization_orders(status);
create index idx_sterilization_orders_priority on sterilization_orders(priority);
