# API Compare Tool

A lightweight web-based tool for comparing API performance with real-time analytics and visual reports.

## Features

- 🚀 **Parallel Testing** - Test multiple APIs concurrently, not sequentially
- 📊 **Statistical Analysis** - Min, max, mean, median, p95, p99 metrics
- 📈 **Visual Reports** - Interactive charts and exportable reports
- ⚡ **Real-time Updates** - Live progress tracking during tests
- 🎯 **Accurate Timing** - High-precision performance measurement
- 💾 **Multiple Export Formats** - JSON, CSV, HTML reports
- 📋 **cURL Import** - Import API configs from Postman or Chrome cURL commands
- 📊 **Report Viewer** - Import and visualize previously exported JSON reports on a dedicated page
- 🖨️ **Print Reports** - Print-friendly report layout for documentation

## Tech Stack

- **Backend**: Node.js + TypeScript + Express
- **Frontend**: Svelte + Vite
- **Testing**: Axios with performance interceptors
- **Charts**: Chart.js

## Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or pnpm

### Installation

```bash
# Clone or navigate to the project directory
cd API-Compare

# Install all dependencies
npm run install:all
```

### Development

```bash
# Start both backend and frontend in development mode
npm run dev

# Or run separately:
npm run dev:backend  # Backend on http://localhost:3000
npm run dev:frontend # Frontend on http://localhost:5173
```

### Production Build

```bash
# Build both frontend and backend
npm run build

# Start production server
npm start
```

## Usage

### Running Comparisons

1. Open http://localhost:5173 in your browser
2. Add API endpoints to compare:
   - Manually enter URL, method, headers, body
   - OR click "📋 Import from cURL" to paste Postman/Chrome cURL commands
3. Configure test parameters (iterations, concurrency, timeout)
4. Click "▶️ Run Comparison" to start testing
5. View real-time progress and results
6. Export reports in JSON or CSV format

### Viewing Saved Reports

1. Click "📊 View Saved Report" button
2. Upload a previously exported JSON file or paste the JSON data
3. View the complete report with all charts and statistics on a dedicated page
4. Use the "🖨️ Print Report" button to print or save as PDF
5. Click "← Back to Main" to return to the comparison tool

## Project Structure

```
API-Compare/
├── backend/              # Node.js + TypeScript backend
│   ├── src/
│   │   ├── core/        # API testing engine
│   │   ├── routes/      # Express routes
│   │   ├── types/       # TypeScript types
│   │   └── index.ts     # Server entry point
│   └── package.json
├── frontend/            # Svelte frontend
│   ├── src/
│   │   ├── components/  # Svelte components
│   │   ├── lib/        # Utilities and API client
│   │   └── App.svelte  # Main app component
│   └── package.json
└── package.json        # Root workspace config
```

## Configuration

Copy `.env.example` to `.env` and adjust settings:

- `PORT` - Backend server port (default: 3000)
- `MAX_CONCURRENT_REQUESTS` - Max parallel requests (default: 50)
- `DEFAULT_TIMEOUT` - Request timeout in ms (default: 30000)
- `MAX_ITERATIONS` - Maximum test iterations (default: 1000)

## API Endpoints

### POST `/api/compare`
Start a new API comparison test

**Request Body:**
```json
{
  "apis": [
    {
      "name": "API 1",
      "url": "https://api.example.com/endpoint",
      "method": "GET",
      "headers": {},
      "body": null
    }
  ],
  "config": {
    "iterations": 100,
    "concurrency": 10,
    "timeout": 5000
  }
}
```

**Response:**
```json
{
  "comparisonId": "uuid",
  "status": "running"
}
```

### GET `/api/compare/:id/status`
Get real-time status updates (Server-Sent Events)

### GET `/api/compare/:id/results`
Get comparison results

## License

MIT

## Contributing

Contributions welcome! Please feel free to submit a Pull Request.
