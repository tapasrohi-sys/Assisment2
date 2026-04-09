const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// GET /search (Enhanced for relational data)
app.get('/search', (req, res) => {
    const { q, category, minPrice, maxPrice } = req.query;
    
    let queryStr = `
        SELECT i.*, s.name as supplier_name, s.city as supplier_city 
        FROM inventory i 
        JOIN suppliers s ON i.supplier_id = s.id
        WHERE 1=1
    `;
    const params = [];

    if (q) {
        queryStr += ` AND i.product_name LIKE ?`;
        params.push(`%${q}%`);
    }

    if (category && category !== 'All') {
        queryStr += ` AND i.category = ?`;
        params.push(category);
    }

    if (minPrice) {
        queryStr += ` AND i.price >= ?`;
        params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
        queryStr += ` AND i.price <= ?`;
        params.push(parseFloat(maxPrice));
    }

    try {
        const rows = db.prepare(queryStr).all(...params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Database query failed' });
    }
});

// GET /inventory (Full list)
app.get('/inventory', (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT i.*, s.name as supplier_name, s.city as supplier_city 
            FROM inventory i 
            JOIN suppliers s ON i.supplier_id = s.id
        `).all();
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
});

// GET /categories
app.get('/categories', (req, res) => {
    try {
        const rows = db.prepare('SELECT DISTINCT category FROM inventory').all();
        res.json(['All', ...rows.map(r => r.category)]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// POST /supplier
app.post('/supplier', (req, res) => {
    const { name, city } = req.body;
    if (!name || !city) return res.status(400).json({ error: 'Name and City are required' });
    try {
        const info = db.prepare('INSERT INTO suppliers (name, city) VALUES (?, ?)').run(name, city);
        res.status(201).json({ id: info.lastInsertRowid, name, city });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /inventory
app.post('/inventory', (req, res) => {
    const { supplier_id, product_name, category, quantity, price } = req.body;
    if (!supplier_id || !product_name || !category || quantity === undefined || price === undefined) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const info = db.prepare('INSERT INTO inventory (supplier_id, product_name, category, quantity, price) VALUES (?, ?, ?, ?, ?)')
            .run(supplier_id, product_name, category, quantity, price);
        res.status(201).json({ id: info.lastInsertRowid, ...req.body });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Production Inventory API running at http://localhost:${PORT}`);
});
