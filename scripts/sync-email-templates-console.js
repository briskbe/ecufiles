/**
 * Email Template Sync Script
 * 
 * This script syncs email templates from one environment to another.
 * Run this in your browser's F12 console while logged in as admin.
 * 
 * INSTRUCTIONS:
 * 1. Open the SOURCE environment (e.g., development) in your browser
 * 2. Log in as admin
 * 3. Open F12 Developer Tools > Console
 * 4. Copy and paste STEP 1 below, press Enter
 * 5. Copy the output JSON
 * 6. Open the TARGET environment (e.g., production) in a new tab
 * 7. Log in as admin
 * 8. Open F12 Developer Tools > Console
 * 9. Replace 'PASTE_TEMPLATES_HERE' in STEP 2 with the copied JSON
 * 10. Run STEP 2
 */

// ============================================
// STEP 1: RUN THIS ON SOURCE (e.g., development)
// Copy the output to use in STEP 2
// ============================================
(async function exportTemplates() {
  try {
    console.log('🔄 Fetching email templates from this environment...');
    
    const response = await fetch('/api/admin/email-templates', {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch templates: ${response.status} ${response.statusText}`);
    }
    
    const templates = await response.json();
    console.log(`✅ Found ${templates.length} email templates`);
    
    // Format for easy copying
    const exportData = JSON.stringify(templates, null, 2);
    
    console.log('\n📋 COPY THE JSON BELOW:');
    console.log('='.repeat(50));
    console.log(exportData);
    console.log('='.repeat(50));
    console.log('\n✅ Copy the JSON above and use it in STEP 2 on the target environment');
    
    return templates;
  } catch (error) {
    console.error('❌ Export failed:', error);
  }
})();


// ============================================
// STEP 2: RUN THIS ON TARGET (e.g., production)
// Replace PASTE_TEMPLATES_HERE with the JSON from STEP 1
// ============================================
(async function importTemplates() {
  // PASTE YOUR TEMPLATES JSON HERE (replace the empty array)
  const templates = PASTE_TEMPLATES_HERE;
  
  if (!templates || !Array.isArray(templates) || templates.length === 0) {
    console.error('❌ No templates provided. Paste the JSON from STEP 1 above.');
    return;
  }
  
  console.log(`🔄 Starting import of ${templates.length} email templates...`);
  
  // First, get existing templates to determine create vs update
  const existingResponse = await fetch('/api/admin/email-templates', {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' }
  });
  
  if (!existingResponse.ok) {
    console.error('❌ Failed to fetch existing templates. Are you logged in as admin?');
    return;
  }
  
  const existingTemplates = await existingResponse.json();
  const existingByType = {};
  existingTemplates.forEach(t => {
    if (t.emailType) existingByType[t.emailType] = t;
  });
  
  let created = 0, updated = 0, errors = 0;
  
  for (const template of templates) {
    try {
      const { id, createdAt, updatedAt, ...templateData } = template;
      
      // Prepare translations array
      const translations = template.translations || [];
      const cleanTranslations = translations.map(t => ({
        language: t.language,
        subject: t.subject,
        htmlContent: t.htmlContent,
        textContent: t.textContent || ''
      }));
      
      const payload = {
        name: templateData.name,
        description: templateData.description || '',
        emailType: templateData.emailType,
        variables: templateData.variables || [],
        isActive: templateData.isActive !== false,
        translations: cleanTranslations
      };
      
      const existing = existingByType[templateData.emailType];
      
      if (existing) {
        // Update existing template
        const updateResponse = await fetch(`/api/admin/email-templates/${existing.id}`, {
          method: 'PUT',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        if (updateResponse.ok) {
          console.log(`✅ Updated: ${templateData.name} (${templateData.emailType})`);
          updated++;
        } else {
          const error = await updateResponse.text();
          console.error(`❌ Failed to update ${templateData.name}:`, error);
          errors++;
        }
      } else {
        // Create new template
        const createResponse = await fetch('/api/admin/email-templates', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        if (createResponse.ok) {
          console.log(`✅ Created: ${templateData.name} (${templateData.emailType})`);
          created++;
        } else {
          const error = await createResponse.text();
          console.error(`❌ Failed to create ${templateData.name}:`, error);
          errors++;
        }
      }
      
      // Small delay to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error(`❌ Error processing ${template.name}:`, error);
      errors++;
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 IMPORT SUMMARY:');
  console.log(`   Created: ${created}`);
  console.log(`   Updated: ${updated}`);
  console.log(`   Errors: ${errors}`);
  console.log('='.repeat(50));
})();


// ============================================
// ALTERNATIVE: ONE-LINER FOR QUICK EXPORT
// Just copies templates to clipboard
// ============================================
// fetch('/api/admin/email-templates',{credentials:'include'}).then(r=>r.json()).then(t=>{navigator.clipboard.writeText(JSON.stringify(t));console.log('Copied '+t.length+' templates to clipboard!')});
