-- Production Data Seed Script
-- Run this in your production database via the Database pane > Production > My data > Edit

-- Credit Packages
INSERT INTO credit_packages (id, credits, price_per_credit, total_price, is_popular, is_active, sort_order, discount_percent) VALUES
(1, 1, '55.00', '55.00', false, true, 0, 0),
(2, 2, '55.00', '110.00', false, true, 1, 5),
(3, 5, '55.00', '275.00', false, true, 2, 10),
(4, 10, '55.00', '550.00', true, true, 3, 15),
(5, 25, '55.00', '1375.00', false, true, 4, 20),
(6, 50, '55.00', '2750.00', false, true, 5, 25),
(7, 100, '55.00', '5500.00', false, true, 6, 30)
ON CONFLICT (id) DO NOTHING;

-- Tuning Groups
INSERT INTO tuning_groups (id, name, credits, description, is_active, sort_order, price_euro) VALUES
(1, 'Car Stage 1', '1.00', '', true, 0, '0.00'),
(2, 'Car Stage 2', '2.00', '', true, 1, '0.00'),
(3, 'Car Stage 3', '6.00', '', true, 2, '0.00'),
(4, 'Car ECO Tuning', '1.00', '', true, 3, '0.00'),
(5, 'Standalone options (DPF, AdBlue, EGR, ...)', '0.00', '', true, 4, '0.00'),
(6, 'TCU Automatic Stage 1', '1.00', '', true, 5, '0.00'),
(7, 'TCU Automatic Stage 2', '1.50', '', true, 6, '0.00'),
(8, 'E85 Flexfuel', '2.00', '', true, 7, '0.00'),
(9, 'Unlock NO READ ECU', '1.00', '', true, 8, '0.00'),
(10, 'Immo Off', '1.00', '', true, 9, '0.00'),
(11, 'Original file request', '0.50', '', true, 10, '0.00'),
(12, 'Back to stock', '0.50', '', true, 11, '0.00')
ON CONFLICT (id) DO NOTHING;

-- Tuning Options
INSERT INTO tuning_options (id, name, credits, price_euro, description, is_active, sort_order) VALUES
(1, 'DPF/OPF', '1.00', '55.00', 'DPF Removal. Please provide the complete DTC codes stored in the system. We need them to remove the DPF from the software correctly.', true, 0),
(2, 'EGR Block/Remove', '0.50', '27.50', 'Modify the ECU to disable or block the EGR system. Provide the complete list of DTCs currently stored in the ECU (full fault codes and descriptions) — we need them to finish the modification.', true, 1),
(3, 'DPF & EGR', '1.20', '66.00', 'DPF + EGR Removal. Please provide the full DTC codes stored on the system. We need them to complete the job.', true, 3),
(4, 'MAF Removal', '0.50', '27.50', 'If possible.', true, 4),
(5, 'Vmax', '0.50', '27.50', 'Removal of maximum speed limit. Vmax, If data is available please write down current Vmax.', true, 5),
(6, 'DTC/P-code remove', '0.50', '27.50', 'Clear DTC or P-code from the ECU. Please provide the full DTC/P-codes stored on the system. We need them to complete the job.', true, 6)
ON CONFLICT (id) DO NOTHING;

-- Tuning Option to Group Mappings
INSERT INTO tuning_option_groups (tuning_option_id, tuning_group_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5),
(2, 1), (2, 2), (2, 3), (2, 4), (2, 5),
(3, 1), (3, 2), (3, 3), (3, 4), (3, 5),
(4, 1), (4, 2), (4, 3), (4, 4), (4, 5),
(5, 1), (5, 2), (5, 3), (5, 4), (5, 5),
(6, 1), (6, 2), (6, 3), (6, 4), (6, 5)
ON CONFLICT DO NOTHING;

-- Reset sequences to avoid ID conflicts with future inserts
SELECT setval('credit_packages_id_seq', (SELECT MAX(id) FROM credit_packages));
SELECT setval('tuning_groups_id_seq', (SELECT MAX(id) FROM tuning_groups));
SELECT setval('tuning_options_id_seq', (SELECT MAX(id) FROM tuning_options));
SELECT setval('tuning_option_groups_id_seq', (SELECT MAX(id) FROM tuning_option_groups));
