SELECT setval('credit_packages_id_seq', COALESCE((SELECT MAX(id) FROM credit_packages), 0) + 1);
SELECT setval('tuning_groups_id_seq', COALESCE((SELECT MAX(id) FROM tuning_groups), 0) + 1);
SELECT setval('tuning_options_id_seq', COALESCE((SELECT MAX(id) FROM tuning_options), 0) + 1);
SELECT setval('tuning_option_groups_id_seq', COALESCE((SELECT MAX(id) FROM tuning_option_groups), 0) + 1);
SELECT setval('companies_id_seq', COALESCE((SELECT MAX(id) FROM companies), 0) + 1);