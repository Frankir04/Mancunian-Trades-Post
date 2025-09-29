// Manual Route Validation Script
// Run this to verify all newly implemented routes are accessible

const routes = [
  { path: '/services', description: 'Services Directory' },
  { path: '/traders/profile', description: 'Trader Profile Management' },
  { path: '/traders/leads', description: 'Lead Management Dashboard' },
  { path: '/traders/quotes', description: 'Quote Management System' },
  { path: '/homeowners/post-job', description: 'Job Posting Interface' },
  { path: '/insurance/advisor', description: 'Insurance Advisory Tool' }
];

async function validateRoute(route) {
  try {
    const response = await fetch(`http://localhost:3000${route.path}`);
    const status = response.status;
    const contentType = response.headers.get('content-type');
    
    if (status === 200 && contentType?.includes('text/html')) {
      console.log(`✅ ${route.description} (${route.path}) - Working`);
      return true;
    } else {
      console.log(`❌ ${route.description} (${route.path}) - Status: ${status}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${route.description} (${route.path}) - Error: ${error.message}`);
    return false;
  }
}

async function validateAllRoutes() {
  console.log('🔍 Validating newly implemented routes...\n');
  
  let successCount = 0;
  
  for (const route of routes) {
    const success = await validateRoute(route);
    if (success) successCount++;
    await new Promise(resolve => setTimeout(resolve, 500)); // Small delay
  }
  
  console.log(`\n📊 Results: ${successCount}/${routes.length} routes working`);
  
  if (successCount === routes.length) {
    console.log('🎉 All newly implemented routes are working correctly!');
    console.log('✅ Mission Accomplished: Zero 404 errors on critical pages');
  } else {
    console.log(`⚠️  ${routes.length - successCount} routes need attention`);
  }
}

// Check if running in Node.js environment
if (typeof window === 'undefined') {
  validateAllRoutes();
} else {
  console.log('Run this script in Node.js environment');
}