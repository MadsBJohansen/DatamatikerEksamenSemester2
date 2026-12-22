-- Ekstra øvedata, som kun findes i træningen (ikke i Bilabonnement-repoet).
-- En inaktiv bruger, så opgaven "Aktive brugere pr. rolle" har noget at filtrere fra.
INSERT INTO user (first_name, last_name, username, password_hash, role, active)
VALUES ('Ida', 'Iversen', 'ida', 'x', 'DATA_REGISTRATION', FALSE);

-- En skadesrapport, der ikke er afsluttet endnu (får id 97), til opgaven "Afslut skadesrapport".
-- Kontrakt 143 (bil 47) er returneret og har ingen rapport i initData.sql.
INSERT INTO damage_report (contract_id, user_id, date, finished)
VALUES (143, 5, '2026-12-05', FALSE);
