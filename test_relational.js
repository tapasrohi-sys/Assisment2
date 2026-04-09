const http = require('http');

const post = (path, data) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(JSON.stringify(data))
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body: JSON.parse(body) }));
        });

        req.on('error', reject);
        req.write(JSON.stringify(data));
        req.end();
    });
};

(async () => {
    console.log('--- Testing Suppliers ---');
    const s = await post('/supplier', { name: 'Test Supplier', city: 'London' });
    console.log('Supplier added:', s);

    console.log('\n--- Testing Inventory Validation ---');
    const i1 = await post('/inventory', { supplier_id: s.body.id, product_name: 'Tool A', quantity: -5, price: 10 });
    console.log('Negative Quantity (expected 400):', i1.statusCode, i1.body);

    const i2 = await post('/inventory', { supplier_id: s.body.id, product_name: 'Tool B', quantity: 10, price: 0 });
    console.log('Zero Price (expected 400):', i2.statusCode, i2.body);

    const i3 = await post('/inventory', { supplier_id: 999, product_name: 'Ghost Tool', quantity: 1, price: 10 });
    console.log('Invalid Supplier ID (expected 404):', i3.statusCode, i3.body);

    const i4 = await post('/inventory', { supplier_id: s.body.id, product_name: 'Hammer', quantity: 10, price: 20 });
    console.log('Valid Inventory (expected 201):', i4.statusCode, i4.body);
})();
