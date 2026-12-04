const fs = require('fs');
const path = require('path');

const sitemapPath = path.join(__dirname, 'sitemap.xml');
let content = fs.readFileSync(sitemapPath, 'utf8');

// Add practice and pyq entries if not present
const entries = [
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-pyq-papers/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/class-6/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/class-7/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/class-8/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/class-9/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/class-10/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/class-11/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-practice-papers/class-12/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-pyq-papers/class-10/</loc>\n  </url>\n',
  '  <url>\n    <loc>https://www.vyasaacademy.in/cbse-pyq-papers/class-12/</loc>\n  </url>\n'
];

for (const e of entries) {
  const loc = e.match(/<loc>(.*?)<\/loc>/)[1];
  if (!content.includes(loc)) {
    content = content.replace('</urlset>', e + '</urlset>');
  }
}

fs.writeFileSync(sitemapPath, content);
console.log('done');
