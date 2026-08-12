# Sneaker Drop Frontend

Real-time high-traffic inventory system for limited edition sneaker drops.

## Tech Stack

- **Framework**: React + Vite
- **State Management**: Redux Toolkit + RTK Query
- **UI Components**: shadcn/ui + Tailwind CSS
- **Real-time**: Socket.io Client
- **Routing**: React Router DOM

## Setup

```bash
npm install
```

## Environment Variables

Create `.env` file:

```env
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=http://localhost:3001
```

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Project Structure

```
src/
├── app/
│   └── store.js              # Redux store configuration
├── features/
│   ├── auth/
│   │   └── authApi.js        # Auth API (login, register)
│   ├── drops/
│   │   └── dropsApi.js       # Drops API (CRUD)
│   ├── reservations/
│   │   └── reservationsApi.js # Reservations API
│   ├── purchases/
│   │   └── purchasesApi.js   # Purchases API
│   └── ui/
│       └── uiSlice.js        # UI state (user, toasts)
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── DropCard.jsx          # Product card with reserve button
│   ├── Sidebar.jsx           # Active reservations sidebar
│   ├── CreateDropModal.jsx   # Create new drop modal
│   └── ProtectedRoute.jsx    # Auth route guard
├── pages/
│   ├── LoginPage.jsx         # Login/Register page
│   └── DashboardPage.jsx     # Main dashboard
├── hooks/
│   └── useSocket.js          # Socket.io hook
├── lib/
│   └── utils.js              # Utility functions
├── App.jsx                   # Router setup
└── main.jsx                  # Entry point
```

## Features

### Authentication
- Login with username/password
- Register new account
- JWT token stored in localStorage
- Auto-redirect on expired token

### Dashboard
- Grid view of all sneaker drops
- Real-time stock count updates
- Recent buyers activity feed
- "New Drop" button to create drops

### Reservations
- Click "Reserve" to hold an item
- 60-second countdown timer
- "Complete Purchase" button to finalize
- Cancel reservation from sidebar
- Auto-expire when timer runs out

### Real-time Updates
- Stock updates broadcast via WebSocket
- Works across multiple browser tabs
- No page refresh needed

## API Integration

All API calls use RTK Query with automatic:
- Token injection via `prepareHeaders`
- 401 error handling (redirect to login)
- Cache invalidation on mutations

```javascript
// Example usage
const { data: drops } = useGetDropsQuery();
const [reserve, { isLoading }] = useReserveMutation();
```

## State Management

### Redux Store Slices
- `authApi` - Authentication state
- `dropsApi` - Drops data with caching
- `reservationsApi` - Reservation mutations
- `purchasesApi` - Purchase mutations
- `ui` - Current user, toasts

### Local State
- `reservations` - Active reservations in sidebar
- `isCreateModalOpen` - Modal visibility

## Components

### DropCard
- Displays drop name, price, stock
- Reserve button with loading state
- Shows recent buyers list

### Sidebar
- Active reservations list
- Countdown timer per reservation
- Buy Now and Cancel buttons

### CreateDropModal
- Form to create new drops
- Validates required fields
- Shows loading during creation

## Styling

Uses shadcn/ui components with Tailwind CSS:
- Button, Card, Badge components
- Responsive grid layout
- Loading states with spinner
- Toast notifications

## Testing Real-time

1. Open two browser tabs
2. Login with different users on each
3. Reserve an item on Tab A
4. Stock should update on Tab B automatically
