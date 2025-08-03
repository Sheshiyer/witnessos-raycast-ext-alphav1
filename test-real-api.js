#!/usr/bin/env node

/**
 * Test Real WitnessOS Engine Proxy API
 * Verify the working credentials and endpoints
 */

const https = require('https');

// Working credentials from your discovery
const API_BASE_URL = 'https://witnessos-engine-proxy.sheshnarayan-iyer.workers.dev';
const API_TOKEN = 'wos_live_admin_sheshnarayan_2025_raycast_extension';
const ADMIN_EMAIL = 'sheshnarayan.iyer@gmail.com';

const ADMIN_PROFILE = {
  email: ADMIN_EMAIL,
  fullName: "Cumbipuram Nateshan Sheshanarayan Iyer",
  birthDate: "1991-08-13",
  birthTime: "13:31",
  birthLocation: "Bengaluru, India",
  latitude: 12.9629,
  longitude: 77.5775,
  timezone: "Asia/Kolkata"
};

/**
 * Make HTTP request
 */
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || 443,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'WitnessOS-Real-API-Test/1.0',
        ...options.headers
      }
    };

    const req = https.request(requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: data,
            parseError: error.message
          });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }

    req.end();
  });
}

/**
 * Test consciousness engine
 */
async function testEngine(engineName, endpoint, inputData = {}) {
  console.log(`\n⚔️ Testing ${engineName} Engine...`);
  
  try {
    const response = await makeRequest(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`,
        'X-User-Email': ADMIN_EMAIL,
        'X-Admin-Mode': 'true'
      },
      body: {
        input: { ...ADMIN_PROFILE, ...inputData },
        options: { useCache: false }
      }
    });
    
    console.log(`   Status: ${response.status}`);
    
    if (response.status === 200 && response.data.success) {
      console.log(`   ✅ ${engineName} SUCCESS!`);
      console.log(`   Engine: ${response.data.engine || engineName}`);
      console.log(`   Timestamp: ${response.data.timestamp}`);
      
      // Show some key data
      if (response.data.data) {
        const dataKeys = Object.keys(response.data.data);
        console.log(`   Data keys: ${dataKeys.slice(0, 5).join(', ')}${dataKeys.length > 5 ? '...' : ''}`);
        
        // Show specific results for each engine
        if (engineName === 'Numerology' && response.data.data.life_path) {
          console.log(`   Life Path: ${response.data.data.life_path}`);
          console.log(`   Expression: ${response.data.data.expression}`);
        } else if (engineName === 'Biorhythm' && response.data.data.physical !== undefined) {
          console.log(`   Physical: ${response.data.data.physical}%`);
          console.log(`   Emotional: ${response.data.data.emotional}%`);
          console.log(`   Intellectual: ${response.data.data.intellectual}%`);
        } else if (engineName === 'Human Design' && response.data.data.type) {
          console.log(`   Type: ${response.data.data.type}`);
          console.log(`   Strategy: ${response.data.data.strategy}`);
        }
      }
      
      return { success: true, data: response.data };
    } else {
      console.log(`   ❌ ${engineName} FAILED`);
      console.log(`   Error: ${response.data?.error?.message || 'Unknown error'}`);
      return { success: false, error: response.data };
    }
    
  } catch (error) {
    console.log(`   ❌ ${engineName} ERROR: ${error.message}`);
    return { success: false, error: error.message };
  }
}

/**
 * Test all working engines
 */
async function testAllEngines() {
  console.log('🚀 Testing All Working Consciousness Engines');
  console.log('='.repeat(60));
  console.log(`API URL: ${API_BASE_URL}`);
  console.log(`Admin: ${ADMIN_EMAIL}`);
  console.log(`Token: ${API_TOKEN.substring(0, 20)}...`);
  
  const engines = [
    {
      name: 'Numerology',
      endpoint: '/engines/numerology/calculate',
      input: {}
    },
    {
      name: 'Biorhythm',
      endpoint: '/engines/biorhythm/calculate',
      input: {
        targetDate: new Date().toISOString().split('T')[0]
      }
    },
    {
      name: 'Human Design',
      endpoint: '/engines/human_design/calculate',
      input: {}
    },
    {
      name: 'Tarot',
      endpoint: '/engines/tarot/calculate',
      input: {
        question: "What guidance does my soul need today?"
      }
    },
    {
      name: 'I-Ching',
      endpoint: '/engines/iching/calculate',
      input: {
        question: "What wisdom does the ancient oracle offer?"
      }
    }
  ];
  
  const results = [];
  
  for (const engine of engines) {
    const result = await testEngine(engine.name, engine.endpoint, engine.input);
    results.push({ ...engine, result });
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  
  const successful = results.filter(r => r.result.success);
  const failed = results.filter(r => !r.result.success);
  
  console.log(`\n✅ Successful: ${successful.length}/${results.length}`);
  successful.forEach(r => console.log(`   - ${r.name}`));
  
  if (failed.length > 0) {
    console.log(`\n❌ Failed: ${failed.length}/${results.length}`);
    failed.forEach(r => console.log(`   - ${r.name}: ${r.result.error?.message || 'Unknown error'}`));
  }
  
  if (successful.length === results.length) {
    console.log('\n🎉 ALL ENGINES WORKING! Ready for Raycast extension!');
  } else if (successful.length > 0) {
    console.log('\n⚠️  Some engines working. Raycast extension can use successful ones.');
  } else {
    console.log('\n❌ No engines working. Check credentials and API status.');
  }
  
  console.log('\n🔧 Next Steps:');
  console.log('1. Build Raycast extension: npm run build');
  console.log('2. Test in Raycast: ray run engine-dashboard');
  console.log('3. All working engines will use live data!');
}

// Run the tests
if (require.main === module) {
  testAllEngines().catch(console.error);
}

module.exports = { testAllEngines };
