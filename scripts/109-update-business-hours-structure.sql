-- Update business hours structure to support lunch and dinner slots
-- This will modify existing restaurants to have the new format

UPDATE restaurants 
SET business_hours = jsonb_build_object(
  'monday', jsonb_build_object(
    'lunch', jsonb_build_object('open', '11:30', 'close', '15:00', 'closed', false),
    'dinner', jsonb_build_object('open', '17:30', 'close', '22:00', 'closed', false)
  ),
  'tuesday', jsonb_build_object(
    'lunch', jsonb_build_object('open', '11:30', 'close', '15:00', 'closed', false),
    'dinner', jsonb_build_object('open', '17:30', 'close', '22:00', 'closed', false)
  ),
  'wednesday', jsonb_build_object(
    'lunch', jsonb_build_object('open', '11:30', 'close', '15:00', 'closed', false),
    'dinner', jsonb_build_object('open', '17:30', 'close', '22:00', 'closed', false)
  ),
  'thursday', jsonb_build_object(
    'lunch', jsonb_build_object('open', '11:30', 'close', '15:00', 'closed', false),
    'dinner', jsonb_build_object('open', '17:30', 'close', '22:00', 'closed', false)
  ),
  'friday', jsonb_build_object(
    'lunch', jsonb_build_object('open', '11:30', 'close', '15:00', 'closed', false),
    'dinner', jsonb_build_object('open', '17:30', 'close', '23:00', 'closed', false)
  ),
  'saturday', jsonb_build_object(
    'lunch', jsonb_build_object('open', '12:00', 'close', '15:00', 'closed', false),
    'dinner', jsonb_build_object('open', '17:30', 'close', '23:00', 'closed', false)
  ),
  'sunday', jsonb_build_object(
    'lunch', jsonb_build_object('open', '12:00', 'close', '15:00', 'closed', false),
    'dinner', jsonb_build_object('open', '17:30', 'close', '21:00', 'closed', false)
  )
)
WHERE business_hours IS NOT NULL;
