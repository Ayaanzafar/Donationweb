# PDF Generation Guide

## Converting Documentation to PDF

This guide explains how to convert the Markdown documentation files to PDF format.

---

## Method 1: Using Pandoc (Recommended)

### Installation

**Windows**:
```bash
# Download from: https://github.com/jgm/pandoc/releases
# Or use chocolatey:
choco install pandoc

# Install LaTeX for better formatting:
choco install miktex
```

**Mac**:
```bash
brew install pandoc
brew install --cask basictex
```

**Linux**:
```bash
sudo apt-get install pandoc texlive-latex-base
```

### Conversion Commands

**User Manual to PDF**:
```bash
pandoc USER_MANUAL.md -o USER_MANUAL.pdf --pdf-engine=xelatex -V geometry:margin=1in --toc
```

**Test Cases to PDF**:
```bash
pandoc TEST_CASES_DOCUMENTATION.md -o TEST_CASES_DOCUMENTATION.pdf --pdf-engine=xelatex -V geometry:margin=1in --toc
```

**With Custom Styling**:
```bash
pandoc USER_MANUAL.md -o USER_MANUAL.pdf \
  --pdf-engine=xelatex \
  -V geometry:margin=1in \
  -V fontsize=11pt \
  -V documentclass=article \
  --toc \
  --highlight-style=tango
```

---

## Method 2: Using Online Tools

### Option A: Dillinger.io
1. Go to https://dillinger.io
2. Copy content from USER_MANUAL.md
3. Click "Export as" → "PDF"
4. Download the PDF

### Option B: Markdown to PDF
1. Go to https://www.markdowntopdf.com
2. Upload or paste Markdown content
3. Click "Convert to PDF"
4. Download the PDF

### Option C: StackEdit
1. Go to https://stackedit.io
2. Import your Markdown file
3. Click "Export" → "PDF"
4. Download the PDF

---

## Method 3: Using VS Code Extension

### Installation
1. Open VS Code
2. Install "Markdown PDF" extension
3. Right-click on Markdown file
4. Select "Markdown PDF: Export (pdf)"

### Configuration
Add to VS Code settings.json:
```json
{
  "markdown-pdf.styles": [],
  "markdown-pdf.includeDefaultStyles": true,
  "markdown-pdf.margin.top": "1in",
  "markdown-pdf.margin.bottom": "1in",
  "markdown-pdf.margin.right": "1in",
  "markdown-pdf.margin.left": "1in"
}
```

---

## Method 4: Using Node.js (md-to-pdf)

### Installation
```bash
npm install -g md-to-pdf
```

### Conversion
```bash
md-to-pdf USER_MANUAL.md
md-to-pdf TEST_CASES_DOCUMENTATION.md
```

### With Options
```bash
md-to-pdf USER_MANUAL.md --pdf-options '{"format": "A4", "margin": {"top": "1in", "bottom": "1in", "left": "1in", "right": "1in"}}'
```

---

## Method 5: Using Python (markdown-pdf)

### Installation
```bash
pip install markdown-pdf
```

### Conversion
```bash
markdown-pdf USER_MANUAL.md
markdown-pdf TEST_CASES_DOCUMENTATION.md
```

---

## Method 6: Using GitHub Actions (Automated)

Create `.github/workflows/generate-pdf.yml`:

```yaml
name: Generate PDFs

on:
  push:
    paths:
      - 'USER_MANUAL.md'
      - 'TEST_CASES_DOCUMENTATION.md'

jobs:
  generate-pdf:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Pandoc
        run: |
          sudo apt-get install -y pandoc texlive-latex-base
      - name: Generate User Manual PDF
        run: |
          pandoc USER_MANUAL.md -o USER_MANUAL.pdf --pdf-engine=xelatex -V geometry:margin=1in --toc
      - name: Generate Test Cases PDF
        run: |
          pandoc TEST_CASES_DOCUMENTATION.md -o TEST_CASES_DOCUMENTATION.pdf --pdf-engine=xelatex -V geometry:margin=1in --toc
      - name: Upload PDFs
        uses: actions/upload-artifact@v2
        with:
          name: pdf-documents
          path: '*.pdf'
```

---

## Quick Start (Easiest Method)

### For Windows Users:

1. **Install Pandoc**:
   - Download from: https://github.com/jgm/pandoc/releases/latest
   - Install the .msi file

2. **Install MiKTeX** (for PDF generation):
   - Download from: https://miktex.org/download
   - Install the basic version

3. **Open PowerShell** in the project directory:
   ```powershell
   cd C:\Users\srini\OneDrive\Desktop\website
   pandoc USER_MANUAL.md -o USER_MANUAL.pdf --pdf-engine=xelatex -V geometry:margin=1in --toc
   pandoc TEST_CASES_DOCUMENTATION.md -o TEST_CASES_DOCUMENTATION.pdf --pdf-engine=xelatex -V geometry:margin=1in --toc
   ```

4. **PDFs will be generated** in the same directory!

---

## Recommended Settings

### For Best Results:

```bash
pandoc USER_MANUAL.md -o USER_MANUAL.pdf \
  --pdf-engine=xelatex \
  -V geometry:margin=1in \
  -V fontsize=11pt \
  -V documentclass=article \
  -V colorlinks=true \
  -V linkcolor=blue \
  -V urlcolor=blue \
  -V toccolor=gray \
  --toc \
  --toc-depth=3 \
  --highlight-style=tango \
  -V papersize=a4
```

---

## Troubleshooting

### Issue: "pandoc: command not found"
**Solution**: Add Pandoc to your PATH or reinstall

### Issue: "xelatex not found"
**Solution**: Install MiKTeX (Windows) or BasicTeX (Mac)

### Issue: "Missing fonts"
**Solution**: Install additional fonts or use default fonts

### Issue: "Table of contents not working"
**Solution**: Ensure `--toc` flag is included

---

## Alternative: Use Online Converter

If installation is difficult, use:
- **Dillinger.io**: https://dillinger.io
- **Markdown to PDF**: https://www.markdowntopdf.com
- **StackEdit**: https://stackedit.io

Simply copy-paste the Markdown content and export as PDF!

---

## Output Files

After conversion, you'll have:
- `USER_MANUAL.pdf` - Complete user manual
- `TEST_CASES_DOCUMENTATION.pdf` - Test cases documentation

Both files will be ready for distribution!

---

**Happy PDF Generation!** 📄

