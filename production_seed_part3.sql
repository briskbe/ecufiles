INSERT INTO tuning_options (id, name, credits, price_euro, description, is_active, sort_order) VALUES
(1, 'DPF/OPF', '1.00', '55.00', 'DPF Removal. Please provide the complete DTC codes stored in the system.', true, 0),
(2, 'EGR Block/Remove', '0.50', '27.50', 'Modify the ECU to disable or block the EGR system.', true, 1),
(3, 'DPF and EGR', '1.20', '66.00', 'DPF plus EGR Removal.', true, 3),
(4, 'MAF Removal', '0.50', '27.50', 'If possible.', true, 4),
(5, 'Vmax', '0.50', '27.50', 'Removal of maximum speed limit.', true, 5),
(6, 'DTC/P-code remove', '0.50', '27.50', 'Clear DTC or P-code from the ECU.', true, 6)
ON CONFLICT (id) DO NOTHING;