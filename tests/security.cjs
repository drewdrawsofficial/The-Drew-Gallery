const fs = require('node:fs');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const read = file => fs.readFileSync(file, 'utf8');
const excludes = read('_config.yml').split('\n').filter(l=>l.startsWith('  - ')).map(l=>l.slice(4));
for (const name of ['tests','node_modules','admin','content/bio.json','content/featured-work.json','package-lock.json','package.json','setup.sql','studio-categories.sql','gallery-security.sql']) {
  assert(excludes.includes(name), 'Missing Pages exclusion: '+name);
}
const files = execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const descriptions = JSON.parse(read('gallery.js').split('const originalAlt = ')[1].split(';\n\nconst drewGallery')[0]);
for (const file of files) {
  assert(!/(^|\/)\.env($|\.)|\.(?:pem|key|p12)$/i.test(file),file);
  if (excludes.some(x=>file===x || file.startsWith(x+'/')) || ['.gitignore','_config.yml'].includes(file)) continue;
  assert(/^(?:[a-z-]+\.html|assets\/[^.]+\.(?:jpe?g|png|webp)|icon\.jpg|bio-artist\.png|(?:lucide|studio-auth)-LICENSE\.txt|(?:styles|studio)\.css|(?:appearance|contact-content|gallery|lightbox|lucide\.min|studio-auth|studio|theme-toggle)\.js|uploads\.json|content\/contact\.json)$/i.test(file),'Review publication: '+file);
  if (!/\.(?:html|js|json|css)$/.test(file)) continue;
  const s = read(file);
  assert(!/sb_secret_|-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{30,}/.test(s),file);
  if (!file.endsWith('.html')) continue;
  for (const rule of ["default-src 'none'", "script-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'", 'content="no-referrer"']) assert(s.includes(rule),file+': '+rule);
  assert(!/unsafe-inline|unsafe-eval|<script(?![^>]*\bsrc="[\w.-]+\.js[?"])|<[^>]+ on\w+\s*=|(?:href|src)="javascript:/i.test(s),file);
  assert(!/<img\b(?![^>]*\balt=")/i.test(s),file);
  if (s.includes('id="originals"')) {
    for (const [,src,alt] of s.matchAll(/<img src="(assets\/[^"]+)" alt="([^"]+)"/g)) {
      assert.equal(descriptions[decodeURIComponent(src)],alt,'Sync originalAlt: '+src);
      assert(fs.existsSync(decodeURIComponent(src)),src);
    }
  }
  if (file!=='studio.html') assert(s.includes('href="#main"') && s.includes('id="main"'),file);
}
assert(fs.readFileSync('lucide.min.js').equals(fs.readFileSync('node_modules/lucide/dist/umd/lucide.min.js')));
const bundle = require('esbuild').buildSync({stdin:{contents:'export { AuthClient } from "@supabase/auth-js";',resolveDir:process.cwd()},write:false,platform:'browser',bundle:true,minify:true,globalName:'StudioAuth'});
assert(fs.readFileSync('studio-auth.js').equals(Buffer.from(bundle.outputFiles[0].contents)));
console.log('Source exposure, page policies and bundled libraries passed.');
