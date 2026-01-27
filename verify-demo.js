// Verify the demo functionality
const fs = require('fs');

console.log('Verifying demo implementation...\n');

// Read the app.js file
const appJs = fs.readFileSync('public/js/app.js', 'utf8');

// Check for key functions
const requiredFunctions = [
  'showDemoModal',
  'renderDemoStep',
  'nextDemoStep',
  'prevDemoStep',
  'renderDemoPropertyView',
  'renderDemoCompetitorView',
  'renderDemoSearchView',
  'renderDemoDashboardView',
  'renderDemoAlertsView',
  'renderDemoSellerView'
];

let allFound = true;
requiredFunctions.forEach(func => {
  if (appJs.includes(`function ${func}(`)) {
    console.log(`✓ Found function: ${func}`);
  } else {
    console.log(`✗ Missing function: ${func}`);
    allFound = false;
  }
});

// Check for demo content
const demoContent = [
  'The Paramount Building',
  'Pizza Palace',
  'Spy on Your Competition',
  'Real-Time Alerts',
  'List Your Property',
  'Recent Inquiries'
];

console.log('\nVerifying demo content...\n');

demoContent.forEach(content => {
  if (appJs.includes(content)) {
    console.log(`✓ Found content: "${content}"`);
  } else {
    console.log(`✗ Missing content: "${content}"`);
    allFound = false;
  }
});

// Check for step navigation
if (appJs.includes('demoStep') && appJs.includes('nextDemoStep') && appJs.includes('prevDemoStep')) {
  console.log('\n✓ Step navigation implemented');
} else {
  console.log('\n✗ Step navigation missing');
  allFound = false;
}

// Check for 6 demo steps
const stepCount = (appJs.match(/renderDemo\w+View\(\)/g) || []).length;
if (stepCount >= 6) {
  console.log(`✓ Found ${stepCount} demo step renderers`);
} else {
  console.log(`✗ Only found ${stepCount} demo step renderers (need 6)`);
  allFound = false;
}

if (allFound) {
  console.log('\n✅ Verification PASSED - All demo features implemented!');
  process.exit(0);
} else {
  console.log('\n❌ Verification FAILED - Some features missing');
  process.exit(1);
}
