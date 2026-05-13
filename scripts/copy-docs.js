const fs = require('fs');
const path = require('path');

const workspaceRoot = path.resolve(__dirname, '..');
const srcDir = path.join(workspaceRoot, 'docs');
const destDir = path.join(workspaceRoot, 'public', 'docs');

if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

const mappings = [
  { src: 'cpt.pdf.pdf', dest: 'compte_rendu.pdf' },
  { src: 'or.pdf', dest: 'ordonnance.pdf' },
];

mappings.forEach(({ src, dest }) => {
  const srcPath = path.join(srcDir, src);
  const destPath = path.join(destDir, dest);
  if (fs.existsSync(srcPath)) {
    try {
      fs.copyFileSync(srcPath, destPath);
      console.log(`Copied ${src} -> public/docs/${dest}`);
    } catch (err) {
      console.error(`Failed to copy ${src}:`, err.message);
    }
  } else {
    console.warn(`Source file not found: ${srcPath}`);
  }
});
