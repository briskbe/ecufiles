INSERT INTO credit_packages (id, credits, price_per_credit, total_price, is_popular, is_active, sort_order, discount_percent) VALUES
(1, 1, '55.00', '55.00', false, true, 0, 0),
(2, 2, '55.00', '110.00', false, true, 1, 5),
(3, 5, '55.00', '275.00', false, true, 2, 10),
(4, 10, '55.00', '550.00', true, true, 3, 15),
(5, 25, '55.00', '1375.00', false, true, 4, 20),
(6, 50, '55.00', '2750.00', false, true, 5, 25),
(7, 100, '55.00', '5500.00', false, true, 6, 30)
ON CONFLICT (id) DO NOTHING;