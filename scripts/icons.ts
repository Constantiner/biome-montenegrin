/**
 * npm run icons: regenerates the app icons from build/icon.svg with macOS tools only.
 *   build/icon.icns     Mac app and disk image icon (sips renders, iconutil packs)
 *   build/icon.png      1024-pixel PNG
 *   public/favicon.svg  browser tab icon (a copy of the SVG)
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './load-content';

const build = path.join(ROOT, 'build');
const svg = path.join(build, 'icon.svg');
const png = path.join(build, 'icon.png');
const iconset = path.join(build, 'icon.iconset');

if (process.platform !== 'darwin') {
  console.error('icons: potreban je macOS (sips i iconutil).');
  process.exit(1);
}

const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { stdio: 'pipe' });

run('sips', ['-s', 'format', 'png', svg, '--out', png]);

rmSync(iconset, { recursive: true, force: true });
mkdirSync(iconset);
for (const size of [16, 32, 128, 256, 512]) {
  for (const scale of [1, 2]) {
    const px = size * scale;
    const name = scale === 1 ? `icon_${size}x${size}.png` : `icon_${size}x${size}@2x.png`;
    run('sips', ['-z', String(px), String(px), png, '--out', path.join(iconset, name)]);
  }
}
run('iconutil', ['-c', 'icns', iconset, '-o', path.join(build, 'icon.icns')]);
rmSync(iconset, { recursive: true, force: true });

copyFileSync(svg, path.join(ROOT, 'public', 'favicon.svg'));
console.log('icons: build/icon.icns, build/icon.png, public/favicon.svg');
