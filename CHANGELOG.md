# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-12-04

### Added
- Initial release of Table Display Visual
- **Table Layout**
  - Configurable preview row limit
  - Three column width modes: Auto, Fixed, Equal distribution
  - Adjustable row height
  - Grid lines with custom color
  - Alternating row colors
  - Text wrapping option
- **Header Formatting**
  - Font size, family, color, and background customization
  - Bold option
  - Text alignment (left, center, right)
  - Three orientation modes: Horizontal, Vertical (letter-by-letter), Angled
  - Custom rotation angle (-90° to 90°)
  - Vertical alignment (top, middle, bottom)
- **Click-to-Sort**
  - Click any column header to sort
  - Cycle through: ascending → descending → original order
  - Visual sort indicators (▲/▼)
- **Grand Total Row**
  - Automatic sum calculation for numeric columns
  - Configurable position: top (after headers) or bottom
  - Styled to match header formatting
- **Cell Formatting**
  - Font customization
  - Text alignment
  - Cell padding
  - Number formatting with locale support (US, EU, DK, FR)
  - Configurable decimal places
- **Large Data Support**
  - FetchMoreData API implementation
  - Handles 1M+ rows (up to ~100MB)
  - Loading indicator during data fetch
- **Certification Compliance**
  - Rendering Events API (renderingStarted/renderingFinished)
  - No external HTTP calls
  - No innerHTML with user data (uses DOM methods)
  - No npm vulnerabilities
  - ESLint compliant

### Technical Details
- Built with Power BI Visuals API 5.3.0
- TypeScript source code
- LESS styling
- Compatible with Power BI Desktop and Service

---

## Future Roadmap

Potential features for future versions:
- [ ] Excel export functionality (pending secure library)
- [ ] Column resizing by drag
- [ ] Column reordering
- [ ] Search/filter within visual
- [ ] Conditional formatting
- [ ] Custom tooltips
- [ ] High contrast mode support
- [ ] Keyboard navigation
- [ ] Localization support
