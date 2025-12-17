const BASE_URL = 'http://localhost:3000/api';
let ADMIN_TOKEN = '';
let USER_TOKEN = '';
let STATE = {
    categoryId: 1,
    subcategoryId: 1,
    productId: 0,
    orderId: 0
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
    process.stdout.write(`TEST: ${name.padEnd(50)} `);
    const res = await req(method, path, token, body);
    
    if (res.status === expectedStatus || (expectedStatus === 201 && res.status === 200) || (expectedStatus === 200 && res.status === 201)) {
        console.log(`${colors.green}PASS${colors.reset} (${res.status})`);
        if (saveFn) saveFn(res.data);
        return true;
    } else {
        console.log(`${colors.red}FAIL${colors.reset} (Expected ${expectedStatus}, Got ${res.status})`);
        // console.log('Response:', res.data || res.text);
        if(res.error) console.log('Error:', res.error);
        return false;
    }
}

async function run() {
    console.log(`${colors.bold}STARTING COMPREHENSIVE API TEST${colors.reset}\n`);

    // --- 1. & 2. AUTH ---
    await test('1. Admin Login', 'POST', '/admin/auth/login', null, { email: 'admin@example.com', password: 'admin123' }, 201, (d) => ADMIN_TOKEN = d.access_token);
    await test('2. User Register', 'POST', '/auth/register', null, { email: `test${Date.now()}@user.com`, password: 'user123', fullName: 'Test User' }, 201, (d) => {
        console.log('Registered User:', d);
    });
    // Reuse registered user or existing
    // Note: The registered user email changes every run. We should use the one we just created.
    const uniqueEmail = `test${Date.now()}@user.com`; 
    // Wait, the previous line used Date.now() inside the call, so we lost the email ref. Let's fix that.
    
    const testEmail = `test${Date.now()}@user.com`;
    await test('2. User Register', 'POST', '/auth/register', null, { email: testEmail, password: 'user123', fullName: 'Test User' }, 201);
    
    await test('3. User Login', 'POST', '/auth/login', null, { email: testEmail, password: 'user123' }, 200, (d) => USER_TOKEN = d.access_token);

    if (!ADMIN_TOKEN || !USER_TOKEN) {
        console.error('CRITICAL: Failed to get tokens. Aborting.');
        return;
    }

    // --- 3. USER MANAGEMENT ---
    await test('4. Admin List Users', 'GET', '/admin/users', ADMIN_TOKEN, null, 200);
    
    // --- 4. CATEGORIES ---
    const catName = `Cat-${Date.now()}`;
    await test('5. Admin Create Category', 'POST', '/admin/categories', ADMIN_TOKEN, { name_en: catName, name_ar: catName, description_en: "Desc", display_order: 1 }, 201, (d) => STATE.categoryId = d.id);
    await test('6. Admin Create Subcategory', 'POST', '/admin/subcategories', ADMIN_TOKEN, { category_id: STATE.categoryId, name_en: "Sub", name_ar: "Sub Ar" }, 201, (d) => STATE.subcategoryId = d.id);
    await test('7. Public List Categories', 'GET', '/categories', null, null, 200);

    // --- 5. PRODUCTS ---
    const sku = `SKU-${Date.now()}`;
    await test('8. Admin Create Product', 'POST', '/admin/products', ADMIN_TOKEN, {
        name_en: "Test Product", name_ar: "منتج تجريبي",
        description_en: "Desc EN", description_ar: "Desc AR",
        price: 100,
        sku: sku,
        category_id: STATE.categoryId,
        subcategory_id: STATE.subcategoryId,
        initial_stock: 10
    }, 201, (d) => STATE.productId = d.id);
    await test('9. Public Get Product', 'GET', `/products/${STATE.productId}`, null, null, 200);
    
    // --- 6. INVENTORY ---
    await test('10. Admin Get Inventory', 'GET', '/admin/inventory', ADMIN_TOKEN, null, 200);
    await test('11. Admin Adjust Stock', 'PATCH', `/admin/inventory/${STATE.productId}/increase`, ADMIN_TOKEN, { quantity: 5 }, 200);

    // --- 7. CART ---
    await test('12. User Add to Cart', 'POST', '/cart/items', USER_TOKEN, { productId: STATE.productId, quantity: 1 }, 201);
    await test('13. User Get Cart', 'GET', '/cart', USER_TOKEN, null, 200);
    
    // --- 8. WISHLIST ---
    await test('14. User Add to Wishlist', 'POST', '/wishlist/items', USER_TOKEN, { productId: STATE.productId }, 201);

    // --- 9. ORDERS ---
    // Controller just takes addressId
    await test('15. User Checkout', 'POST', '/orders', USER_TOKEN, { addressId: 1 }, 201, (d) => STATE.orderId = d.id);
    await test('16. Admin List Orders', 'GET', '/admin/orders', ADMIN_TOKEN, null, 200);
    
    if (STATE.orderId) {
        await test('17. Admin Update Order Status', 'PATCH', `/admin/orders/${STATE.orderId}/status`, ADMIN_TOKEN, { status: 'PROCESSING' }, 200);
    }

    // --- 11. PAYMENTS ---
    if (STATE.orderId) {
        await test('18. User Initiate Payment', 'POST', '/payments/initiate', USER_TOKEN, { orderId: STATE.orderId, provider: 'STRIPE' }, 201);
    }

    // --- 12. HOMEPAGE ---
    await test('19. Public Get Homepage', 'GET', '/homepage', null, null, 200);
    // Correct DTO uses message_en/ar
    await test('20. Admin Create Announcement', 'POST', '/admin/content/announcements', ADMIN_TOKEN, { message_en: "New Sale", message_ar: "تخفيضات", is_active: true }, 201);

    // --- 13. REPORTS ---
    await test('21. Admin Get Sales Report', 'GET', '/admin/reports/sales', ADMIN_TOKEN, null, 200);
    
    // --- 14. LOGS ---
    await test('22. Admin Get Logs', 'GET', '/admin/logs', ADMIN_TOKEN, null, 200);

    console.log('\nDone.');
}

run();
