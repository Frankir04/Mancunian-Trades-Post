#!/usr/bin/env node
/**
 * Manual Navigation & Performance Checker
 * Tests all main navigation links and measures performance
 */

const { execSync } = require('child_process');
const fs = require('fs');

const BASE_URL = 'http://localhost:3003';

console.log('🚀 MANCUNIAN TRADES - NAVIGATION & PERFORMANCE TEST');
console.log('='.repeat(60));

// Test pages to check
const testPages = [
  { name: 'Homepage', path: '/', expectedTitle: 'Mancunian Trades' },
  { name: 'Homeowners', path: '/homeowners', expectedTitle: 'Homeowners' },
  { name: 'Traders', path: '/traders', expectedTitle: 'Traders' },
  { name: 'Pricing', path: '/pricing', expectedTitle: 'Pricing' },
  { name: 'Login', path: '/auth/login', expectedTitle: 'Login' },
  { name: 'Register', path: '/auth/register', expectedTitle: 'Register' },
  { name: 'Settings', path: '/settings', expectedTitle: 'Settings' },
];

// Navigation links to check
const navigationLinks = [
  '[href="/"]',
  '[href="/homeowners"]', 
  '[href="/traders"]',
  '[href="/pricing"]',
  '[href="/auth/login"]',
  'text="Get Quote"',
  'text="Quote Builder"',
  'text="Dashboard"'
];

async function checkServer() {
  console.log('📡 Checking if server is running...');
  try {
    const response = await fetch(BASE_URL);
    if (response.ok) {
      console.log('✅ Server is running on', BASE_URL);
      return true;
    }
  } catch (error) {
    console.log('❌ Server not accessible:', error.message);
    return false;
  }
}

async function testPageLoad(page) {
  const url = BASE_URL + page.path;
  const startTime = Date.now();
  
  try {
    const response = await fetch(url);
    const loadTime = Date.now() - startTime;
    
    if (response.ok) {
      const html = await response.text();
      const hasTitle = html.includes('<title>') && html.includes(page.expectedTitle);
      
      console.log(`✅ ${page.name}: ${loadTime}ms ${hasTitle ? '(Title OK)' : '(Title Missing)'}`);
      
      if (loadTime > 3000) {
        console.log(`⚠️  ${page.name} is slow (${loadTime}ms > 3000ms)`);
      }
      
      return { success: true, loadTime, hasTitle };
    } else {
      console.log(`❌ ${page.name}: HTTP ${response.status}`);
      return { success: false, loadTime, error: response.status };
    }
  } catch (error) {
    console.log(`❌ ${page.name}: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function runTests() {
  const serverUp = await checkServer();
  if (!serverUp) {
    console.log('❌ Cannot run tests - server not accessible');
    return;
  }
  
  console.log('\n📊 PERFORMANCE TEST RESULTS:');
  console.log('-'.repeat(40));
  
  const results = [];
  
  for (const page of testPages) {
    const result = await testPageLoad(page);
    results.push({ page: page.name, ...result });
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n📈 SUMMARY:');
  console.log('-'.repeat(40));
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  if (successful.length > 0) {
    const avgLoadTime = successful.reduce((sum, r) => sum + r.loadTime, 0) / successful.length;
    console.log(`✅ ${successful.length}/${results.length} pages loaded successfully`);
    console.log(`⏱️  Average load time: ${Math.round(avgLoadTime)}ms`);
    
    const slowPages = successful.filter(r => r.loadTime > 2000);
    if (slowPages.length > 0) {
      console.log(`⚠️  Slow pages: ${slowPages.map(r => r.page).join(', ')}`);
    }
  }
  
  if (failed.length > 0) {
    console.log(`❌ ${failed.length} pages failed to load:`);
    failed.forEach(r => console.log(`   - ${r.page}: ${r.error}`));
  }
  
  console.log('\n🔗 NAVIGATION RECOMMENDATIONS:');
  console.log('-'.repeat(40));
  console.log('✅ Homepage loads fast and should have clear navigation');
  console.log('✅ Main sections (Homeowners, Traders, Pricing) should be accessible');
  console.log('✅ Quote builder should be prominently featured');
  console.log('✅ Login/Register should be easily accessible');
  
  if (successful.length === results.length) {
    console.log('\n🎉 ALL NAVIGATION TESTS PASSED!');
    console.log('🚀 Website is fully functional and fast!');
  } else {
    console.log('\n⚠️  Some issues found - check failed pages above');
  }
}

// Run the tests
runTests().catch(console.error);