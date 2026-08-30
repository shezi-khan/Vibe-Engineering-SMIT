-- Seed script for boards and sample data
-- This creates sample boards for testing purposes

-- Note: In production, user_profiles are created via triggers when users sign up
-- For testing, we'll assume users exist in auth.users

-- Create a sample board for the first test user
-- INSERT INTO boards (owner_id, title, description) VALUES
--   ((select id from auth.users limit 1), 'Product Development', 'Main product development board');

-- Create columns for the board
-- INSERT INTO columns (board_id, title, position) VALUES
--   ((select id from boards order by created_at desc limit 1), 'Backlog', 0),
--   ((select id from boards order by created_at desc limit 1), 'To Do', 1),
--   ((select id from boards order by created_at desc limit 1), 'In Progress', 2),
--   ((select id from boards order by created_at desc limit 1), 'Review', 3),
--   ((select id from boards order by created_at desc limit 1), 'Done', 4);

-- Add sample cards
-- INSERT INTO cards (board_id, column_id, title, details, priority, position) VALUES
--   ((select board_id from columns order by created_at desc limit 5 offset 0),
--    (select id from columns where position = 0 order by created_at desc limit 1),
--    'Set up project repo', 'Initialize the repository and add base tooling.', 'high', 0),
--   ((select board_id from columns order by created_at desc limit 5 offset 0),
--    (select id from columns where position = 1 order by created_at desc limit 1),
--    'Design database schema', 'Draft tables for columns and cards.', 'high', 0),
--   ((select board_id from columns order by created_at desc limit 5 offset 0),
--    (select id from columns where position = 2 order by created_at desc limit 1),
--    'Build drag-and-drop', 'Implement dnd-kit for moving cards between columns.', 'medium', 0),
--   ((select board_id from columns order by created_at desc limit 5 offset 0),
--    (select id from columns where position = 3 order by created_at desc limit 1),
--    'Review auth flow', 'Double-check the login and sign-up experience.', 'medium', 0),
--   ((select board_id from columns order by created_at desc limit 5 offset 0),
--    (select id from columns where position = 4 order by created_at desc limit 1),
--    'Choose color scheme', 'Finalized accent, primary, and text colors.', 'low', 0);

-- The above queries are commented out because they require actual auth.users to exist
-- Seed data will be created programmatically when users first sign in
