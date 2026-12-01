-- Key/value store for state that does not deserve its own table: schedule map, tokens,
-- daily claims, cursors. agx_settings has fixed columns and silently drops anything new,
-- which is exactly why this exists.
CREATE TABLE IF NOT EXISTS agx_social (
  key text PRIMARY KEY,
  value text,
  updated timestamptz DEFAULT now()
);
