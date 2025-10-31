# Assets

This directory contains icons and images for the Flow Chrome extension.

## Required Icons

The Chrome extension requires icons in the following sizes:

- **icon-16.png** - Used in the extension toolbar
- **icon-32.png** - Used in the extension toolbar (retina)
- **icon-48.png** - Used in the extension management page
- **icon-128.png** - Used in the Chrome Web Store

## Creating Icons

### Design Guidelines

- **Shape**: Rounded square with 20% corner radius
- **Colors**: Use gradient from `#667eea` to `#764ba2`
- **Symbol**: Letter "F" or flow arrow icon
- **Background**: Gradient or solid color
- **Style**: Modern, clean, professional

### Tools

You can use:
- **Figma** - [figma.com](https://figma.com)
- **Canva** - [canva.com](https://canva.com)
- **Photoshop** - [adobe.com](https://adobe.com)
- **GIMP** - [gimp.org](https://gimp.org) (free)

### Quick Generation

For quick placeholder icons:

```bash
# Using ImageMagick
convert -size 16x16 xc:#667eea icon-16.png
convert -size 32x32 xc:#667eea icon-32.png
convert -size 48x48 xc:#667eea icon-48.png
convert -size 128x128 xc:#667eea icon-128.png
```

Or use an online icon generator:
- [favicon.io](https://favicon.io)
- [realfavicongenerator.net](https://realfavicongenerator.net)

## File Specifications

- **Format**: PNG with transparency
- **Color mode**: RGB
- **Bit depth**: 24-bit or 32-bit (with alpha)
- **Compression**: Optimize for web

## Current Status

⚠️ **TODO**: Replace placeholder icons with professional designs before launch.

For MVP/development, simple solid color icons are acceptable.
