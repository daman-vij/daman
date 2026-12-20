const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const dist = path.join(__dirname, 'dist');
let html = read('index.html');
for (const file of ['clean.js', 'app.js']) {
  const tag = '<script src="' + file + '"></script>';
  if (!html.includes(tag)) throw new Error('Missing script tag for ' + file);
  html = html.replace(tag, () => '<script>\n' + read(file) + '</script>');
}
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'LinkSaaf.html'), html + '\n<!--\n' + read('LICENSE') + '-->\n');
