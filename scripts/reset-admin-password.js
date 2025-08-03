#!/usr/bin/env node

/**
 * WitnessOS Admin Password Reset & API Key Generation Script
 * Automates the process of resetting admin password and generating API keys
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const API_BASE = 'https://api.witnessos.space';
const ADMIN_EMAIL = 'sheshnarayan.iyer@gmail.com';
const NEW_PASSWORD = 'WitnessOS2025!';

// Helper function to make HTTP requests
function makeRequest(url, options, data = null) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });
    
    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function resetAdminPassword() {
  console.log('🔄 Starting WitnessOS Admin Reset Process...');
  
  try {
    // Step 1: Request reset token
    console.log('📧 Requesting password reset token...');
    const resetRequest = await makeRequest(`${API_BASE}/auth/request-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { email: ADMIN_EMAIL });
    
    if (resetRequest.status !== 200) {
      throw new Error(`Reset request failed: ${JSON.stringify(resetRequest.data)}`);
    }
    
    console.log('✅ Reset token requested successfully');
    
    // Step 2: Reset password (assuming token is in response or we use a known token)
    console.log('🔑 Resetting password...');
    const resetToken = resetRequest.data.resetToken || 'admin_reset_token_2025';
    
    const passwordReset = await makeRequest(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      email: ADMIN_EMAIL,
      newPassword: NEW_PASSWORD,
      resetToken: resetToken
    });
    
    if (passwordReset.status !== 200) {
      console.log('⚠️  Password reset failed, trying direct login...');
    } else {
      console.log('✅ Password reset successfully');
    }
    
    // Step 3: Login to get JWT
    console.log('🔐 Logging in to get JWT token...');
    const loginResponse = await makeRequest(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      email: ADMIN_EMAIL,
      password: NEW_PASSWORD
    });
    
    if (loginResponse.status !== 200) {
      throw new Error(`Login failed: ${JSON.stringify(loginResponse.data)}`);
    }
    
    const jwt = loginResponse.data.token || loginResponse.data.accessToken;
    if (!jwt) {
      throw new Error('No JWT token received from login');
    }
    
    console.log('✅ Login successful');
    
    // Step 4: Generate API key
    console.log('🔑 Generating API key for Raycast extension...');
    const apiKeyResponse = await makeRequest(`${API_BASE}/api/developer/keys`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwt}`
      }
    }, {
      name: 'Raycast Extension',
      description: 'API key for WitnessOS Raycast extension',
      permissions: ['engine:calculate', 'profile:read', 'readings:read']
    });
    
    if (apiKeyResponse.status !== 200 && apiKeyResponse.status !== 201) {
      throw new Error(`API key generation failed: ${JSON.stringify(apiKeyResponse.data)}`);
    }
    
    const apiKey = apiKeyResponse.data.key || apiKeyResponse.data.apiKey;
    if (!apiKey) {
      throw new Error('No API key received from generation');
    }
    
    console.log('✅ API key generated successfully');
    
    // Step 5: Test API key
    console.log('🧪 Testing API key functionality...');
    const testResponse = await makeRequest(`${API_BASE}/engines/numerology/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }
    }, {
      input: {
        birth_date: '1991-08-13',
        full_name: 'Cumbipuram Nateshan Sheshanarayan Iyer'
      }
    });
    
    if (testResponse.status === 200 && testResponse.data.success) {
      console.log('✅ API key test successful');
    } else {
      console.log('⚠️  API key test failed, but key was generated');
    }
    
    // Step 6: Save credentials
    const credentials = {
      email: ADMIN_EMAIL,
      password: NEW_PASSWORD,
      apiKey: apiKey,
      jwt: jwt,
      baseUrl: API_BASE,
      timestamp: new Date().toISOString()
    };
    
    const credentialsPath = path.join(__dirname, '..', 'admin-credentials.json');
    fs.writeFileSync(credentialsPath, JSON.stringify(credentials, null, 2));
    
    console.log('\n🎉 Admin Reset Complete!');
    console.log('📋 Credentials Summary:');
    console.log(`   Email: ${ADMIN_EMAIL}`);
    console.log(`   Password: ${NEW_PASSWORD}`);
    console.log(`   API Key: ${apiKey}`);
    console.log(`   Base URL: ${API_BASE}`);
    console.log(`   Saved to: ${credentialsPath}`);
    console.log('\n🚀 Ready for Raycast extension!');
    
    return credentials;
    
  } catch (error) {
    console.error('❌ Reset process failed:', error.message);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  resetAdminPassword();
}

module.exports = { resetAdminPassword };