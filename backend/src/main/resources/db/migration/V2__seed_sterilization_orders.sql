insert into sterilization_orders
(instrument_set, hospital_area, responsible_technician, method, status, priority, received_at, due_at, observations, created_at, updated_at)
values
('Set laparoscopico premium', 'Quirofano central', 'Andrea Salas', 'Autoclave vapor', 'QUALITY_CHECK', 5, '2026-04-26 07:30:00', '2026-04-26 12:00:00', 'Indicador biologico en validacion.', current_timestamp, current_timestamp),
('Caja de trauma ortopedico', 'Emergencia', 'Marco Rios', 'Plasma peroxido', 'IN_STERILIZATION', 4, '2026-04-26 06:10:00', '2026-04-26 14:30:00', 'Material termosensible.', current_timestamp, current_timestamp),
('Kit cesarea nocturno', 'Maternidad', 'Lucia Torres', 'Autoclave vapor', 'RECEIVED', 3, '2026-04-26 09:20:00', '2026-04-26 18:00:00', 'Priorizar por programacion de sala.', current_timestamp, current_timestamp),
('Set odontologico 12 piezas', 'Odontologia', 'Rafael Medina', 'Calor seco', 'RELEASED', 2, '2026-04-25 08:00:00', '2026-04-25 13:00:00', 'Liberado para despacho.', current_timestamp, current_timestamp);
