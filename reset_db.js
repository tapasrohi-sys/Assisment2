const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'zeerostock.db');
const db = new Database(dbPath);

console.log('Resetting Database...');
db.exec(`
    DROP TABLE IF EXISTS inventory;
    DROP TABLE IF EXISTS suppliers;

    CREATE TABLE suppliers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        city TEXT NOT NULL
    );

    CREATE TABLE inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        supplier_id INTEGER NOT NULL,
        product_name TEXT NOT NULL,
        category TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK(quantity >= 0),
        price REAL NOT NULL CHECK(price > 0),
        FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
    );
`);

// Insert Suppliers
const insertSupplier = db.prepare('INSERT INTO suppliers (name, city) VALUES (?, ?)');
const s1 = insertSupplier.run('Acme Corp', 'New York').lastInsertRowid;
const s2 = insertSupplier.run('Globex', 'San Francisco').lastInsertRowid;
const s3 = insertSupplier.run('Soylent Corp', 'Los Angeles').lastInsertRowid;

// Insert Inventory
const insertInventory = db.prepare('INSERT INTO inventory (supplier_id, product_name, category, quantity, price) VALUES (?, ?, ?, ?, ?)');

insertInventory.run(s1, 'Steel Pipes 10ft', 'Construction', 500, 45.99);
insertInventory.run(s1, 'Plywood Sheets 4x8', 'Construction', 800, 22.75);
insertInventory.run(s2, 'Industrial Gear Set', 'Machinery', 25, 120.50);
insertInventory.run(s2, 'Hydraulic Pump 12V', 'Machinery', 12, 310.00);
insertInventory.run(s3, 'Copper Wiring 50m', 'Electrical', 150, 89.00);
insertInventory.run(s3, 'LED Industrial Bulbs', 'Electrical', 500, 12.99);
insertInventory.run(s1, 'Safety Helmets (Yellow)', 'Safety', 200, 15.00);
insertInventory.run(s1, 'Work Gloves (Durable)', 'Safety', 1000, 5.50);
insertInventory.run(s2, 'Solar Panels 300W', 'Energy', 40, 250.00);
insertInventory.run(s2, 'Backup Battery 10kWh', 'Energy', 5, 1200.00);

console.log('Database Recreated & Seeded!');
db.close();
