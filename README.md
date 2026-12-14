# AI Product Description & SEO Generator

A zero-dependency Node.js tool that turns basic product details into **SEO-ready titles, meta descriptions, product copy, keyword tags, and Instagram captions**—via a local Web UI or a Bulk CSV CLI.

Works out of the box in **Offline Demo Mode**, or connect **Gemini**, **OpenAI**, or **Groq** with a single environment variable.

![AI Product Description & SEO Generator Preview](assets/preview.jpg)

## Features

- **Zero dependencies:** Uses built-in Node.js (`>=18`) APIs—no `npm install` required.
- **Web UI:** Clean local interface with one-click copy buttons.
- **Bulk CSV CLI:** Process an entire catalog (`sample-products.csv`) into an SEO-ready CSV (`output-seo.csv`).
- **Multi-Provider AI:** Supports Gemini (`GEMINI_API_KEY`), OpenAI (`OPENAI_API_KEY`), Groq (`GROQ_API_KEY`), or Offline Demo Mode.

## Quick Start

### 1. Run the Web UI
```bash
node server.js
```
Open `http://localhost:3000` in your browser.

### 2. Run Bulk CSV Mode
```bash
node cli.js sample-products.csv output-seo.csv
```

### 3. Enable Live AI (Optional)
Set one API key in your terminal before running:

**PowerShell (Windows):**
```powershell
$env:GEMINI_API_KEY="your_api_key_here"
node server.js
```

**macOS / Linux:**
```bash
GEMINI_API_KEY="your_api_key_here" node server.js
```

*(You can use `OPENAI_API_KEY` or `GROQ_API_KEY` the same way.)*

## Sample Output

**Input:**
- **Product:** `Bagru Handblock Indigo Cotton Kurta`
- **Brand:** `SA Fab`
- **Material:** `100% handspun cotton, natural indigo dye`

**Generated Output:**
- **SEO Title:** `Bagru Handblock Indigo Cotton Kurta | 100% handspun cotton by SA Fab`
- **Meta Description:** `Shop Bagru Handblock Indigo Cotton Kurta crafted with 100% handspun cotton, natural indigo dye. Designed for eco-conscious shoppers.`
- **SEO Tags:** `bagru`, `handblock`, `indigo`, `cotton`, `kurta`, `ethnic`, `handmade`, `sustainable`

## CSV Input Format

Include these columns in your input CSV:
`name,brand,category,material,features,audience,tone`

## License

[MIT](LICENSE)
