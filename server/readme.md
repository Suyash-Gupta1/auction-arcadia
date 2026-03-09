# Arcadia Auction - Real-Time Backend

This Node.js/Express server acts as the real-time bridge between a Google Sheet (used for data entry by auctioneers) and the React frontend display (shown on the projector). 

It has been specifically architected to run flawlessly in low-bandwidth, spotty-WiFi environments typical of live club events.

## Key Optimizations & Benefits

### 1. Server-Sent Events (SSE) instead of REST Polling
* **The Change:** Replaced standard `fetch()` polling with a persistent unidirectional stream (`/api/stream`).
* **The Benefit:** Instead of the projector laptop constantly asking the server for updates (which clogs up bad network connections), the server keeps a single, lightweight connection open. When a score changes, the server instantly "pushes" the new data to the screen. 

### 2. Smart Diffing (Silent Caching)
* **The Change:** The server caches the latest Google Sheet data locally (`cachedTeams`) and compares it against fresh data every 2 seconds. 
* **The Benefit:** It only pushes data to the frontend if an auction score *actually changed*. If the sheet hasn't been touched, the server stays completely silent, saving massive amounts of bandwidth and preventing UI flickering.

### 3. The "Slow Network Lock" (Crash Prevention)
* **The Change:** Added an `isFetching` lock to the background polling interval.
* **The Benefit:** If the venue's internet completely stalls and a request to Google takes 10 seconds to resolve, the server will patiently wait. It prevents the server from spamming Google's API, overlapping requests, and crashing mid-auction.

## Requirements

Before running the server, ensure you have the following in the `/server` directory:

1. **`credentials.json`**: Your Google Cloud Service Account key. This gives the server permission to securely read your Google Sheet.
2. **`.env`**: Your environment variables file containing your specific Google Sheet ID.
   ```env
   PORT=5000
   SPREADSHEET_ID=your_google_sheet_id_here