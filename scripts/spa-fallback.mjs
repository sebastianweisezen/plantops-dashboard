// GitHub Pages serves static files only. For an unknown path such as /plantops-dashboard/components/CMP-001 it answers with
// 404.html, so a copy of index.html there lets the Angular router start and show the right page (deep links and reloads).
// Usage: node scripts/spa-fallback.mjs <build output directory>
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const directory = process.argv[2];
if (!directory) {
  console.error('Usage: node scripts/spa-fallback.mjs <build output directory>');
  process.exit(1);
}

const index = join(directory, 'index.html');
if (!existsSync(index)) {
  console.error(`No index.html in "${directory}". Run the build first.`);
  process.exit(1);
}

copyFileSync(index, join(directory, '404.html'));
console.log(`Created ${join(directory, '404.html')} from index.html`);
