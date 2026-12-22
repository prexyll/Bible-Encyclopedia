-- Schema v27: map corrections (owner-approved audit, 2026-12-22).
UPDATE dataset_record SET payload=replace(payload,'"sure":"sure"','"sure":"likely"') WHERE asset_path='data/places.js' AND dataset_name='PLACES' AND record_key IN ('moriah','memphis');
UPDATE dataset_record SET payload=replace(payload,'"ephesus","caesarea"]','"ephesus","caesarea","antioch"]') WHERE asset_path='data/places.js' AND dataset_name='MAP_EVENTS' AND record_key='45';
UPDATE dataset_record SET payload=replace(payload,'"tyre","jerusalem"]','"tyre","ptolemais","caesarea","jerusalem"]') WHERE asset_path='data/places.js' AND dataset_name='MAP_EVENTS' AND record_key='46';
UPDATE dataset_record SET payload=replace(payload,'Acts 19:1-10;','Acts 18:23; Acts 19:1-10;') WHERE asset_path='data/places.js' AND dataset_name='MAP_EVENTS' AND record_key='46';
INSERT INTO dataset_record SELECT asset_path,dataset_name,(SELECT max(ordinal)+1 FROM dataset_record WHERE asset_path='data/places.js' AND dataset_name='PLACES'),'ptolemais','{"id":"ptolemais","n":"Ptolemais","now":"Akko","near":"","land":"Israel","lat":32.93,"lon":35.07,"sure":"sure"}' FROM dataset_record WHERE asset_path='data/places.js' AND dataset_name='PLACES' AND record_key='caesarea';
UPDATE dataset SET record_count=record_count+1 WHERE asset_path='data/places.js' AND name='PLACES';
