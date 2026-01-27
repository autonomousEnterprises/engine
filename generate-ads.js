const { createCanvas, registerFont } = require('canvas');
const fs = require('fs');
const path = require('path');

// Ensure output directory exists
const outputDir = path.join(__dirname, 'public', 'ads');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Brand colors
const COLORS = {
  brandBlue: '#3b82f6',
  brandBlueDark: '#2563eb',
  brandBlueDarker: '#1d4ed8',
  dark: '#0a0a0a',
  darkSurface: '#1a1a1a',
  white: '#ffffff',
  gray: '#9ca3af',
};

// Ad sizes for different platforms
const SIZES = {
  square: { width: 1080, height: 1080, name: 'square' }, // Instagram
  landscape: { width: 1200, height: 628, name: 'landscape' }, // Facebook/LinkedIn
  story: { width: 1080, height: 1920, name: 'story' }, // Instagram Stories
  twitter: { width: 1200, height: 675, name: 'twitter' }, // Twitter
};

// Ad messaging angles
const ANGLES = [
  {
    id: 'price',
    headline: 'CoStar charges $500+/mo',
    subheadline: 'We charge $99',
    body: 'Same CRE data. 80% less cost.',
    cta: 'Start Free Trial'
  },
  {
    id: 'competitive',
    headline: 'See Competitors\' Data',
    subheadline: 'Before They See Yours',
    body: 'Track deals, ownership changes, market moves',
    cta: 'Get Intel Now'
  },
  {
    id: 'founding',
    headline: 'First 10 Brokers',
    subheadline: '$99/mo Locked For 1 Year',
    body: 'Founding member pricing. Limited spots.',
    cta: 'Claim Your Spot'
  },
  {
    id: 'ai',
    headline: '24/7 AI Assistant',
    subheadline: 'Included Free',
    body: 'Research properties, track deals, instant alerts',
    cta: 'Try It Free'
  }
];

function createGradientBackground(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, COLORS.dark);
  gradient.addColorStop(1, COLORS.darkSurface);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function createBlueAccent(ctx, width, height, size) {
  // Diagonal blue accent stripe
  const gradient = ctx.createLinearGradient(0, 0, width * 0.4, height * 0.4);
  gradient.addColorStop(0, COLORS.brandBlue);
  gradient.addColorStop(1, COLORS.brandBlueDark);

  ctx.fillStyle = gradient;
  ctx.globalAlpha = 0.15;

  if (size.name === 'story') {
    // Vertical stripe for stories
    ctx.fillRect(0, 0, width * 0.3, height);
  } else {
    // Diagonal stripe for horizontal layouts
    ctx.beginPath();
    ctx.moveTo(width * 0.6, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, height * 0.6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.globalAlpha = 1.0;
}

function drawText(ctx, text, x, y, fontSize, fontWeight, color, maxWidth, lineHeight = 1.2) {
  ctx.fillStyle = color;
  ctx.font = `${fontWeight} ${fontSize}px sans-serif`;
  ctx.textAlign = 'left';

  // Word wrap
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && line !== '') {
      ctx.fillText(line.trim(), x, currentY);
      line = word + ' ';
      currentY += fontSize * lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);

  return currentY + fontSize * lineHeight; // Return final Y position
}

function createAd(angle, size) {
  const canvas = createCanvas(size.width, size.height);
  const ctx = canvas.getContext('2d');

  // Background
  createGradientBackground(ctx, size.width, size.height);
  createBlueAccent(ctx, size.width, size.height, size);

  // Calculate responsive sizing
  const scale = size.width / 1200;
  const padding = 60 * scale;
  const contentWidth = size.width - (padding * 2);

  // Logo/Brand at top
  ctx.fillStyle = COLORS.brandBlue;
  ctx.font = `bold ${48 * scale}px sans-serif`;
  ctx.fillText('Propertip', padding, padding + 40 * scale);

  // Main content positioning
  let yPos;
  if (size.name === 'story') {
    yPos = size.height * 0.3; // Vertical layout
  } else {
    yPos = size.height * 0.35;
  }

  // Headline
  ctx.fillStyle = COLORS.white;
  ctx.font = `bold ${72 * scale}px sans-serif`;
  yPos = drawText(ctx, angle.headline, padding, yPos, 72 * scale, 'bold', COLORS.white, contentWidth, 1.1);

  // Subheadline
  yPos += 20 * scale;
  ctx.font = `bold ${56 * scale}px sans-serif`;
  yPos = drawText(ctx, angle.subheadline, padding, yPos, 56 * scale, 'bold', COLORS.brandBlue, contentWidth, 1.1);

  // Body text
  yPos += 30 * scale;
  ctx.font = `400 ${32 * scale}px sans-serif`;
  yPos = drawText(ctx, angle.body, padding, yPos, 32 * scale, '400', COLORS.gray, contentWidth, 1.4);

  // CTA Button
  yPos += 50 * scale;
  const buttonWidth = 300 * scale;
  const buttonHeight = 70 * scale;

  // Button gradient
  const buttonGradient = ctx.createLinearGradient(padding, yPos, padding + buttonWidth, yPos);
  buttonGradient.addColorStop(0, COLORS.brandBlue);
  buttonGradient.addColorStop(1, COLORS.brandBlueDark);

  ctx.fillStyle = buttonGradient;
  ctx.fillRect(padding, yPos, buttonWidth, buttonHeight);

  // Button text
  ctx.fillStyle = COLORS.white;
  ctx.font = `600 ${28 * scale}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(angle.cta, padding + buttonWidth / 2, yPos + buttonHeight / 2 + 10 * scale);

  // Bottom tagline
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.gray;
  ctx.font = `400 ${24 * scale}px sans-serif`;
  ctx.fillText('AI-Powered CRE Intelligence', padding, size.height - padding);

  return canvas;
}

// Generate all combinations
console.log('Generating ad creatives...\n');

let count = 0;
for (const angle of ANGLES) {
  for (const [sizeName, size] of Object.entries(SIZES)) {
    const canvas = createAd(angle, size);
    const filename = `ad-${angle.id}-${size.name}.png`;
    const filepath = path.join(outputDir, filename);

    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(filepath, buffer);

    count++;
    console.log(`✓ Created: ${filename} (${size.width}x${size.height})`);
  }
}

console.log(`\n✓ Generated ${count} ad creatives in /public/ads/`);
console.log('\nFiles created:');
console.log('- 4 angles × 4 sizes = 16 total ad images');
console.log('- Square (1080x1080) for Instagram feed');
console.log('- Landscape (1200x628) for Facebook/LinkedIn');
console.log('- Story (1080x1920) for Instagram Stories');
console.log('- Twitter (1200x675) for Twitter posts');
