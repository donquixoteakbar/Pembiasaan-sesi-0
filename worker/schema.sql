CREATE TABLE IF NOT EXISTS studio_queue_v1 (
 journal TEXT NOT NULL, pupil TEXT NOT NULL, code TEXT NOT NULL,
 ticket TEXT, proposal TEXT, status TEXT NOT NULL DEFAULT 'empty',
 changed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(journal,pupil)
);
CREATE TABLE IF NOT EXISTS studio_throttle_v1 (
 token TEXT PRIMARY KEY, start INTEGER NOT NULL, hits INTEGER NOT NULL
);
