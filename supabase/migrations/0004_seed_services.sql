-- PLACEHOLDER services copied from the website's sample menu. Replace names/prices in the admin dashboard before launch.
insert into public.services (slug,name,description,price,duration,category,is_addon,sort_order) values
('classic','Classic Manicure','Shaping, cuticle care and a polished finish.',150000,45,'Signature Manicure',false,1),
('gel','Gel Manicure','Long-wear colour with a glass-like shine.',220000,60,'Signature Manicure',false,2),
('ritual','The Signature Ritual','Full preparation, gel colour and a slow hand massage.',320000,90,'Signature Manicure',false,3),
('minimal','Minimal Art','One or two considered accents on a soft base.',280000,90,'Nail Art & Design',false,4),
('french','French & Chrome','Reimagined tips in sheer, burgundy or mirror finishes.',340000,90,'Nail Art & Design',false,5),
('sculpted3d','Sculptural 3D Set','Hand-built blooms, bows and fine metallic detail.',480000,120,'Nail Art & Design',false,6),
('bespoke','Bespoke Design','A full custom set, drawn from your reference.',600000,150,'Nail Art & Design',false,7),
('softgel','Soft Gel Extensions','Lightweight, flexible extensions in your chosen shape.',420000,120,'Nail Extensions',false,8),
('sculpt','Sculpted Extensions','Custom-sculpted length with a refined structure.',520000,150,'Nail Extensions',false,9),
('refill','Refill','Maintenance for an existing set.',300000,90,'Nail Extensions',false,10),
('removal','Gel Removal','Careful removal that protects the natural nail.',60000,30,'Additional Treatments',false,11),
('repair','Nail Repair','Per nail. Restores a chip or break.',30000,15,'Additional Treatments',false,12),
('spa','Hand Spa Treatment','Exfoliation, mask and massage for the hands.',120000,30,'Additional Treatments',false,13),
('a-chrome','Chrome Finish','A mirror or pearl overlay.',45000,10,'Add-ons',true,14),
('a-charms','Charms & Crystals','Per nail, placed by hand.',15000,10,'Add-ons',true,15),
('a-massage','Hand Massage','Added to any manicure.',50000,15,'Add-ons',true,16)
on conflict (slug) do nothing;
