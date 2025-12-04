# Table Display Visual for Power BI

A Power BI custom visual with precise column width control, sorting, angled headers, and comprehensive formatting options. **Designed to pass Microsoft certification requirements.**

![Power BI](https://img.shields.io/badge/Power%20BI-Custom%20Visual-F2C811?logo=powerbi)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

### Table Display
- **Precise Column Widths**: Auto, fixed pixel width, or equal distribution
- **Row Formatting**: Configurable height, alternating colors, grid lines
- **Large Data Support**: Handles 1M+ rows using fetchMoreData API

### Header Options
- **Text Orientation**: Horizontal, vertical (letter-by-letter), or angled
- **Custom Rotation**: Any angle from -90° to 90°
- **Vertical Alignment**: Top, middle, or bottom positioning
- **Click-to-Sort**: Ascending, descending, or original order

### Grand Total Row
- Automatic sum calculation for numeric columns
- Position at top (after headers) or bottom
- Styled to match header formatting

### Number Formatting
- Locale support: US (1,000.00), EU (1.000,00), DK, FR, or no separators
- Configurable decimal places

## 📸 Screenshots

```
┌──────────────────────────────────────────────────┐
│  N ▲    Q      A       │  Angled headers at -45° │
│  a      t      m       │                         │
│  m      y      o       │    ╱Name  ╱Qty  ╱Amount │
│  e             u       │   ╱      ╱     ╱        │
│                n       ├─────────────────────────┤
│                t       │  Alice   100    1,500   │
├────────┬──────┬────────┤  Bob     250    3,750   │
│ Alice  │ 100  │ 1,500  │  Carol   175    2,625   │
│ Bob    │ 250  │ 3,750  ├─────────────────────────┤
│ Carol  │ 175  │ 2,625  │  Total   525    7,875   │
├────────┼──────┼────────┴─────────────────────────┘
│ Total  │ 525  │ 7,875  │
└────────┴──────┴────────┘
  Vertical headers          Grand total row
```

## 🚀 Installation

### Option 1: Download Release
1. Download the latest `.pbiviz` file from [Releases](../../releases)
2. In Power BI Desktop, go to **File** → **Import** → **Power BI Visual**
3. Select the downloaded `.pbiviz` file

### Option 2: Build from Source
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/powerbi-table-display-visual.git
cd powerbi-table-display-visual

# Install dependencies
npm install

# Build the visual
npm run package

# The .pbiviz file will be in the dist/ folder
```

## ⚙️ Configuration Options

### Table Layout
| Setting | Description | Default |
|---------|-------------|---------|
| Preview Row Limit | Max rows to display (all included in data) | 20 |
| Column Width Mode | Auto / Fixed / Equal | Auto |
| Column Width (px) | Fixed width when in Fixed mode | 120 |
| Row Height (px) | Height of data rows | 28 |
| Show Grid Lines | Display cell borders | Yes |
| Alternate Row Color | Enable row striping | Yes |
| Show Grand Total | Display sum row | No |
| Grand Total Position | Top or Bottom | Bottom |

### Header Formatting
| Setting | Description | Default |
|---------|-------------|---------|
| Font Size | Header text size | 12px |
| Font Family | Header font | Segoe UI |
| Font Color | Header text color | #ffffff |
| Background Color | Header background | #217346 |
| Bold | Bold header text | Yes |
| Text Alignment | Left / Center / Right | Left |
| Text Orientation | Horizontal / Vertical / Angled | Horizontal |
| Rotation Angle | Angle for angled headers | -45° |
| Vertical Alignment | Top / Middle / Bottom | Bottom |

### Cell Formatting
| Setting | Description | Default |
|---------|-------------|---------|
| Font Size | Cell text size | 11px |
| Font Family | Cell font | Segoe UI |
| Font Color | Cell text color | #333333 |
| Background Color | Cell background | #ffffff |
| Text Alignment | Left / Center / Right | Left |
| Cell Padding | Inner padding | 8px |
| Number Format | Locale for numbers | da-DK |
| Decimal Places | Max decimal digits | 2 |

## 🔧 Development

### Prerequisites
- Node.js 18+
- npm or yarn
- Power BI Desktop (for testing)

### Setup Development Environment
```bash
# Install dependencies
npm install

# Start development server with live reload
npm run start

# In Power BI Desktop, enable Developer Visual:
# File → Options → Security → Enable Developer Visual
```

### Project Structure
```
├── assets/
│   └── icon.png           # Visual icon
├── src/
│   ├── settings.ts        # Formatting settings definitions
│   └── visual.ts          # Main visual implementation
├── style/
│   └── visual.less        # Styles
├── capabilities.json      # Visual capabilities & data mappings
├── pbiviz.json           # Visual metadata
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript config
```

### Build Commands
```bash
npm run start      # Development with hot reload
npm run package    # Build production .pbiviz
npm run lint       # Run ESLint
```

## ✅ Certification Status

This visual is designed to pass Microsoft Power BI certification:

| Requirement | Status |
|-------------|--------|
| npm audit (0 vulnerabilities) | ✅ |
| ESLint (no errors) | ✅ |
| No external HTTP calls | ✅ |
| Rendering Events API | ✅ |
| No innerHTML with user data | ✅ |
| No eval() or dynamic code | ✅ |

To verify certification readiness:
```bash
npm audit
npx eslint . --ext .ts,.tsx
pbiviz package --certification-audit
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Changelog

### v1.0.0
- Initial release
- Table display with configurable column widths
- Horizontal, vertical, and angled header orientations
- Click-to-sort functionality
- Grand total row (top or bottom position)
- Number formatting with locale support
- FetchMoreData API for large datasets (1M+ rows)
- Rendering Events API for certification compliance

## 🙏 Acknowledgments

- Built with [Power BI Visuals SDK](https://github.com/microsoft/PowerBI-visuals)
- Formatting utilities from [powerbi-visuals-utils-formattingmodel](https://github.com/microsoft/powerbi-visuals-utils-formattingmodel)

## 📧 Support

If you encounter any issues or have questions:
- Open an [Issue](../../issues) on GitHub
- Check existing issues for solutions

---

Made with ❤️ for the Power BI community
