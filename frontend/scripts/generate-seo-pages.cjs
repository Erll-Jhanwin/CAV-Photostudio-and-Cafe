const fs = require('fs');
const path = require('path');

const buildDirectory = path.resolve(__dirname, '..', 'build');
const templatePath = path.join(buildDirectory, 'index.html');
const pages = require('../src/seoPages.json');
const template = fs.readFileSync(templatePath, 'utf8');

const escapeHtml = value => String(value)
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const replaceTag = (html, expression, replacement) => {
  if (!expression.test(html)) throw new Error(`SEO template is missing ${expression}`);
  return html.replace(expression, replacement);
};

for (const [route, metadata] of Object.entries(pages)) {
  if (route === '/') continue;
  const canonicalUrl = `https://cavphotostudiocafe.com${route}`;
  const title = escapeHtml(metadata.title);
  const description = escapeHtml(metadata.description);
  let html = replaceTag(template, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  html = replaceTag(html, /<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`);
  html = replaceTag(html, /<meta name="robots" content="[^"]*"\s*\/>/, '<meta name="robots" content="index,follow,max-image-preview:large" />');
  html = replaceTag(html, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonicalUrl}" />`);
  html = replaceTag(html, /<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${title}" />`);
  html = replaceTag(html, /<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${description}" />`);
  html = replaceTag(html, /<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonicalUrl}" />`);
  html = replaceTag(html, /<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${title}" />`);
  html = replaceTag(html, /<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${description}" />`);
  html = html.replace(/\s*<link rel="preload" as="image" href="[^"]*" fetchpriority="high"\s*\/>/, '');

  const routeDirectory = path.resolve(buildDirectory, `.${route}`);
  if (!routeDirectory.startsWith(`${buildDirectory}${path.sep}`)) {
    throw new Error(`Invalid SEO route: ${route}`);
  }
  fs.mkdirSync(routeDirectory, { recursive: true });
  fs.writeFileSync(path.join(routeDirectory, 'index.html'), html);
}

console.log(`Generated static SEO pages for ${Object.keys(pages).length - 1} public routes.`);
