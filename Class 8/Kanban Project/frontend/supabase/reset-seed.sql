-- Resets the board to its canonical seeded state (used before e2e test runs).

delete from cards;

update columns set title = 'Backlog' where position = 0;
update columns set title = 'To Do' where position = 1;
update columns set title = 'In Progress' where position = 2;
update columns set title = 'Review' where position = 3;
update columns set title = 'Done' where position = 4;

insert into cards (column_id, title, details, position)
select c.id, v.title, v.details, v.position
from (values
  ('Backlog', 'Set up project repo', 'Initialize the repository and add base tooling.', 0),
  ('Backlog', 'Gather requirements', 'Collect requirements from stakeholders.', 1),
  ('To Do', 'Design database schema', 'Draft tables for columns and cards.', 0),
  ('To Do', 'Wireframe the board UI', 'Sketch the layout for the 5-column board.', 1),
  ('In Progress', 'Build drag-and-drop', 'Implement dnd-kit for moving cards between columns.', 0),
  ('Review', 'Review auth flow', 'Double-check the login and sign-up experience.', 0),
  ('Done', 'Choose color scheme', 'Finalized accent, primary, and text colors.', 0)
) as v(column_title, title, details, position)
join columns c on c.title = v.column_title;