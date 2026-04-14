import type { Newsletter, SectionId } from '../types/blocks';

// Axmed email template constants
const LOGO_URL = 'https://ik.imagekit.io/uxderrick/Axmed%20Email/logo_png.png';
const LINKEDIN_ICON = 'https://ik.imagekit.io/uxderrick/Axmed%20Email/Layer_1(1).png';
const X_ICON = 'https://ik.imagekit.io/uxderrick/Axmed%20Email/Vector.png';
const INSTAGRAM_ICON = 'https://ik.imagekit.io/uxderrick/Axmed%20Email/Vector-1.png';

const LINKEDIN_URL = 'https://linkedin.com/company/axmed';
const X_URL = 'https://twitter.com/axmed';
const INSTAGRAM_URL = 'https://instagram.com/axmed';

// Inline style constants matching the Axmed email template
const STYLES = {
  body: 'margin: 0 0 20px 0; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;',
  heading: 'margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 24px; font-weight: 700; line-height: 1.3; color: #1a1a2e;',
  link: 'color: #4A25AA; text-decoration: underline;',
  ctaWrapper: 'border-radius: 8px; background-color: #4A25AA;',
  cta: 'display: inline-block; padding: 14px 32px; font-family: Arial, Helvetica, sans-serif; font-size: 15px; font-weight: 700; color: #ffffff; text-decoration: none; text-align: center; border-radius: 8px;',
};

/**
 * Match CTA node divs regardless of attribute order.
 * TipTap may output attributes in any order, e.g.:
 *   <div data-text="..." data-url="..." data-cta-button="" class="..."></div>
 */
const CTA_NODE_RE = /<div[^>]*data-cta-button[^>]*\/?>(?:[\s\S]*?<\/div>)?/g;

function extractCtaAttr(tag: string, attr: string): string {
  const match = tag.match(new RegExp(`${attr}="([^"]*)"`));
  return match ? match[1] : '';
}

function convertCtaNodesToEmail(html: string): string {
  return html.replace(CTA_NODE_RE, (match) => {
    const text = extractCtaAttr(match, 'data-text');
    const url = extractCtaAttr(match, 'data-url');
    if (!text || !url) return '';
    return `</td></tr>
          <tr><td style="padding: 0 40px 28px 40px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" class="cta-button">
                <tr>
                  <td align="center" style="${STYLES.ctaWrapper}">
                    <a href="${url}" target="_blank" style="${STYLES.cta}">${text}</a>
                  </td>
                </tr>
              </table>
          </td></tr>
          <tr><td class="body-content" style="padding: 0 40px 8px 40px;">`;
  });
}

function convertCtaNodesToPreview(html: string): string {
  return html.replace(CTA_NODE_RE, (match) => {
    const text = extractCtaAttr(match, 'data-text');
    const url = extractCtaAttr(match, 'data-url');
    if (!text || !url) return '';
    return `<div style="padding: 12px 0 20px 0;"><a href="${url}" target="_blank" style="${STYLES.cta} background-color: #4A25AA;">${text}</a></div>`;
  });
}

/**
 * Convert TipTap HTML output to email-safe inline-styled HTML.
 * TipTap outputs standard HTML tags — we wrap each in the Axmed paragraph style.
 */
function convertBodyToEmailHtml(bodyHtml: string): string {
  if (!bodyHtml || bodyHtml === '<p></p>') return '';

  let html = bodyHtml;

  // Convert CTA nodes first (before general transforms)
  html = convertCtaNodesToEmail(html);

  // Style paragraphs
  html = html.replace(/<p>/g, `<p style="${STYLES.body}">`);
  html = html.replace(/<p style="text-align:\s*(center|right|left)">/g, (_match, align) => {
    return `<p style="${STYLES.body} text-align: ${align};">`;
  });

  // Style links (but not CTA links which already have styles)
  html = html.replace(/<a(?![^>]*style=) /g, `<a style="${STYLES.link}" `);

  // Style lists
  html = html.replace(/<ul>/g, `<ul style="margin: 0 0 20px 0; padding-left: 24px; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">`);
  html = html.replace(/<ol>/g, `<ol style="margin: 0 0 20px 0; padding-left: 24px; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">`);
  html = html.replace(/<li>/g, `<li style="margin-bottom: 4px;">`);

  // Style bold/strong
  html = html.replace(/<strong>/g, `<strong style="font-weight: 700;">`);

  return html;
}

function convertBodyToPreviewHtml(bodyHtml: string): string {
  if (!bodyHtml || bodyHtml === '<p></p>') return '';

  let html = bodyHtml;

  // Convert CTA nodes to preview buttons
  html = convertCtaNodesToPreview(html);

  // Style paragraphs
  html = html.replace(/<p>/g, `<p style="${STYLES.body}">`);
  html = html.replace(/<p style="text-align:\s*(center|right|left)">/g, (_match, align) => {
    return `<p style="${STYLES.body} text-align: ${align};">`;
  });

  // Style links (but not CTA links)
  html = html.replace(/<a(?![^>]*style=) /g, `<a style="${STYLES.link}" `);

  // Style lists
  html = html.replace(/<ul>/g, `<ul style="margin: 0 0 20px 0; padding-left: 24px; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">`);
  html = html.replace(/<ol>/g, `<ol style="margin: 0 0 20px 0; padding-left: 24px; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">`);
  html = html.replace(/<li>/g, `<li style="margin-bottom: 4px;">`);

  html = html.replace(/<strong>/g, `<strong style="font-weight: 700;">`);

  return html;
}

function generatePreheader(preheader: string): string {
  if (!preheader) return '';
  return `
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">
    ${preheader}
    &zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;
  </div>`;
}

function generateHeadline(headline: string): string {
  if (!headline) return '';
  return `
          <tr>
            <td class="body-content" style="padding: 0 40px 16px 40px;">
              <h1 style="${STYLES.heading}">
                ${headline}
              </h1>
            </td>
          </tr>`;
}

function generateBody(bodyHtml: string): string {
  const emailBody = convertBodyToEmailHtml(bodyHtml);
  if (!emailBody) return '';
  return `
          <tr>
            <td class="body-content" style="padding: 0 40px 8px 40px;">
              <p style="${STYLES.body}">
                Hi {{ contact.firstname | default:"there" }},
              </p>
              ${emailBody}
            </td>
          </tr>`;
}

function generateSignOff(name: string, title: string): string {
  if (!name && !title) return '';
  return `
          <tr>
            <td class="body-content" style="padding: 0 40px 36px 40px;">
              <p style="margin: 0 0 4px 0; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">
                Best regards,
              </p>
              <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">
                ${name}${title ? `<br/>${title}` : ''}
              </p>
            </td>
          </tr>`;
}

export function generateEmailHtml(newsletter: Newsletter): string {
  const preheader = generatePreheader(newsletter.preheader);
  const headline = generateHeadline(newsletter.headline);

  const sectionGenerators: Record<SectionId, string> = {
    body: generateBody(newsletter.body),
    signoff: generateSignOff(newsletter.signOffName, newsletter.signOffTitle),
  };
  const orderedSections = newsletter.sectionOrder.map((id) => sectionGenerators[id]).join('\n');

  return `<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Axmed Email Template</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style type="text/css">
    /* Reset */
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }

    /* Responsive */
    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; max-width: 100% !important; }
      .body-content { padding: 24px 20px !important; }
      .footer-content { padding: 24px 20px !important; }
      .footer-row { text-align: center !important; }
      .footer-logo { display: block !important; margin: 0 auto 16px auto !important; text-align: center !important; }
      .footer-social { display: block !important; text-align: center !important; margin-top: 8px !important; }
      .cta-button a { display: block !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f7; font-family: Arial, Helvetica, sans-serif;">
${preheader}
  <!-- Email Wrapper -->
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f4f4f7;">
    <tr>
      <td align="center" style="padding: 24px 12px;">

        <!-- Email Container (600px max) -->
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" class="email-container" style="max-width: 600px; background-color: #ffffff;">

          <!-- HEADER — Axmed Logo -->
          <tr>
            <td class="body-content" style="padding: 36px 40px 24px 40px;">
              <img
                src="${LOGO_URL}"
                alt="Axmed"
                width="120"
                style="display: block; height: auto;"
              />
            </td>
          </tr>
${headline}
${orderedSections}
          <!-- DIVIDER -->
          <tr>
            <td style="padding: 0 40px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="border-top: 1px solid #e0e0e0; font-size: 1px; line-height: 1px;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td class="footer-content" style="padding: 28px 40px 16px 40px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td class="footer-logo" align="left" valign="middle" style="width: 50%;">
                    <img
                      src="${LOGO_URL}"
                      alt="Axmed"
                      width="100"
                      style="display: block; height: auto;"
                    />
                  </td>
                  <td class="footer-social" align="right" valign="middle" style="width: 50%;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="right">
                      <tr>
                        <td style="padding: 0 6px; width: 32px; text-align: center;" valign="middle">
                          <a href="${LINKEDIN_URL}" target="_blank" style="text-decoration: none;">
                            <img src="${LINKEDIN_ICON}" alt="LinkedIn" height="24" style="display: block; height: 24px; width: auto;" />
                          </a>
                        </td>
                        <td style="padding: 0 6px; width: 32px; text-align: center;" valign="middle">
                          <a href="${X_URL}" target="_blank" style="text-decoration: none;">
                            <img src="${X_ICON}" alt="X" height="24" style="display: block; height: 24px; width: auto;" />
                          </a>
                        </td>
                        <td style="padding: 0 6px; width: 32px; text-align: center;" valign="middle">
                          <a href="${INSTAGRAM_URL}" target="_blank" style="text-decoration: none;">
                            <img src="${INSTAGRAM_ICON}" alt="Instagram" height="24" style="display: block; height: 24px; width: auto;" />
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin: 20px 0 0 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.5; color: #999999;">
                Copyright &copy; {{ site_settings.company_name }} 2026. All rights reserved.
              </p>
              <p style="margin: 4px 0 0 0; font-family: Arial, Helvetica, sans-serif; font-size: 11px; line-height: 1.5; color: #999999;">
                {{ site_settings.company_street_address_1 }}, {{ site_settings.company_city }}, {{ site_settings.company_state }}
              </p>
              <p style="margin: 8px 0 0 0; font-family: Arial, Helvetica, sans-serif; font-size: 11px; line-height: 1.5; color: #999999;">
                <a href="{{ unsubscribe_link }}" style="color: #999999; text-decoration: underline;">Unsubscribe</a>
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>`;
}

function generatePreviewBody(bodyHtml: string): string {
  const emailBody = convertBodyToPreviewHtml(bodyHtml);
  if (!emailBody) return '';
  return `
      <div style="padding: 0 40px 8px 40px;">
        <p style="${STYLES.body}">Hi {{ contact.firstname | default:"there" }},</p>
        ${emailBody}
      </div>`;
}

function generatePreviewSignOff(name: string, title: string): string {
  if (!name) return '';
  return `
      <div style="padding: 0 40px 36px 40px;">
        <p style="margin: 0 0 4px 0; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">Best regards,</p>
        <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #1a1a2e;">${name}${title ? `<br/>${title}` : ''}</p>
      </div>`;
}

export function generatePreviewHtml(newsletter: Newsletter): string {
  const previewSections: Record<SectionId, string> = {
    body: generatePreviewBody(newsletter.body),
    signoff: generatePreviewSignOff(newsletter.signOffName, newsletter.signOffTitle),
  };
  const orderedPreview = newsletter.sectionOrder.map((id) => previewSections[id]).join('\n');

  return `
    <div style="max-width: 600px; margin: 0 auto; font-family: Arial, Helvetica, sans-serif; background: #ffffff;">
      <!-- Header -->
      <div style="padding: 36px 40px 24px 40px;">
        <img src="${LOGO_URL}" alt="Axmed" width="120" style="display: block; height: auto;" />
      </div>

      ${newsletter.headline ? `
      <!-- Headline -->
      <div style="padding: 0 40px 16px 40px;">
        <h1 style="${STYLES.heading}">${newsletter.headline}</h1>
      </div>` : ''}

${orderedPreview}

      <!-- Divider -->
      <div style="padding: 0 40px;">
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 0;" />
      </div>

      <!-- Footer -->
      <div style="padding: 28px 40px 16px 40px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <img src="${LOGO_URL}" alt="Axmed" width="100" style="display: block; height: auto;" />
          <div style="display: flex; gap: 12px;">
            <a href="${LINKEDIN_URL}" target="_blank"><img src="${LINKEDIN_ICON}" alt="LinkedIn" height="24" style="height: 24px; width: auto;" /></a>
            <a href="${X_URL}" target="_blank"><img src="${X_ICON}" alt="X" height="24" style="height: 24px; width: auto;" /></a>
            <a href="${INSTAGRAM_URL}" target="_blank"><img src="${INSTAGRAM_ICON}" alt="Instagram" height="24" style="height: 24px; width: auto;" /></a>
          </div>
        </div>
        <p style="margin: 20px 0 0 0; font-size: 12px; color: #999;">Copyright &copy; Axmed 2026. All rights reserved.</p>
        <p style="margin: 4px 0 0 0; font-size: 11px; color: #999;">Company address</p>
        <p style="margin: 8px 0 0 0; font-size: 11px; color: #999;"><a href="#" style="color: #999; text-decoration: underline;">Unsubscribe</a></p>
      </div>
    </div>
  `;
}
