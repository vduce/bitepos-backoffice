-- Create allergen_type enum with new German standard allergen values
-- Run this query in your Supabase SQL editor

CREATE TYPE allergen_type AS ENUM (
    'glutenhaltige',
    'krebstiere', 
    'eier',
    'fisch',
    'erdnusse',
    'sojabohnen',
    'milch',
    'schalenfruchte',
    'sellerie',
    'senf',
    'sesam',
    'schwefeloxid_sulfite',
    'lupinen',
    'weichtiere',
    'farbstoffe',
    'konservierungsstoffe',
    'antioxidationsmittel',
    'zitronensaure',
    'lecithin',
    'phosphat',
    'nitripokelsalz',
    'milcheiweiss',
    'koffein',
    'chinin',
    'sussstoff',
    'phenylalaninquelle',
    'gewachst',
    'taurin',
    'sulfite',
    'natriumnitrat',
    'sauerungsmittel',
    'stabilisator',
    'laktose',
    'geschmacksverstarker'
);

-- Optional: Verify the enum was created successfully
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'allergen_type')
ORDER BY enumsortorder;
