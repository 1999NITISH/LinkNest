# LinkNest Frontend

The LinkNest frontend is a high-performance React + TypeScript SPA styled using Vanilla CSS in a modern white, dark cyan, and cyan design.

## Features

- **Authentication Screen**: Clean toggle interface for registering or logging in.
- **Dynamic Link Generator**: Instantly shorten URLs, optionally specify custom alphanumeric aliases, copy the resulting short URLs with a single click.
- **Link Library**: View all your generated links, with click tracking counters.
- **Advanced Sorting**: Sort link lists by Creation Date or Total Clicks in Ascending or Descending order.
- **Interactive Daily Graph**: Pure React & CSS-grid visual analytics chart representing click distributions over the last 7 days with hover details.

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure API connection**:
   By default, the application connects to `http://localhost:5000/api`. If your backend runs elsewhere, set the environment variable inside a `.env` file:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Production Build**:
   ```bash
   npm run build
   ```
