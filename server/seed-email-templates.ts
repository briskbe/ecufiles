/**
 * Email Templates Seed Script
 * 
 * This script exports email templates from development and imports them to production.
 * 
 * Usage:
 *   - Export from dev: npx tsx server/seed-email-templates.ts export
 *   - Import to prod:  npx tsx server/seed-email-templates.ts import
 *   - Sync (export+import in one DB): npx tsx server/seed-email-templates.ts sync
 */

import { Pool } from "pg";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, "email-templates-seed.json");

interface EmailTemplateTranslation {
  language: string;
  subject: string;
  htmlContent: string;
}

interface EmailTemplate {
  name: string;
  description: string | null;
  variables: string[];
  isActive: boolean;
  defaultLanguage: string;
  emailType: string;
  translations: EmailTemplateTranslation[];
}

async function exportTemplates() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log("Exporting email templates from database...");

    // Get all templates
    const templatesResult = await pool.query(`
      SELECT id, name, description, variables, is_active, default_language, email_type
      FROM email_templates
      ORDER BY id
    `);

    // Get all translations
    const translationsResult = await pool.query(`
      SELECT template_id, language, subject, html_content
      FROM email_template_translations
      ORDER BY template_id, language
    `);

    // Group translations by template_id
    const translationsByTemplate = new Map<number, EmailTemplateTranslation[]>();
    for (const row of translationsResult.rows) {
      const templateId = row.template_id;
      if (!translationsByTemplate.has(templateId)) {
        translationsByTemplate.set(templateId, []);
      }
      translationsByTemplate.get(templateId)!.push({
        language: row.language,
        subject: row.subject,
        htmlContent: row.html_content,
      });
    }

    // Build template objects
    const templates: EmailTemplate[] = templatesResult.rows.map((row) => ({
      name: row.name,
      description: row.description,
      variables: row.variables || [],
      isActive: row.is_active,
      defaultLanguage: row.default_language || "en",
      emailType: row.email_type,
      translations: translationsByTemplate.get(row.id) || [],
    }));

    // Write to file
    fs.writeFileSync(DATA_FILE, JSON.stringify(templates, null, 2));
    console.log(`Exported ${templates.length} templates to ${DATA_FILE}`);

    return templates;
  } finally {
    await pool.end();
  }
}

async function importTemplates() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log("Importing email templates to database...");

    // Read from file
    if (!fs.existsSync(DATA_FILE)) {
      console.error(`Data file not found: ${DATA_FILE}`);
      console.log("Run 'export' command first to generate the data file.");
      process.exit(1);
    }

    const templates: EmailTemplate[] = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    console.log(`Found ${templates.length} templates to import`);

    let inserted = 0;
    let updated = 0;
    let failed = 0;
    const errors: string[] = [];

    for (let i = 0; i < templates.length; i++) {
      const template = templates[i];
      
      try {
        if (!template.emailType || !template.emailType.trim()) {
          throw new Error(`Template "${template.name}" has no emailType`);
        }

        // Check if template exists by email_type
        const existing = await pool.query(
          "SELECT id FROM email_templates WHERE email_type = $1",
          [template.emailType]
        );

        let templateId: number;

        if (existing.rows.length > 0) {
          // Update existing template
          templateId = existing.rows[0].id;
          await pool.query(
            `UPDATE email_templates SET
              name = $1,
              description = $2,
              variables = $3,
              is_active = $4,
              default_language = $5,
              updated_at = NOW()
            WHERE id = $6`,
            [
              template.name,
              template.description,
              JSON.stringify(template.variables),
              template.isActive,
              template.defaultLanguage,
              templateId,
            ]
          );
          updated++;
          console.log(`[${i + 1}/${templates.length}] Updated: ${template.emailType}`);
        } else {
          // Insert new template
          const result = await pool.query(
            `INSERT INTO email_templates (name, description, variables, is_active, default_language, email_type, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
            RETURNING id`,
            [
              template.name,
              template.description,
              JSON.stringify(template.variables),
              template.isActive,
              template.defaultLanguage,
              template.emailType,
            ]
          );
          templateId = result.rows[0].id;
          inserted++;
          console.log(`[${i + 1}/${templates.length}] Inserted: ${template.emailType}`);
        }

        // Delete existing translations for this template
        await pool.query(
          "DELETE FROM email_template_translations WHERE template_id = $1",
          [templateId]
        );

        // Insert translations
        for (const translation of template.translations) {
          await pool.query(
            `INSERT INTO email_template_translations (template_id, language, subject, html_content, created_at, updated_at)
            VALUES ($1, $2, $3, $4, NOW(), NOW())`,
            [templateId, translation.language, translation.subject, translation.htmlContent]
          );
        }
      } catch (error: any) {
        failed++;
        const errMsg = `[${i + 1}/${templates.length}] FAILED: ${template.emailType || template.name} - ${error.message}`;
        console.error(errMsg);
        errors.push(errMsg);
      }
    }

    console.log(`\nImport complete:`);
    console.log(`  - Inserted: ${inserted}`);
    console.log(`  - Updated: ${updated}`);
    console.log(`  - Failed: ${failed}`);
    
    if (errors.length > 0) {
      console.log(`\nErrors:`);
      errors.forEach(e => console.log(`  ${e}`));
    }
    
    // Verify final count
    const countResult = await pool.query("SELECT COUNT(*) as count FROM email_templates");
    console.log(`\nTotal templates in database: ${countResult.rows[0].count}`);
  } finally {
    await pool.end();
  }
}

async function syncTemplates() {
  console.log("Syncing email templates (export + import in same DB)...\n");
  await exportTemplates();
  console.log("");
  await importTemplates();
}

// Main entry point
const command = process.argv[2];

switch (command) {
  case "export":
    exportTemplates().catch(console.error);
    break;
  case "import":
    importTemplates().catch(console.error);
    break;
  case "sync":
    syncTemplates().catch(console.error);
    break;
  default:
    console.log("Email Templates Seed Script");
    console.log("============================");
    console.log("");
    console.log("Usage:");
    console.log("  npx tsx server/seed-email-templates.ts export  - Export templates to JSON file");
    console.log("  npx tsx server/seed-email-templates.ts import  - Import templates from JSON file");
    console.log("  npx tsx server/seed-email-templates.ts sync    - Export and re-import (refresh)");
    console.log("");
    console.log("The data file is stored at: server/email-templates-seed.json");
}
