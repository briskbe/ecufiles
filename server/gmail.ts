// Gmail Integration - Using Replit Gmail Connector
import { google } from 'googleapis';

let connectionSettings: any = null;

// Clear cached connection settings (call when reconnecting)
export function clearConnectionCache() {
  connectionSettings = null;
  console.log('[Gmail] Connection cache cleared');
}

async function getAccessToken() {
  // Always fetch fresh if no cached settings or if expired
  if (connectionSettings && connectionSettings.settings?.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;
  }
  
  // Clear any stale cache
  connectionSettings = null;
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  console.log('[Gmail] Environment check:', {
    hasHostname: !!hostname,
    hasReplIdentity: !!process.env.REPL_IDENTITY,
    hasWebReplRenewal: !!process.env.WEB_REPL_RENEWAL,
    tokenType: xReplitToken ? xReplitToken.split(' ')[0] : 'none'
  });

  if (!hostname) {
    throw new Error('REPLIT_CONNECTORS_HOSTNAME not available - Gmail connector may not be set up');
  }

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found - neither REPL_IDENTITY nor WEB_REPL_RENEWAL are available');
  }

  const url = 'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-mail';
  
  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Gmail] Connector API error:', response.status, errorText);
      throw new Error(`Gmail connector API returned ${response.status}: ${errorText}`);
    }
    
    const data = await response.json();
    connectionSettings = data.items?.[0];
    
    if (!connectionSettings) {
      console.error('[Gmail] No connection found in response:', JSON.stringify(data));
      throw new Error('Gmail not connected - no connection found. Please connect Gmail in the Connectors panel.');
    }
    
    const accessToken = connectionSettings?.settings?.access_token || connectionSettings?.settings?.oauth?.credentials?.access_token;

    if (!accessToken) {
      console.error('[Gmail] Connection found but no access token:', JSON.stringify(connectionSettings));
      throw new Error('Gmail connected but no access token available - try reconnecting Gmail');
    }
    
    return accessToken;
  } catch (error: any) {
    console.error('[Gmail] Failed to get access token:', error.message);
    throw error;
  }
}

async function getUncachableGmailClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

async function getSenderEmail(): Promise<string> {
  try {
    const gmail = await getUncachableGmailClient();
    const profile = await gmail.users.getProfile({ userId: 'me' });
    return profile.data.emailAddress || 'noreply@example.com';
  } catch (error) {
    console.error('[Gmail] Failed to get sender email:', error);
    return 'noreply@example.com';
  }
}

async function ensureSenderDisplayName(): Promise<void> {
  try {
    const gmail = await getUncachableGmailClient();
    const senderEmail = await getSenderEmail();
    
    // First, check what the current sendAs settings are
    try {
      const sendAsResponse = await gmail.users.settings.sendAs.get({
        userId: 'me',
        sendAsEmail: senderEmail
      });
      console.log('[Gmail] Current sendAs settings:', JSON.stringify(sendAsResponse.data, null, 2));
    } catch (e: any) {
      console.log('[Gmail] Could not get sendAs settings:', e.message);
    }
    
    // Try to update the sendAs display name
    await gmail.users.settings.sendAs.update({
      userId: 'me',
      sendAsEmail: senderEmail,
      requestBody: {
        displayName: 'HP Chiptuningfiles',
        sendAsEmail: senderEmail
      }
    });
    console.log('[Gmail] Updated sendAs display name to HP Chiptuningfiles');
  } catch (error: any) {
    console.error('[Gmail] Could not update sendAs display name:', error.message);
    // This might fail if we don't have the required scope - that's okay, we'll try the From header
  }
}

// Initialize the sender display name on startup
let displayNameInitialized = false;

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  htmlContent: string;
  toName?: string;
  attachments?: EmailAttachment[];
}

export async function sendEmail(options: SendEmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  console.log(`[Gmail] sendEmail called for: ${options.to}`);
  console.log(`[Gmail] Subject: ${options.subject}`);
  console.log(`[Gmail] Has attachments: ${options.attachments ? options.attachments.length : 0}`);
  
  try {
    // Try to set the display name if not already done
    if (!displayNameInitialized) {
      await ensureSenderDisplayName();
      displayNameInitialized = true;
    }
    
    const gmail = await getUncachableGmailClient();
    const senderEmail = await getSenderEmail();
    
    const utf8Subject = `=?utf-8?B?${Buffer.from(options.subject).toString('base64')}?=`;
    const fromHeader = `"HP Chiptuningfiles" <${senderEmail}>`;
    console.log(`[Gmail] Using From header: ${fromHeader}`);
    const toHeader = options.toName 
      ? `"${options.toName}" <${options.to}>`
      : options.to;
    
    let message: string;
    
    if (options.attachments && options.attachments.length > 0) {
      console.log(`[Gmail] Building multipart email with ${options.attachments.length} attachments`);
      const boundary = `----=_Part_${Date.now()}_${Math.random().toString(36).substring(2)}`;
      
      const headers = [
        `From: ${fromHeader}`,
        `To: ${toHeader}`,
        'MIME-Version: 1.0',
        `Subject: ${utf8Subject}`,
        `Content-Type: multipart/mixed; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/html; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(options.htmlContent).toString('base64')
      ];
      
      for (const attachment of options.attachments) {
        console.log(`[Gmail] Adding attachment: ${attachment.filename}, size: ${attachment.content.length} bytes`);
        headers.push(`--${boundary}`);
        headers.push(`Content-Type: ${attachment.contentType}; name="${attachment.filename}"`);
        headers.push('Content-Transfer-Encoding: base64');
        headers.push(`Content-Disposition: attachment; filename="${attachment.filename}"`);
        headers.push('');
        headers.push(attachment.content.toString('base64'));
      }
      
      headers.push(`--${boundary}--`);
      message = headers.join('\r\n');
      console.log(`[Gmail] Multipart message built, total size: ${message.length} chars`);
    } else {
      const messageParts = [
        `From: ${fromHeader}`,
        `To: ${toHeader}`,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=utf-8',
        `Subject: ${utf8Subject}`,
        '',
        options.htmlContent
      ];
      message = messageParts.join('\r\n');
    }
    
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    
    const res = await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: encodedMessage
      }
    });
    
    return { 
      success: true, 
      messageId: res.data.id || undefined 
    };
  } catch (error: any) {
    console.error('Failed to send email:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to send email' 
    };
  }
}

export function replaceVariables(template: string, variables: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
  }
  return result;
}

// Get the base URL for the platform
function getBaseUrl(): string {
  if (process.env.REPLIT_DEPLOYMENT_URL) {
    return `https://${process.env.REPLIT_DEPLOYMENT_URL}`;
  }
  if (process.env.REPLIT_DEV_DOMAIN) {
    return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  }
  return 'https://hp-chiptuningfiles.com';
}

// Wrap email content with branded dark-themed template
export function wrapEmailContent(content: string, buttonText?: string, buttonUrl?: string): string {
  const baseUrl = getBaseUrl();
  const logoUrl = `${baseUrl}/logo-email.png`;
  const platformUrl = buttonUrl || baseUrl;
  const ctaText = buttonText || 'Go to Platform';
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HP Chiptuningfiles</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0a0a0a; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #0a0a0a;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #141414; border-radius: 12px; overflow: hidden; border: 1px solid #262626;">
          <!-- Header with Logo -->
          <tr>
            <td align="center" style="padding: 32px 40px; background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%); border-bottom: 1px solid #262626;">
              <img src="${logoUrl}" alt="HP Chiptuningfiles" style="max-width: 200px; height: auto;" />
            </td>
          </tr>
          
          <!-- Content Area -->
          <tr>
            <td style="padding: 40px; color: #e5e5e5; font-size: 16px; line-height: 1.6;">
              ${content}
            </td>
          </tr>
          
          <!-- CTA Button -->
          <tr>
            <td align="center" style="padding: 0 40px 40px 40px;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-radius: 8px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
                    <a href="${platformUrl}" target="_blank" style="display: inline-block; padding: 14px 32px; color: #000000; text-decoration: none; font-weight: 600; font-size: 16px;">${ctaText}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #0d0d0d; border-top: 1px solid #262626;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="color: #737373; font-size: 13px; line-height: 1.5;">
                    <p style="margin: 0 0 8px 0;">HP Chiptuningfiles - Professional ECU Tuning Services</p>
                    <p style="margin: 0;">
                      <a href="${baseUrl}" style="color: #f59e0b; text-decoration: none;">Visit our platform</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        
        <!-- Sub-footer -->
        <table role="presentation" width="600" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="padding: 24px 20px; color: #525252; font-size: 12px;">
              <p style="margin: 0;">This is an automated message from HP Chiptuningfiles.</p>
              <p style="margin: 8px 0 0 0;">Please do not reply directly to this email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
