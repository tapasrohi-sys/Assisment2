# Zeerostock Inventory Search

A premium inventory search feature with a Node.js/Express backend and a modern Vite-based frontend.

## Features
- **Real-time Search**: Instant filtering as you type.
- **Advanced Filters**: Filter by Category and Price Range.
- **Premium UI**: Dark mode, glassmorphism, and smooth animations.
- **Robust API**: Supports complex query combinations.

## Setup Instructions

### Backend
1. `cd server`
2. `npm install`
3. `node index.js`
   - The API will run at `http://localhost:3001`

### Frontend
1. `cd client`
2. `npm install`
3. `npx vite`
   - Open the provided URL in your browser.

## Search Logic Explanation
The search logic is implemented on the server-side to simulate a real-world scenario where data resides in a database.
- **q (Query)**: Performs a case-insensitive partial match using `.includes()` on the product name.
- **Category**: Performs an exact match (case-insensitive) against the item's category.
- **Price Range**: Filters results by checking `price >= minPrice` and `price <= maxPrice`.
- **Combinations**: All filters are additive. If multiple filters are provided, the item must satisfy *all* conditions.
- **No Filters**: If no parameters are passed, the API returns the entire dataset.

## Performance Improvement for Large Datasets
For production-scale datasets (millions of records), the current in-memory filtering would be inefficient. One key improvement would be:

### **Database Indexing & Full-Text Search**
Instead of static JSON, I would use a database like **PostgreSQL** or **Elasticsearch**.
- **PostgreSQL**: Create a `GIN` index on the product name column for fast partial matches using `trgm` extension.
- **Elasticsearch**: Use a dedicated search engine that tokensizes names and allows for fuzzy matching and extremely low latency even with terabytes of data.
- **Pagination**: Implement `limit` and `offset` (or cursor-based pagination) to ensure the API never attempts to return or process the entire dataset in a single request.
