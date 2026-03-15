# Quick Start Guide

## Prerequisites

- Node.js 18 or higher
- npm (comes with Node.js)

## Installation

1. **Navigate to the project directory:**
   ```cmd
   cd API-Compare
   ```

2. **Install dependencies:**
   ```cmd
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   cd ..
   ```

   Or use the convenience script:
   ```cmd
   npm run install:all
   ```

## Running the Application

### Development Mode

Start both backend and frontend servers:
```cmd
npm run dev
```

This will start:
- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173

Open your browser and navigate to **http://localhost:5173**

### Production Mode

1. Build both projects:
   ```cmd
   npm run build
   ```

2. Start the production server:
   ```cmd
   npm start
   ```

## Using the Tool

### Basic Workflow

1. **Add API Endpoints**
   - Manually enter details OR
   - Click "📋 Import from cURL" to paste Postman/Chrome cURL commands
   - Click "➕ Add Another API" to add more APIs
   - Fill in:
     - Name (e.g., "Production API")
     - URL (e.g., "https://api.example.com/users")
     - Method (GET, POST, PUT, DELETE, PATCH)
     - Headers (optional, JSON format)
     - Body (optional, JSON format for POST/PUT/PATCH)

2. **Configure Test Parameters**
   - **Iterations**: Number of requests per API (10-1000)
   - **Concurrency**: Max parallel requests (1-50)
   - **Timeout**: Request timeout in milliseconds

3. **Run Comparison**
   - Click "▶️ Run Comparison"
   - Watch real-time progress
   - View statistical results

4. **Export Reports**
   - Click "📥 Export JSON" or "📥 Export CSV"
   - Reports include all statistics and metrics

### Importing cURL Commands

1. Click "📋 Import from cURL" button
2. Paste your cURL command from:
   - Postman (Export → cURL)
   - Chrome DevTools (Network → Copy as cURL)
3. The tool automatically extracts:
   - URL
   - HTTP method
   - Headers
   - Request body (if present)

### Viewing Saved Reports

1. Click "📊 View Saved Report" button
2. Either:
   - Upload a previously exported JSON file
   - Paste the JSON data directly
   - Drag & drop a JSON file
3. The report opens on a dedicated viewer page
4. Options on the viewer page:
   - **🖨️ Print Report**: Print or save as PDF
   - **← Back to Main**: Return to the main tool
5. All charts and statistics are displayed exactly as they were

### Example Configuration

```json
{
  "apis": [
    {
      "name": "Production API",
      "url": "https://api.production.com/endpoint",
      "method": "GET",
      "headers": {
        "Authorization": "Bearer your-token-here"
      }
    },
    {
      "name": "Staging API",
      "url": "https://api.staging.com/endpoint",
      "method": "GET",
      "headers": {
        "Authorization": "Bearer your-token-here"
      }
    }
  ],
  "config": {
    "iterations": 100,
    "concurrency": 10,
    "timeout": 10000
  }
}
```

## Understanding the Results

### Metrics Explained

- **Min**: Fastest response time
- **Max**: Slowest response time
- **Mean**: Average response time
- **Median**: Middle value (50th percentile)
- **P95**: 95th percentile (95% of requests were faster)
- **P99**: 99th percentile (99% of requests were faster)
- **Std Dev**: Standard deviation (consistency measure)

### Success Rate

- **Green (≥99%)**: Excellent
- **Orange (90-99%)**: Good
- **Red (<90%)**: Needs attention

## Tips & Best Practices

1. **Start Small**
   - Begin with 10 iterations to verify setup
   - Increase to 100+ for reliable statistics

2. **Concurrency Settings**
   - Start with 5-10 concurrent requests
   - Adjust based on your server capacity
   - High concurrency may overload servers

3. **Headers Format**
   - Must be valid JSON
   - Example: `{"Content-Type": "application/json", "Authorization": "Bearer token"}`

4. **Body Format**
   - Only for POST, PUT, PATCH methods
   - Must be valid JSON
   - Example: `{"name": "test", "value": 123}`

5. **Fair Comparison**
   - All APIs are tested in parallel
   - Each API gets the same number of iterations
   - Same concurrency level applies to all

## Troubleshooting

### Backend won't start
- Ensure port 3000 is available
- Check if Node.js 18+ is installed: `node --version`
- Try `npm install` in the backend folder

### Frontend won't start
- Ensure port 5173 is available
- Check if dependencies are installed
- Try `npm install` in the frontend folder

### Comparison fails
- Verify API URLs are accessible
- Check headers/body JSON format
- Ensure timeout is sufficient
- Check CORS settings for external APIs

### No results shown
- Check browser console for errors
- Verify backend is running on port 3000
- Check network tab for failed requests

## API Endpoints (Backend)

### POST `/api/compare`
Start a new comparison

**Request:**
```json
{
  "apis": [...],
  "config": {...}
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
Server-Sent Events for real-time progress

### GET `/api/compare/:id/results`
Get comparison results

### GET `/api/compare/:id/export?format=json|csv`
Export results in specified format

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
MAX_CONCURRENT_REQUESTS=50
DEFAULT_TIMEOUT=30000
MAX_ITERATIONS=1000
```

## Support

For issues or questions, check the README.md or create an issue in the repository.
