# MF Frontend

A modern React frontend for viewing mutual fund NAV history and performance data.

## Features

- **Dashboard**: Overview of selected mutual fund schemes with NAV charts
- **Scheme Selector**: Browse and select from available mutual fund schemes
- **NAV History**: Detailed view of individual scheme performance over time
- **Interactive Charts**: Visualize NAV trends using Recharts
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Data**: Fetches live data from the MF Backend API

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **React Query** for data fetching and caching
- **React Router** for navigation
- **Recharts** for data visualization
- **Axios** for API calls

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MF Backend running on `http://localhost:3000`

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3001](http://localhost:3001) in your browser

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main layout with navigation
│   ├── NavChart.tsx    # NAV history chart component
│   └── SchemeCard.tsx  # Scheme selection card
├── pages/              # Route components
│   ├── Dashboard.tsx   # Main dashboard with scheme selection
│   ├── NavHistory.tsx  # Individual scheme history view
│   └── SchemeSelector.tsx # Browse all schemes
├── App.tsx             # Main app component with routing
├── main.tsx            # App entry point
└── index.css           # Global styles with Tailwind
```

## API Integration

The frontend connects to the MF Backend API endpoints:

- `GET /api/v1/seed/schemes/list` - Get available schemes
- `GET /api/v1/nav/:schemeCode` - Get NAV history for a scheme
- `GET /api/v1/nav/:schemeCode/latest` - Get latest NAV for a scheme

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Key Features

1. **Scheme Selection**: Users can select multiple schemes to compare their performance
2. **Interactive Charts**: Hover over chart points to see exact NAV values and dates
3. **Responsive Design**: Adapts to different screen sizes
4. **Loading States**: Shows loading indicators while fetching data
5. **Error Handling**: Displays user-friendly error messages
6. **Navigation**: Easy navigation between dashboard, scheme selector, and individual scheme views

## Contributing

1. Follow the existing code style and structure
2. Add TypeScript types for all new components and data structures
3. Use React Query for data fetching
4. Test components on different screen sizes
5. Update this README if adding new features