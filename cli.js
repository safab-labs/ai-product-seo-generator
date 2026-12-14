#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { generateProductSEO, parseCSV, toCSV } = require("./generator");

async function main() {
  const inputPath = process.argv[2] || "sample-products.csv";
  const outputPath = process.argv[3] || "output-seo.csv";

  const resolvedInput = path.resolve(process.cwd(), inputPath);
  if (!fs.existsSync(resolvedInput)) {
    console.error(`Input file not found: ${resolvedInput}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(resolvedInput, "utf8");
  const products = parseCSV(raw);

  if (products.length === 0) {
    console.error("No product rows found in CSV.");
    process.exit(1);
  }

  console.log(`Processing ${products.length} product(s)...`);
  const results = [];

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const label = product.name || `Row ${i + 1}`;
    try {
      const seo = await generateProductSEO(product);
      results.push({
        name: product.name || "",
        brand: product.brand || "",
        category: product.category || "",
        mode: seo.mode,
        seo_title: seo.seo_title,
        meta_description: seo.meta_description,
        description: seo.description,
        seo_tags: Array.isArray(seo.seo_tags) ? seo.seo_tags.join(", ") : seo.seo_tags,
        instagram_caption: seo.instagram_caption,
      });
      console.log(`  [${i + 1}/${products.length}] Done: ${label} (${seo.mode} mode)`);
    } catch (err) {
      console.error(`  [${i + 1}/${products.length}] Failed: ${label} -> ${err.message}`);
    }
  }

  const headers = [
    "name",
    "brand",
    "category",
    "mode",
    "seo_title",
    "meta_description",
    "description",
    "seo_tags",
    "instagram_caption",
  ];

  const resolvedOutput = path.resolve(process.cwd(), outputPath);
  fs.writeFileSync(resolvedOutput, toCSV(headers, results), "utf8");
  console.log(`\nSaved SEO output to: ${resolvedOutput}`);
}

main();
