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