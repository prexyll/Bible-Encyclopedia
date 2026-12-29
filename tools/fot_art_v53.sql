-- v53, last part: the v5 picture of the Samaritan woman gets the neutral values the review export requires, as v51 gave
-- the other drafts. json_insert adds only what is missing. The record stays a draft, and lesson J09 has no picture yet.
UPDATE children_course SET payload=json_insert(payload,'$.art.assets."POS-SAMARITAN-WOMAN-TALK".lighting','neutral','$.art.assets."POS-SAMARITAN-WOMAN-TALK".expression','none','$.art.assets."POS-SAMARITAN-WOMAN-TALK".attachments',json('{}')) WHERE id=1;
