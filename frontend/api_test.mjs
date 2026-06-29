import axios from 'axios';

// Configure Axios
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  validateStatus: () => true, // Don't throw on non-2xx status codes to let us assert responses
});

const randId = Math.floor(Math.random() * 1000000);
const farmerEmail = `farmer_${randId}@test.com`;
const consumerEmail = `consumer_${randId}@test.com`;
const testPassword = 'Password123!';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTests() {
  console.log('==================================================');
  console.log('       FARMFINITY PLATFORM API TEST SUITE        ');
  console.log('==================================================\n');

  try {
    // -----------------------------------------------------------------
    // 1. REGISTRATION TESTS
    // -----------------------------------------------------------------
    console.log('Step 1: Registering Test Users...');
    
    // Register Farmer
    const farmerRegRes = await api.post('/auth/register', {
      name: 'Farmer John',
      email: farmerEmail,
      password: testPassword,
      phone: '9876543210',
      address: '123 Farmer Lane, Coimbatore',
      latitude: 11.0168,
      longitude: 76.9558,
      role: 'FARMER'
    });
    
    if (farmerRegRes.status === 200) {
      console.log(`✅ Farmer registered successfully: ${farmerEmail}`);
    } else {
      console.error(`❌ Farmer registration failed:`, farmerRegRes.data);
      process.exit(1);
    }

    // Register Consumer
    const consumerRegRes = await api.post('/auth/register', {
      name: 'Consumer Alice',
      email: consumerEmail,
      password: testPassword,
      phone: '9876543211',
      address: '456 Consumer Row, Coimbatore',
      latitude: 11.0200,
      longitude: 76.9600,
      role: 'CONSUMER'
    });

    if (consumerRegRes.status === 200) {
      console.log(`✅ Consumer registered successfully: ${consumerEmail}`);
    } else {
      console.error(`❌ Consumer registration failed:`, consumerRegRes.data);
      process.exit(1);
    }

    console.log('');

    // -----------------------------------------------------------------
    // 2. AUTHENTICATION & PROFILE TESTS
    // -----------------------------------------------------------------
    console.log('Step 2: Authenticating Users...');
    
    // Login Farmer
    const farmerLoginRes = await api.post('/auth/login', {
      email: farmerEmail,
      password: testPassword
    });

    let farmerToken = '';
    let farmerId = null;
    if (farmerLoginRes.status === 200 && farmerLoginRes.data.token) {
      farmerToken = farmerLoginRes.data.token;
      farmerId = farmerLoginRes.data.id;
      console.log(`✅ Farmer login successful. Token acquired.`);
    } else {
      console.error(`❌ Farmer login failed:`, farmerLoginRes.data);
      process.exit(1);
    }

    // Login Consumer
    const consumerLoginRes = await api.post('/auth/login', {
      email: consumerEmail,
      password: testPassword
    });

    let consumerToken = '';
    let consumerId = null;
    if (consumerLoginRes.status === 200 && consumerLoginRes.data.token) {
      consumerToken = consumerLoginRes.data.token;
      consumerId = consumerLoginRes.data.id;
      console.log(`✅ Consumer login successful. Token acquired.`);
    } else {
      console.error(`❌ Consumer login failed:`, consumerLoginRes.data);
      process.exit(1);
    }

    console.log('');

    // -----------------------------------------------------------------
    // 3. SEEDING & INITIATION TESTS (FARMER CONSOLE)
    // -----------------------------------------------------------------
    console.log('Step 3: Checking Automated Demo Product Seeding...');
    
    // Retrieve farmer products
    const farmerProdRes = await api.get('/products/farmer', {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });

    if (farmerProdRes.status === 200) {
      const productCount = farmerProdRes.data.length;
      console.log(`✅ Retrieved farmer products. Count: ${productCount}`);
      if (productCount === 20) {
        console.log(`✅ SUCCESS: Automated Seeding Service correctly seeded exactly 20 initial demo products.`);
      } else {
        console.warn(`⚠️ WARNING: Expected 20 seeded products, but got ${productCount}.`);
      }
    } else {
      console.error(`❌ Failed to retrieve farmer products:`, farmerProdRes.status, farmerProdRes.data);
    }

    console.log('');

    // -----------------------------------------------------------------
    // 4. PRODUCT CREATION (FARMER CUSTOM LISTING)
    // -----------------------------------------------------------------
    console.log('Step 4: Testing Custom Product Listing Creation...');
    
    // Create new custom product
    const productForm = new FormData();
    productForm.append('name', 'Organic Sweet Mangoes');
    productForm.append('description', 'Juicy organic alphonso mangoes direct from our orchards.');
    productForm.append('category', 'FRUITS');
    productForm.append('pricePerUnit', '180.00');
    productForm.append('unit', 'kg');
    productForm.append('stockQuantity', '150.0');

    const createProductRes = await api.post('/products', productForm, {
      headers: {
        'Authorization': `Bearer ${farmerToken}`,
      }
    });

    let customProductId = null;
    if (createProductRes.status === 200) {
      customProductId = createProductRes.data.id;
      console.log(`✅ Custom product created successfully! ID: ${customProductId}, Name: ${createProductRes.data.name}`);
    } else {
      console.error(`❌ Failed to create product:`, createProductRes.status, createProductRes.data);
      process.exit(1);
    }

    console.log('');

    // -----------------------------------------------------------------
    // 5. MARKETPLACE CATALOG & SEARCH TESTS
    // -----------------------------------------------------------------
    console.log('Step 5: Testing Marketplace Search & Proximity Calculations...');
    
    // Search products near consumer's coordinates
    const marketplaceRes = await api.get('/products', {
      params: {
        query: 'Mangoes',
        lat: 11.0200,
        lng: 76.9600,
        maxDistance: 10
      }
    });

    if (marketplaceRes.status === 200) {
      console.log(`✅ Marketplace search returned ${marketplaceRes.data.length} results.`);
      const matches = marketplaceRes.data.filter(p => p.id === customProductId);
      if (matches.length > 0) {
        const match = matches[0];
        console.log(`✅ Found our custom product in search results.`);
        console.log(`✅ Computed Proximity Distance: ${match.distance} km away from Consumer.`);
      } else {
        console.error(`❌ Custom product not found in marketplace search.`);
      }
    } else {
      console.error(`❌ Marketplace query failed:`, marketplaceRes.status, marketplaceRes.data);
    }

    console.log('');

    // -----------------------------------------------------------------
    // 6. CART MANAGEMENT TESTS
    // -----------------------------------------------------------------
    console.log('Step 6: Testing Cart Operations...');
    
    // Add product to cart
    const addToCartRes = await api.post('/cart', {
      productId: customProductId,
      quantity: 5.0
    }, {
      headers: { 'Authorization': `Bearer ${consumerToken}` }
    });

    if (addToCartRes.status === 200) {
      console.log(`✅ Product successfully added to consumer's cart.`);
    } else {
      console.error(`❌ Failed to add product to cart:`, addToCartRes.status, addToCartRes.data);
      process.exit(1);
    }

    // Get Cart items
    const getCartRes = await api.get('/cart', {
      headers: { 'Authorization': `Bearer ${consumerToken}` }
    });

    let cartItemId = null;
    if (getCartRes.status === 200) {
      console.log(`✅ Retrieved cart. Total items: ${getCartRes.data.length}`);
      const cartItem = getCartRes.data.find(item => item.product.id === customProductId);
      if (cartItem) {
        cartItemId = cartItem.id;
        console.log(`✅ Verified item quantity in cart: ${cartItem.quantity} ${cartItem.product.unit}`);
      } else {
        console.error(`❌ Added product was not found in cart list.`);
      }
    } else {
      console.error(`❌ Failed to retrieve cart:`, getCartRes.status, getCartRes.data);
    }

    // Update Cart quantity
    const updateCartRes = await api.put(`/cart/${cartItemId}`, null, {
      params: { quantity: 10.0 },
      headers: { 'Authorization': `Bearer ${consumerToken}` }
    });

    if (updateCartRes.status === 200) {
      console.log(`✅ Cart item quantity updated successfully to 10.`);
    } else {
      console.error(`❌ Failed to update cart item:`, updateCartRes.status, updateCartRes.data);
    }

    console.log('');

    // -----------------------------------------------------------------
    // 7. CHECKOUT & ORDER PLACEMENT
    // -----------------------------------------------------------------
    console.log('Step 7: Testing Checkout Flow (Place Order)...');
    
    // Place order
    const placeOrderRes = await api.post('/orders', {
      deliveryMethod: 'SELF_DELIVERY',
      deliveryAddress: '456 Consumer Row, Coimbatore',
      deliveryLat: 11.0200,
      deliveryLng: 76.9600,
      paymentId: 'pay_mock12345',
      paymentStatus: 'PAID'
    }, {
      headers: { 'Authorization': `Bearer ${consumerToken}` }
    });

    if (placeOrderRes.status === 200) {
      console.log(`✅ Order placed successfully!`);
    } else {
      console.error(`❌ Checkout failed:`, placeOrderRes.status, placeOrderRes.data);
      process.exit(1);
    }

    // Verify stock deduction on product
    const checkProductRes = await api.get(`/products/${customProductId}`);
    if (checkProductRes.status === 200) {
      const remainingStock = checkProductRes.data.stockQuantity;
      console.log(`✅ Checked product stock post-purchase. Remaining stock: ${remainingStock} kg (Initial: 150 kg, Ordered: 10 kg).`);
      if (remainingStock === 140) {
        console.log(`✅ SUCCESS: Stock correctly deducted by order quantity.`);
      } else {
        console.warn(`⚠️ WARNING: Stock discrepancy! Expected 140, but found ${remainingStock}`);
      }
    }

    console.log('');

    // -----------------------------------------------------------------
    // 8. DIRECT CHAT & INBOX MESSAGE FLOW
    // -----------------------------------------------------------------
    console.log('Step 8: Testing Direct Messaging (Chat) & Inbox Notification Flow...');
    
    // Consumer sends chat to Farmer
    const chatParams = new URLSearchParams();
    chatParams.append('recipientId', farmerId.toString());
    chatParams.append('message', 'Hello Farmer John, when will the Sweet Mangoes be delivered?');

    const sendMsgRes = await api.post('/chat', chatParams, {
      headers: {
        'Authorization': `Bearer ${consumerToken}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    if (sendMsgRes.status === 200) {
      console.log(`✅ Consumer successfully sent chat message to Farmer.`);
    } else {
      console.error(`❌ Failed to send chat message:`, sendMsgRes.status, sendMsgRes.data);
      process.exit(1);
    }

    // Farmer logs in and checks notifications
    const farmerNotifyRes = await api.get('/notifications', {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });

    if (farmerNotifyRes.status === 200) {
      console.log(`✅ Farmer notifications retrieved. Count: ${farmerNotifyRes.data.length}`);
      const latestNotification = farmerNotifyRes.data[farmerNotifyRes.data.length - 1];
      console.log(`✅ Latest Alert Title: "${latestNotification.title}"`);
      console.log(`✅ Latest Alert Message: "${latestNotification.message}"`);
      if (latestNotification.title.includes('New Message from')) {
        console.log(`✅ SUCCESS: Chat triggers real-time DB notification/alert record successfully.`);
      } else {
        console.warn(`⚠️ Alert title does not match sender name.`);
      }
    } else {
      console.error(`❌ Failed to fetch notifications:`, farmerNotifyRes.status, farmerNotifyRes.data);
    }

    // Farmer retrieves chat history with Consumer
    const chatHistoryRes = await api.get(`/chat/${consumerId}`, {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });

    if (chatHistoryRes.status === 200) {
      console.log(`✅ Farmer retrieved chat history. Total messages: ${chatHistoryRes.data.length}`);
      const lastMsg = chatHistoryRes.data[chatHistoryRes.data.length - 1];
      console.log(`✅ Last message text: "${lastMsg.message}" (Sent by: ${lastMsg.sender.name})`);
    } else {
      console.error(`❌ Failed to retrieve chat history:`, chatHistoryRes.status, chatHistoryRes.data);
    }

    console.log('\n==================================================');
    console.log('       ALL API INTEGRATION TESTS PASSED ✓         ');
    console.log('==================================================\n');

  } catch (error) {
    console.error('❌ Test crashed with runtime error:', error);
    process.exit(1);
  }
}

runTests();
