# WitnessOS Raycast Extension - Deployment Guide

Comprehensive guide for building, testing, and publishing the WitnessOS consciousness platform extension to the Raycast Store.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Development Setup](#development-setup)
- [Build Process](#build-process)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [Publishing to Raycast Store](#publishing-to-raycast-store)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)
- [Maintenance](#maintenance)

## Prerequisites

### System Requirements

- **macOS**: 12.0 (Monterey) or later
- **Node.js**: 18.0.0 or later (LTS recommended)
- **npm**: 8.0.0 or later
- **Raycast**: Latest version installed
- **Git**: For version control

### Development Tools

```bash
# Install Raycast CLI (if not already installed)
npm install -g @raycast/cli

# Verify installation
raycast --version
```

### API Requirements

- **WitnessOS API Token**: Required for consciousness engines
- **AI Provider API Keys**: For AI synthesis features
  - Anthropic Claude API key (recommended)
  - OpenAI API key (optional)
  - Google Gemini API key (optional)

## Development Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd witnessos

# Install dependencies
npm install

# Verify package.json configuration
cat package.json | grep -A 10 "raycast"
```

### 2. Environment Configuration

```bash
# Copy environment template (if exists)
cp .env.example .env

# Configure API endpoints
echo "API_BASE_URL=https://api.witnessos.space" >> .env
echo "STAGING_URL=https://api-staging.witnessos.space" >> .env
```

### 3. Development Mode

```bash
# Start development server with hot reloading
npm run dev

# Alternative: Use Raycast CLI
raycast dev
```

## Build Process

### 1. Pre-Build Validation

```bash
# Run linting
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Run type checking
npm run typecheck

# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage
```

### 2. Build for Production

```bash
# Clean previous builds
npm run clean

# Build the extension
npm run build

# Verify build output
ls -la dist/
```

### 3. Build Validation

```bash
# Test the built extension
raycast build --validate

# Check bundle size
npm run analyze

# Verify all commands work
raycast test
```

## Testing & Quality Assurance

### 1. Automated Testing

```bash
# Run full test suite
npm run test:all

# Run specific test categories
npm run test:unit
npm run test:integration
npm run test:e2e

# Performance testing
npm run test:performance
```

### 2. Manual Testing Checklist

#### Core Functionality
- [ ] All consciousness engines activate correctly
- [ ] User profile data persists across sessions
- [ ] Cache management works properly
- [ ] Error handling displays appropriate messages
- [ ] Navigation flows work smoothly

#### UI/UX Testing
- [ ] All icons and images load correctly
- [ ] Keyboard shortcuts function properly
- [ ] Loading states display appropriately
- [ ] Empty states are handled gracefully
- [ ] Responsive design works on different screen sizes

#### Performance Testing
- [ ] Extension loads within 2 seconds
- [ ] Memory usage stays under 100MB
- [ ] No memory leaks during extended use
- [ ] Background refresh works efficiently
- [ ] Cache invalidation functions correctly

#### API Integration
- [ ] All API endpoints respond correctly
- [ ] Rate limiting is handled gracefully
- [ ] Offline mode works (cached data)
- [ ] Error recovery mechanisms function
- [ ] Authentication flows work properly

### 3. Accessibility Testing

```bash
# Run accessibility audits
npm run audit:accessibility

# Check keyboard navigation
npm run test:keyboard

# Verify screen reader compatibility
npm run test:screenreader
```

## Publishing to Raycast Store

### 1. Pre-Publication Checklist

#### Code Quality
- [ ] All tests passing (100% success rate)
- [ ] No linting errors or warnings
- [ ] TypeScript compilation successful
- [ ] Bundle size optimized (<5MB)
- [ ] No console errors in production build

#### Documentation
- [ ] README.md updated with latest features
- [ ] CHANGELOG.md includes all changes
- [ ] API documentation current
- [ ] User guide complete
- [ ] Screenshots updated

#### Metadata
- [ ] package.json version bumped
- [ ] Extension title and description accurate
- [ ] Keywords optimized for discovery
- [ ] Categories correctly assigned
- [ ] Author information complete

### 2. Version Management

```bash
# Update version (choose one)
npm version patch  # Bug fixes (1.0.0 -> 1.0.1)
npm version minor  # New features (1.0.0 -> 1.1.0)
npm version major  # Breaking changes (1.0.0 -> 2.0.0)

# Tag the release
git tag -a v$(node -p "require('./package.json').version") -m "Release v$(node -p "require('./package.json').version")"
git push origin --tags
```

### 3. Store Submission

```bash
# Build for production
npm run build

# Validate extension
raycast build --validate

# Submit to store
npm run publish

# Alternative: Use Raycast CLI
raycast publish
```

### 4. Store Listing Optimization

#### Title & Description
```
Title: WitnessOS - Consciousness & Spiritual Guidance

Description: 
Transform your daily routine with AI-powered spiritual guidance. Access numerology, tarot, human design, biorhythms, and I Ching directly from Raycast. Get personalized consciousness insights, daily guidance, and spiritual growth tools.

Features:
• 5 consciousness engines (Numerology, Tarot, Human Design, Biorhythms, I Ching)
• AI-powered synthesis and insights
• Daily and weekly spiritual guidance
• Personalized readings based on your profile
• Offline caching for instant access
• Beautiful, intuitive interface
```

#### Keywords
```
spiritual, consciousness, numerology, tarot, human design, biorhythm, i ching, meditation, guidance, astrology, mystical, wellness, personal growth, divination, oracle
```

#### Screenshots
- Main dashboard view
- Engine activation interface
- Results display with AI synthesis
- User profile configuration
- Daily guidance view

## Post-Deployment

### 1. Monitoring

```bash
# Monitor extension performance
raycast analytics

# Check error rates
raycast logs --level error

# Monitor API usage
curl -H "Authorization: Bearer $API_TOKEN" https://api.witnessos.space/metrics
```

### 2. User Feedback

- Monitor Raycast Store reviews
- Track GitHub issues and feature requests
- Analyze usage patterns and popular features
- Collect user feedback through in-app mechanisms

### 3. Performance Monitoring

```bash
# Check bundle size over time
npm run analyze -- --compare

# Monitor memory usage
npm run profile

# Track API response times
npm run benchmark
```

## Troubleshooting

### Common Build Issues

#### TypeScript Errors
```bash
# Clear TypeScript cache
npx tsc --build --clean

# Regenerate type definitions
npm run types:generate

# Check for missing dependencies
npm audit
```

#### Bundle Size Issues
```bash
# Analyze bundle composition
npm run analyze

# Check for duplicate dependencies
npm ls --depth=0

# Optimize imports
npm run optimize:imports
```

#### Runtime Errors
```bash
# Enable debug mode
DEBUG=true npm run dev

# Check console logs
raycast logs

# Validate API connections
npm run test:api
```

### Store Rejection Issues

#### Common Rejection Reasons
1. **Bundle too large**: Optimize assets and dependencies
2. **Missing metadata**: Complete package.json raycast configuration
3. **Broken functionality**: Ensure all commands work in production
4. **Poor UX**: Follow Raycast design guidelines
5. **API issues**: Ensure stable API connections

#### Resolution Steps
```bash
# Fix common issues
npm run fix:store-issues

# Re-validate before resubmission
npm run validate:store

# Resubmit
npm run publish
```

## Maintenance

### Regular Updates

```bash
# Update dependencies monthly
npm update
npm audit fix

# Update Raycast API
npm install @raycast/api@latest

# Update development tools
npm install -D typescript@latest @types/node@latest
```

### Security Updates

```bash
# Check for security vulnerabilities
npm audit

# Fix automatically
npm audit fix

# Manual review for high-severity issues
npm audit --audit-level high
```

### Performance Optimization

```bash
# Profile bundle size
npm run analyze

# Optimize images
npm run optimize:images

# Clean unused code
npm run clean:unused
```

### Backup & Recovery

```bash
# Backup configuration
cp package.json package.json.backup
cp -r src/ src.backup/

# Create deployment snapshot
git tag deployment-$(date +%Y%m%d-%H%M%S)

# Push to backup repository
git push backup main
```

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Code review completed
- [ ] Documentation updated
- [ ] Version bumped
- [ ] Changelog updated
- [ ] Security audit passed

### Deployment
- [ ] Build successful
- [ ] Validation passed
- [ ] Store submission completed
- [ ] Deployment tagged in Git
- [ ] Backup created

### Post-Deployment
- [ ] Extension available in store
- [ ] Functionality verified
- [ ] Monitoring enabled
- [ ] Team notified
- [ ] Documentation published
- [ ] Social media updated

## Support & Resources

### Documentation
- [Raycast Extension Development](https://developers.raycast.com/)
- [WitnessOS API Documentation](https://docs.witnessos.space/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Community
- [Raycast Discord](https://discord.gg/raycast)
- [WitnessOS Community](https://community.witnessos.space/)
- [GitHub Discussions](https://github.com/raycast/extensions/discussions)

### Emergency Contacts
- **Technical Lead**: [contact information]
- **Product Owner**: [contact information]
- **DevOps Team**: [contact information]

---

*Last updated: December 28, 2024*
*Version: 1.0.0*
*Maintained by: WitnessOS Development Team*