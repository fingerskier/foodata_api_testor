const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const build = path.join(__dirname, '../build');
const template = fs.readFileSync(path.join(__dirname, 'worker.template.js'), 'utf8');
function listFiles(dir) {
  return fs.readdirSync(path.join(build, dir), { withFileTypes: true }).flatMap(entry => {
    const name = `${dir}/${entry.name}`;
    return entry.isDirectory() ? listFiles(name) : [name];
  });
}
const files = ['index.html', 'manifest.json', 'logo192.png', 'logo512.png', 'favicon.ico',
  ...listFiles('static').filter(file => !file.endsWith('.map') && !file.endsWith('.LICENSE.txt'))].sort();
const hash = createHash('sha256').update(template).update(JSON.stringify(files));
for (const file of files) hash.update(fs.readFileSync(path.join(build, file)));
fs.writeFileSync(path.join(build, 'service-worker.js'), template
  .replace('__BUILD_HASH__', hash.digest('hex'))
  .replace('__SHELL_FILES__', JSON.stringify(files)));
