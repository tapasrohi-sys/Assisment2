const db = require('./database');

// Clear existing data
db.exec('DELETE FROM inventory');
db.exec('DELETE FROM suppliers');

// Insert Suppliers
const insertSupplier = db.prepare('INSERT INTO suppliers (name, city) VALUES (?, ?)');
const s1 = insertSupplier.run('Acme Corp', 'New York').lastInsertRowid;
const s2 = insertSupplier.run('Globex', 'San Francisco').lastInsertRowid;
const s3 = insertSupplier.run('Soylent Corp', 'Los Angeles').lastInsertRowid;

// Insert Inventory
const insertInventory = db.prepare('INSERT INTO inventory (supplier_id, product_name, category, quantity, price) VALUES (?, ?, ?, ?, ?)');

// Construction
insertInventory.run(s1, 'Steel Pipes 10ft', 'Construction', 500, 45.99);
insertInventory.run(s1, 'Plywood Sheets 4x8', 'Construction', 800, 22.75);

// Machinery
insertInventory.run(s2, 'Industrial Gear Set', 'Machinery', 25, 120.50);
insertInventory.run(s2, 'Hydraulic Pump 12V', 'Machinery', 12, 310.00);

// Electrical
insertInventory.run(s3, 'Copper Wiring 50m', 'Electrical', 150, 89.00);
insertInventory.run(s3, 'LED Industrial Bulbs', 'Electrical', 500, 12.99);

// Safety
insertInventory.run(s1, 'Safety Helmets (Yellow)', 'Safety', 200, 15.00);
insertInventory.run(s1, 'Work Gloves (Durable)', 'Safety', 1000, 5.50);

// Energy
insertInventory.run(s2, 'Solar Panels 300W', 'Energy', 40, 250.00);
insertInventory.run(s2, 'Backup Battery 10kWh', 'Energy', 5, 1200.00);

console.log('Database seeded successfully with Categories!');
