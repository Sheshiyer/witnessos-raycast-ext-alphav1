# WitnessOS Raycast Extension - Publishing Guide

Detailed guide for submitting and maintaining the WitnessOS extension in the Raycast Store.

## Overview

The Raycast Store uses a GitHub-based submission process where extensions are submitted as Pull Requests to the official `raycast/extensions` repository.

## Publishing Process

### 1. Prepare Extension for Submission

#### Validate Extension Structure
```bash
# Ensure proper directory structure
witnessos/
├── package.json          # Extension manifest
├── src/                  # Source code
│   ├── index.tsx        # Main command entry
│   ├── unified-consciousness-dashboard.tsx
│   └── ...
├── assets/              # Icons and images
│   ├── command-icon.png # 512x512 PNG
│   └── ...
├── README.md            # Extension documentation
└── CHANGELOG.md         # Version history
```

#### Package.json Configuration
```json
{
  "$schema": "https://www.raycast.com/schemas/extension.json",
  "name": "witnessos",
  "title": "WitnessOS - Consciousness & Spiritual Guidance",
  "description": "AI-powered spiritual guidance with numerology, tarot, human design, biorhythms, and I Ching",
  "icon": "command-icon.png",
  "author": "witnessos",
  "categories": [
    "Productivity",
    "Developer Tools",
    "Fun"
  ],
  "license": "MIT",
  "commands": [
    {
      "name": "unified-consciousness-dashboard",
      "title": "Consciousness Dashboard",
      "description": "Access all consciousness engines and spiritual guidance tools",
      "mode": "view"
    }
  ],
  "preferences": [
    {
      "name": "apiToken",
      "type": "password",
      "required": false,
      "title": "WitnessOS API Token",
      "description": "Your WitnessOS API token for enhanced features"
    },
    {
      "name": "aiProvider",
      "type": "dropdown",
      "required": false,
      "title": "AI Provider",
      "description": "Choose your preferred AI provider for synthesis",
      "default": "claude",
      "data": [
        {
          "title": "Anthropic Claude",
          "value": "claude"
        },
        {
          "title": "OpenAI GPT",
          "value": "openai"
        },
        {
          "title": "Google Gemini",
          "value": "gemini"
        }
      ]
    }
  ],
  "dependencies": {
    "@raycast/api": "^1.65.0",
    "@raycast/utils": "^1.10.0"
  },
  "devDependencies": {
    "@raycast/eslint-config": "1.0.6",
    "@types/node": "18.8.3",
    "@types/react": "18.0.9",
    "eslint": "^8.51.0",
    "prettier": "^3.0.0",
    "typescript": "^5.2.2"
  },
  "scripts": {
    "build": "ray build -e dist",
    "dev": "ray develop",
    "fix-lint": "ray lint --fix",
    "lint": "ray lint",
    "publish": "npx @raycast/api@latest publish"
  }
}
```

### 2. Create Store Assets

#### Command Icons
- **Size**: 512x512 pixels
- **Format**: PNG with transparency
- **Style**: Follow Raycast design guidelines
- **Location**: `assets/command-icon.png`

#### Screenshots (Optional but Recommended)
- **Size**: 1280x800 pixels (16:10 aspect ratio)
- **Format**: PNG or JPG
- **Content**: Show key features and UI
- **Location**: `metadata/screenshots/`

### 3. Documentation Requirements

#### README.md Structure
```markdown
# WitnessOS - Consciousness & Spiritual Guidance

Transform your daily routine with AI-powered spiritual guidance.

## Features

- **5 Consciousness Engines**: Numerology, Tarot, Human Design, Biorhythms, I Ching
- **AI-Powered Synthesis**: Get personalized insights and guidance
- **Daily Guidance**: Receive spiritual guidance for your day
- **Offline Caching**: Access readings without internet connection
- **Beautiful Interface**: Intuitive and calming user experience

## Setup

1. Install the extension from Raycast Store
2. (Optional) Configure your WitnessOS API token in preferences
3. (Optional) Choose your preferred AI provider
4. Start exploring consciousness engines!

## Usage

### Quick Start
1. Open Raycast
2. Type "Consciousness Dashboard" or use the shortcut
3. Select your desired consciousness engine
4. Follow the prompts to get your reading

### Available Engines

#### Numerology
Discover your life path, destiny, and soul urge numbers based on your birth date and name.

#### Tarot
Receive guidance through traditional tarot card readings with AI interpretation.

#### Human Design
Explore your unique energetic blueprint and decision-making strategy.

#### Biorhythms
Track your physical, emotional, and intellectual cycles.

#### I Ching
Consult the ancient Chinese oracle for wisdom and guidance.

## Configuration

### API Token (Optional)
For enhanced features and unlimited readings, configure your WitnessOS API token:
1. Visit [WitnessOS Dashboard](https://app.witnessos.space)
2. Generate an API token
3. Add it to extension preferences

### AI Provider (Optional)
Choose your preferred AI provider for synthesis:
- **Anthropic Claude**: Recommended for spiritual insights
- **OpenAI GPT**: Great for detailed explanations
- **Google Gemini**: Balanced approach

## Privacy

- All personal data is stored locally on your device
- API calls are made directly to WitnessOS servers
- No data is shared with third parties
- You can clear all data anytime through preferences

## Support

- [Documentation](https://docs.witnessos.space)
- [Community](https://community.witnessos.space)
- [GitHub Issues](https://github.com/witnessos/raycast-extension/issues)

## License

MIT License - see LICENSE file for details.
```

#### CHANGELOG.md
```markdown
# Changelog

All notable changes to the WitnessOS Raycast extension will be documented in this file.

## [1.0.0] - 2024-12-28

### Added
- Initial release of WitnessOS Raycast extension
- Unified consciousness dashboard
- 5 consciousness engines (Numerology, Tarot, Human Design, Biorhythms, I Ching)
- AI-powered synthesis and insights
- User profile management
- Offline caching system
- Performance optimizations
- Comprehensive error handling

### Features
- **Consciousness Engines**: Access to all major spiritual guidance systems
- **AI Integration**: Personalized insights using multiple AI providers
- **Caching**: Intelligent caching for offline access
- **User Experience**: Intuitive interface with smooth navigation
- **Customization**: Configurable preferences and settings

### Technical
- Built with TypeScript and React
- Comprehensive test suite
- Performance monitoring
- Memory optimization
- Error recovery mechanisms
```

### 4. Pre-Submission Validation

#### Automated Checks
```bash
# Install Raycast CLI
npm install -g @raycast/cli

# Validate extension
ray validate

# Build extension
ray build

# Lint code
ray lint

# Run tests
npm test
```

#### Manual Validation Checklist
- [ ] All commands work correctly
- [ ] Icons display properly
- [ ] No console errors
- [ ] Preferences function correctly
- [ ] Error states handled gracefully
- [ ] Performance is acceptable
- [ ] Documentation is complete
- [ ] Screenshots are current

### 5. Store Submission Process

#### Method 1: Using Raycast CLI (Recommended)
```bash
# Navigate to extension directory
cd witnessos

# Submit to store
ray publish

# Follow the interactive prompts:
# 1. Confirm extension details
# 2. Review submission checklist
# 3. Authorize GitHub access
# 4. Create pull request
```

#### Method 2: Manual GitHub Submission

1. **Fork the Repository**
   ```bash
   # Fork raycast/extensions on GitHub
   git clone https://github.com/YOUR_USERNAME/extensions.git
   cd extensions
   ```

2. **Add Your Extension**
   ```bash
   # Create extension directory
   mkdir extensions/witnessos
   
   # Copy your extension files
   cp -r /path/to/your/witnessos/* extensions/witnessos/
   ```

3. **Create Pull Request**
   ```bash
   # Create branch
   git checkout -b add-witnessos-extension
   
   # Add files
   git add extensions/witnessos/
   
   # Commit
   git commit -m "Add WitnessOS - Consciousness & Spiritual Guidance extension"
   
   # Push
   git push origin add-witnessos-extension
   ```

4. **Submit PR on GitHub**
   - Go to your forked repository
   - Click "New Pull Request"
   - Fill out the PR template
   - Submit for review

### 6. Pull Request Template

```markdown
## Extension Submission: WitnessOS - Consciousness & Spiritual Guidance

### Description
AI-powered spiritual guidance extension providing access to numerology, tarot, human design, biorhythms, and I Ching directly within Raycast.

### Features
- 5 consciousness engines with AI synthesis
- Offline caching for instant access
- Personalized readings and guidance
- Beautiful, intuitive interface
- Comprehensive error handling

### Testing
- [ ] All commands tested and working
- [ ] No console errors
- [ ] Performance optimized
- [ ] Error states handled
- [ ] Documentation complete

### Checklist
- [ ] Extension follows Raycast guidelines
- [ ] Icons are 512x512 PNG format
- [ ] README.md is comprehensive
- [ ] CHANGELOG.md is included
- [ ] No sensitive data in code
- [ ] Proper error handling
- [ ] TypeScript types are correct

### Screenshots
[Include 2-3 screenshots showing key features]

### Additional Notes
This extension provides spiritual guidance tools that help users with personal growth and daily decision-making. All data is processed locally with optional cloud sync.
```

## Review Process

### What Reviewers Check

1. **Code Quality**
   - TypeScript usage and types
   - React best practices
   - Error handling
   - Performance considerations

2. **User Experience**
   - Intuitive navigation
   - Proper loading states
   - Error messages
   - Keyboard shortcuts

3. **Store Guidelines**
   - Appropriate category
   - Clear description
   - Proper icons
   - Complete documentation

4. **Functionality**
   - All commands work
   - Preferences function
   - No crashes or errors
   - Reasonable performance

### Common Review Feedback

#### Code Issues
- Missing TypeScript types
- Improper error handling
- Performance problems
- Security concerns

#### UX Issues
- Confusing navigation
- Missing loading states
- Poor error messages
- Inconsistent design

#### Documentation Issues
- Incomplete README
- Missing setup instructions
- Unclear feature descriptions
- No usage examples

### Addressing Review Feedback

```bash
# Make requested changes
# Update your local extension

# Commit changes
git add .
git commit -m "Address review feedback: [specific changes]"

# Push to your PR branch
git push origin add-witnessos-extension

# Comment on PR with summary of changes
```

## Post-Approval Process

### 1. Merge and Release
- Raycast team merges your PR
- Extension is built and deployed
- Available in Raycast Store within 24 hours

### 2. Verification
```bash
# Search for your extension
raycast search "WitnessOS"

# Install and test
raycast install witnessos
```

### 3. Monitoring
- Monitor store reviews
- Track download metrics
- Watch for user feedback
- Monitor error reports

## Updating Your Extension

### Version Updates

1. **Update Code**
   ```bash
   # Make your changes
   # Update version in package.json
   npm version patch  # or minor/major
   ```

2. **Update Documentation**
   ```bash
   # Update CHANGELOG.md
   # Update README.md if needed
   # Update screenshots if UI changed
   ```

3. **Submit Update**
   ```bash
   # Create new branch
   git checkout -b update-witnessos-v1.0.1
   
   # Copy updated files
   cp -r /path/to/updated/witnessos/* extensions/witnessos/
   
   # Commit and push
   git add .
   git commit -m "Update WitnessOS extension to v1.0.1"
   git push origin update-witnessos-v1.0.1
   
   # Create PR
   ```

### Update PR Template
```markdown
## Extension Update: WitnessOS v1.0.1

### Changes
- [List specific changes]
- [Bug fixes]
- [New features]
- [Performance improvements]

### Testing
- [ ] All existing functionality works
- [ ] New features tested
- [ ] No regressions introduced
- [ ] Performance maintained or improved

### Migration Notes
[Any breaking changes or migration steps for users]
```

## Best Practices

### Development
- Follow TypeScript best practices
- Use Raycast UI components
- Implement proper error handling
- Optimize for performance
- Write comprehensive tests

### Documentation
- Keep README.md updated
- Maintain detailed CHANGELOG.md
- Include setup instructions
- Provide usage examples
- Document all features

### User Experience
- Design intuitive workflows
- Provide clear feedback
- Handle edge cases gracefully
- Optimize loading times
- Follow Raycast design patterns

### Maintenance
- Monitor user feedback
- Fix bugs promptly
- Keep dependencies updated
- Respond to store reviews
- Plan feature roadmap

## Troubleshooting

### Common Submission Issues

#### "Extension validation failed"
```bash
# Check validation errors
ray validate --verbose

# Common fixes:
# - Fix package.json schema
# - Add missing icons
# - Fix TypeScript errors
# - Update dependencies
```

#### "Build failed"
```bash
# Check build output
ray build --verbose

# Common fixes:
# - Fix import errors
# - Resolve type issues
# - Update dependencies
# - Check file paths
```

#### "PR checks failing"
- Check GitHub Actions logs
- Fix linting errors
- Resolve test failures
- Update documentation

### Getting Help

- **Raycast Discord**: [discord.gg/raycast](https://discord.gg/raycast)
- **GitHub Discussions**: [github.com/raycast/extensions/discussions](https://github.com/raycast/extensions/discussions)
- **Documentation**: [developers.raycast.com](https://developers.raycast.com)
- **Examples**: Browse existing extensions in the repository

## Success Metrics

### Key Performance Indicators
- **Downloads**: Track extension adoption
- **Reviews**: Monitor user satisfaction
- **Usage**: Analyze command usage patterns
- **Retention**: Track user engagement over time

### Analytics Tools
- Raycast Store analytics (when available)
- GitHub repository insights
- User feedback channels
- Error monitoring services

---

*This guide covers the complete publishing process for Raycast extensions. For the most up-to-date information, always refer to the official Raycast documentation.*

*Last updated: December 28, 2024*
*Version: 1.0.0*