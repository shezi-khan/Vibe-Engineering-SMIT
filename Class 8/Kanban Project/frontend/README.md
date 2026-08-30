# Kanban Project Management Application

A modern, full-featured project management application built with Next.js, Supabase, and React. Manage multiple boards, collaborate with team members, and track project progress with an intuitive kanban interface.

## Features

### Core Features
- Multiple Kanban boards per user with ownership
- Drag-and-drop card management between columns
- 5 customizable columns per board
- Rich card details (title, description, priority, due date, assignee)
- Real-time board updates

### User Management
- Secure authentication with Supabase Auth (email + password)
- User profiles with display names and settings
- Account management and preferences

### Board Collaboration
- Share boards with team members
- Role-based access control (viewer, editor, admin)
- Board member management
- Real-time presence indicators

### Card Features
- Priority levels (low, medium, high, urgent)
- Due dates for cards
- Card assignees
- Labels and tags
- Card comments and discussions
- Full-text search across cards and details
- Advanced filtering by priority, assignee, due date, and labels
- Inline card editing

### Collaboration Features
- Comments on cards for team discussions
- Activity feed showing board changes
- Member roles with granular permissions
- Change history tracking

## Tech Stack

- **Frontend**: Next.js 16 with App Router, React 19
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Drag & Drop**: dnd-kit
- **Validation**: Zod
- **Testing**: Jest, React Testing Library, Playwright
- **Linting**: ESLint

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Git

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

4. Configure your `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_DB_PASSWORD=your_db_password  # For E2E tests
```

5. Set up the database:
   - Run the migration in `supabase/migration.sql` in your Supabase console
   - The migration creates all tables with proper RLS policies
   - Optionally run `supabase/seed-boards.sql` for sample data

6. Start the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser

## Development

### Running Tests

```bash
# Run unit and component tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run E2E tests (requires SUPABASE_DB_PASSWORD)
npm run test:e2e
```

### Building

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
npx tsc --noEmit
```

## Project Structure

```
src/
├── app/
│   ├── api/              # API routes (boards, cards, comments, search)
│   ├── boards/           # Board management pages
│   ├── profile/          # User profile and settings
│   ├── login/            # Authentication pages
│   ├── layout.tsx        # App layout with header
│   └── page.tsx          # Main board view
├── components/           # React components
│   ├── Board.tsx         # Main board component
│   ├── Column.tsx        # Column component
│   ├── CardItem.tsx      # Card component
│   ├── BoardSwitcher.tsx # Board selection dropdown
│   ├── CardSearch.tsx    # Search and filter panel
│   ├── CardComments.tsx  # Comments modal
│   ├── CardDetail.tsx    # Card details modal
│   ├── ActivityFeed.tsx  # Activity log display
│   └── UserProfile.tsx   # User menu
├── lib/
│   ├── actions.ts        # Card operations
│   ├── board-actions.ts  # Board operations
│   ├── comment-actions.ts # Comment operations
│   ├── types.ts          # TypeScript types
│   ├── validation.ts     # Input validation schemas
│   └── supabase/         # Supabase client setup
└── hooks/                # Custom React hooks

e2e/                      # Playwright E2E tests

supabase/
├── migration.sql         # Database schema and RLS
└── seed-boards.sql       # Sample data
```

## API Routes

### Boards
- `GET /api/boards` - List user's boards and shared boards
- `GET /api/boards/[id]` - Get board with columns and cards

### Cards
- `POST /api/cards` - Create new card
- `GET /api/cards/[id]` - Get card details
- `DELETE /api/cards/[id]` - Delete card
- `POST /api/cards/reorder` - Batch update card positions

### Columns
- `POST /api/columns/rename` - Rename column

### Comments
- `GET /api/comments?card_id=<id>` - Get card comments
- `POST /api/comments` - Add comment

### Search
- `GET /api/search?board_id=<id>&q=<query>&priority=<priority>` - Search cards

### Activity
- `GET /api/activity?board_id=<id>&limit=<limit>` - Get activity feed

## Database Schema

### Boards & Structure
- `boards` - Project boards with owner and timestamps
- `columns` - Board columns (5 per board)
- `cards` - Task cards with metadata (priority, due date, assignee)
- `labels` - Tags for organizing cards
- `card_labels` - Many-to-many card-label relationship

### User & Collaboration
- `user_profiles` - User information and settings
- `board_members` - Board sharing with role-based permissions
- `comments` - Card discussions
- `activity_logs` - Change history for auditing

### Security
- All tables have Row-Level Security (RLS) enabled
- Policies ensure users only access their own data
- Role-based access control (viewer/editor/admin)

## Authentication & Authorization

### Authentication
- Email/password registration and login via Supabase Auth
- Secure session management with HTTP-only cookies

### Authorization
- RLS policies enforce data access
- Board ownership and member roles control permissions
- Users can create, share, and manage boards

### Board Roles
- **Owner**: Full control, can delete board and remove members
- **Admin**: Can edit cards, manage members (add/remove/change roles)
- **Editor**: Can create and edit cards
- **Viewer**: Read-only access

## Performance Optimizations

- Lazy loading of board data
- Optimized queries with database indexes
- Efficient drag-and-drop with local state updates
- Debounced API calls
- Code splitting with dynamic imports
- Memoized component rendering

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Android)

## Testing

The project includes comprehensive testing:

### Unit Tests (68+ tests)
- Validation schema tests
- Component logic tests
- Type safety verification

### E2E Tests
- Board creation and management
- Card CRUD operations
- Drag and drop functionality
- Search and filtering
- User authentication and profile management
- Multi-user scenarios

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes and ensure all tests pass: `npm run test`
3. Check for linting errors: `npm run lint`
4. Commit with clear messages
5. Push to your branch and create a pull request

## License

MIT

## Support

For issues, feature requests, or questions, please open a GitHub issue.

## Roadmap

- Real-time collaboration with WebSockets
- Notifications system
- Card templates and board templates
- Advanced reporting and analytics
- Mobile app with React Native
- Time tracking and estimation
- Recurring tasks and automation
