async function testAuth() {
  try {
    console.log('1. Attempting Login...');
    const loginRes = await fetch('http://localhost:3000/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'admin123' })
    });
    
    if (!loginRes.ok) {
        throw new Error(`Login Failed: ${loginRes.status} ${loginRes.statusText}`);
    }

    const data = await loginRes.json();
    const token = data.access_token;
    console.log('✅ Login Successful. Token received.');

    console.log('2. Attempting Logout...');
    const logoutRes = await fetch('http://localhost:3000/api/admin/auth/logout', {
      method: 'POST',
      headers: { 
          'Authorization': `Bearer ${token}`
      }
    });

    if (!logoutRes.ok) {
        const err = await logoutRes.text();
        throw new Error(`Logout Failed: ${logoutRes.status} ${err}`);
    }

    const logoutData = await logoutRes.json();
    console.log('✅ Logout Successful. Response:', logoutData);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAuth();
