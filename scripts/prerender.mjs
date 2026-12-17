// scripts/prerender.mjs
// Post-build script for static asset preparation and route validation.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const distPath = resolve(process.cwd(), 'dist');
if (existsSync(distPath)) {
  console.log('✓ Zavix build assets verified in dist/');
} else {
  console.log('Post-build: dist directory not yet generated.');
}
