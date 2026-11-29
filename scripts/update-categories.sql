INSERT INTO categories (name, description, icon_url)
VALUES 
('Spices, Salt & Sugar', 'Authentic whole spices, masalas, and sweeteners', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200'),
('Personal Care & Hygiene', 'Soaps, toothpastes, shampoos, and skin care', 'https://images.unsplash.com/photo-1607006314605-fac4c5208f51?w=200')
ON CONFLICT (name) DO UPDATE SET 
    description = EXCLUDED.description, 
    icon_url = EXCLUDED.icon_url;
