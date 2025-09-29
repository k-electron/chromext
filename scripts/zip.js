const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const DEST_DIR = path.join(__dirname, '../release');
const DEST_ZIP_DIR = path.join(DEST_DIR, 'viewport-resolver.zip');

if (!fs.existsSync(DEST_DIR)) {
  fs.mkdirSync(DEST_DIR);
}

const archive = archiver('zip', { zlib: { level: 9 } });

archive.on('error', (err) => {
  throw err;
});

const output = fs.createWriteStream(DEST_ZIP_DIR);
archive.pipe(output);

archive.directory(path.join(__dirname, '../dist'), false);
archive.finalize();
