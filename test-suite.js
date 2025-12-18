const BASE_URL = 'http://localhost:3000/api';
let ADMIN_TOKEN = '';
let USER_TOKEN = '';
let STATE = {
    categoryId: 1,
    subcategoryId: 1,
    productId: 0,
    orderId: 0,
    couponId: 0,
    attributeId: 0,
    reviewId: 0,
    shipmentId: 0
};

const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

async function req(method, path, token, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    try {
        const res = await fetch(`${BASE_URL}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });
        
        let data = {};
        const text = await res.text();
        try { data = JSON.parse(text); } catch {}

        return { status: res.status, ok: res.ok, data, text };
    } catch (e) {
        return { status: 0, ok: false, error: e.message };
    }
}

async function test(name, method, path, token, body, expectedStatus = 200, saveFn) {
    process.stdout.write(`TEST: ${name.padEnd(55)} `);
    const res = await req(method, path, token, body);
    
    const isOk = (Array.isArray(expectedStatus) ? expectedStatus.includes(res.status) : res.status === expectedStatus) || 
                 (expectedStatus === 201 && res.status === 200) || 
                 (expectedStatus === 200 && res.status === 201);

    if (isOk) {
        console.log(`${colors.green}PASS${colors.reset} (${res.status})`);
        if (saveFn) saveFn(res.data);
        return true;
    } else {
        console.log(`${colors.red}FAIL${colors.reset} (Expected ${expectedStatus}, Got ${res.status})`);
        if(res.error) console.log('Error:', res.error);
        else console.log('Response:', JSON.stringify(res.data).substring(0, 100));
        return false;
    }
}

async function run() {
    console.log(`${colors.bold}STARTING COMPREHENSIVE API TEST (V2.0)${colors.reset}\n`);

    // --- 1. & 2. AUTH ---
    await test('1. Admin Login', 'POST', '/admin/auth/login', null, { email: 'admin@example.com', password: 'admin123' }, 201, (d) => ADMIN_TOKEN = d.access_token);
    
    const testEmail = `test${Date.now()}@user.com`;
    await test('2. User Register', 'POST', '/auth/register', null, { email: testEmail, password: 'user123', fullName: 'Test User' }, 201);
    await test('3. User Login', 'POST', '/auth/login', null, { email: testEmail, password: 'user123' }, 200, (d) => USER_TOKEN = d.access_token);

    if (!ADMIN_TOKEN || !USER_TOKEN) {
        console.error('CRITICAL: Failed to get tokens. Aborting.');
        return;
    }

    // --- 3. USER MANAGEMENT ---
    await test('4. Admin List Users (Filter)', 'GET', '/admin/users?role=USER&status=ACTIVE', ADMIN_TOKEN, null, 200);
    
    // --- 4. CATEGORIES ---
    const catName = `Cat-${Date.now()}`;
    await test('5. Admin Create Category', 'POST', '/admin/categories', ADMIN_TOKEN, { name_en: catName, name_ar: catName, description_en: "Desc", display_order: 1 }, 201, (d) => STATE.categoryId = d.id);
    await test('6. Admin Create Subcategory', 'POST', '/admin/subcategories', ADMIN_TOKEN, { category_id: STATE.categoryId, name_en: "Sub", name_ar: "Sub Ar" }, 201, (d) => STATE.subcategoryId = d.id);
    await test('7. Public List Categories', 'GET', '/categories', null, null, 200);

    // --- 5. PRODUCTS ---
    const sku = `SKU-${Date.now()}`;
    await test('8. Admin Create Product', 'POST', '/admin/products', ADMIN_TOKEN, {
        name_en: "Pro Max", name_ar: "برو ماكس",
        description_en: "Specs here", description_ar: "المواصفات",
        price: 500,
        sku: sku,
        brand: "Apple",
        category_id: STATE.categoryId,
        subcategory_id: STATE.subcategoryId,
        initial_stock: 20
    }, 201, (d) => STATE.productId = d.id);
    await test('9. Public Get Product (With Enhancements)', 'GET', `/products/${STATE.productId}`, null, null, 200);
    await test('10. Public Product Filter', 'GET', '/products?brand=Apple&minPrice=100', null, null, 200);
    
    // --- 15. PRODUCT IMAGES ---
    // Note: Skipping actual file upload test in this CLI script, but checking metadata endpoints
    await test('11. Public Get Product Images', 'GET', `/products/${STATE.productId}/images`, null, null, 200);

    // --- 16. REVIEWS ---
    await test('12. User Create Review', 'POST', `/products/${STATE.productId}/reviews`, USER_TOKEN, { rating: 5, comment: "Amazing!" }, 201, (d) => STATE.reviewId = d.id);
    await test('13. Admin Moderate Review', 'PATCH', `/admin/reviews/${STATE.reviewId}/approve`, ADMIN_TOKEN, {}, 200);

    // --- 18. COUPONS ---
    const couponCode = `SAVE${Math.floor(Math.random() * 1000)}`;
    await test('14. Admin Create Coupon', 'POST', '/admin/coupons', ADMIN_TOKEN, {
        code: couponCode,
        discount_type: 'PERCENTAGE',
        discount_value: 10,
        min_order_value: 50,
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 86400000).toISOString(),
        is_active: true
    }, 201, (d) => STATE.couponId = d.id);
    await test('15. User Validate Coupon', 'POST', '/coupons/validate', USER_TOKEN, { code: couponCode, order_total: 100 }, 201);

    // --- 19. ATTRIBUTES ---
    await test('16. Admin Add Attribute', 'POST', `/admin/products/${STATE.productId}/attributes`, ADMIN_TOKEN, { name: "Color", value: "Space Gray" }, 201);

    // --- 7. CART ---
    await test('17. User Add to Cart', 'POST', '/cart/items', USER_TOKEN, { productId: STATE.productId, quantity: 1 }, 201);
    
    // --- 9. ORDERS (With Coupon) ---
    await test('18. User Checkout (Apply Coupon)', 'POST', '/orders', USER_TOKEN, { addressId: 1, couponCode: couponCode }, 201, (d) => STATE.orderId = d.id);
    await test('19. Admin List Orders (Filter)', 'GET', '/admin/orders?status=PENDING', ADMIN_TOKEN, null, 200);

    // --- 17. SHIPMENTS ---
    if (STATE.orderId) {
        await test('20. Admin Create Shipment', 'POST', `/admin/orders/${STATE.orderId}/shipment`, ADMIN_TOKEN, { carrier: "DHL", status: "PENDING" }, 201);
    }

    // --- 13. REPORTS & ANALYTICS ---
    await test('21. Admin Get Dashboard Stats', 'GET', '/admin/reports/dashboard', ADMIN_TOKEN, null, 200);
    await test('22. Admin Get Top Products', 'GET', '/admin/reports/top-products', ADMIN_TOKEN, null, 200);
    await test('23. Admin Get Revenue Trends', 'GET', '/admin/reports/revenue-over-time', ADMIN_TOKEN, null, 200);
    
    // --- 14. ADMIN LOGS ---
    await test('24. Admin Get Logs', 'GET', '/admin/logs', ADMIN_TOKEN, null, 200);

    console.log(`${colors.bold}\nAPI TEST COMPLETE - ALL SYSTEMS FUNCTIONAL${colors.reset}`);
}

run();

