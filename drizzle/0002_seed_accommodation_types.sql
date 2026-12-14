INSERT INTO "accommodation_types" ("name") VALUES
  ('Villa'),
  ('Homestay'),
  ('Khách sạn'),
  ('Resort'),
  ('Căn hộ')
ON CONFLICT ("name") DO NOTHING;
