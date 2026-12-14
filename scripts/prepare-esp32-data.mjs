import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve('dist');
const DATA_DIR = path.resolve('data');

if (!fs.existsSync(DIST_DIR)) {
  console.error('Error: dist/ does not exist. Run "npm run build" first.');
  process.exit(1);
}

fs.rmSync(DATA_DIR, { recursive: true, force: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

const report = [];

function walkAndCopy(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      walkAndCopy(srcPath, destPath);
    } else if (entry.isFile()) {
      const content = fs.readFileSync(srcPath);
      const gzContent = zlib.gzipSync(content, { level: 9 });

      fs.writeFileSync(destPath, content);
      fs.writeFileSync(`${destPath}.gz`, gzContent);

      report.push({
        file: path.relative(DATA_DIR, destPath).replace(/\\/g, '/'),
        rawBytes: content.length,
        gzBytes: gzContent.length,
      });
    }
  }
}

walkAndCopy(DIST_DIR, DATA_DIR);

let totalRaw = 0;
let totalGz = 0;

console.log('\nESP32 LittleFS Package (data/)');
console.log('-------------------------------------------------------------');
for (const item of report) {
  totalRaw += item.rawBytes;
  totalGz += item.gzBytes;
  console.log(
    `${item.file.padEnd(24)} raw: ${(item.rawBytes / 1024).toFixed(2).padStart(7)} kB | gzip: ${(item.gzBytes / 1024).toFixed(2).padStart(7)} kB`
  );
}
console.log('-------------------------------------------------------------');
console.log(
  `TOTAL                    raw: ${(totalRaw / 1024).toFixed(2).padStart(7)} kB | gzip: ${(totalGz / 1024).toFixed(2).padStart(7)} kB`
);
console.log(`\nReady for LittleFS upload in: ${DATA_DIR}\n`);
