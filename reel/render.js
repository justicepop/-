// node render.js stills 0.5,1.2 outDir   |   node render.js cover out.png   |   node render.js video out.mp4
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const root = __dirname, types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.otf': 'font/otf' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const open = async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error('PAGE', e.message)); p.on('console', m => m.type() === 'error' && console.error(m.text())); await p.goto(`http://127.0.0.1:${srv.address().port}/src/index.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 }); return [b, p]; };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const [, , mode, a, b] = process.argv;
  if (mode === 'stills') { const [br, p] = await open(); fs.mkdirSync(b, { recursive: true }); for (const t of a.split(',')) { const s = Date.now(); fs.writeFileSync(`${b}/${(+t).toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(await p.evaluate(x => frame(x), +t), 'base64')); console.log(t, Date.now() - s, 'ms'); } await br.close(); }
  else if (mode === 'cover') { const [br, p] = await open(); fs.writeFileSync(a, Buffer.from(await p.evaluate(() => cover()), 'base64')); await br.close(); }
  else {
    const TL = JSON.parse(fs.readFileSync(root + '/src/timeline.json')), fps = TL.fps, n = Math.round(Math.max(...Object.values(TL.scenes).map(s => s[1])) * fps), dir = root + '/frames'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); let next = 0; const s = Date.now();
    await Promise.all([...Array(4)].map(async () => { const [br, p] = await open(); while (next < n) { const i = next++; fs.writeFileSync(`${dir}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(await p.evaluate(x => frame(x), i / fps), 'base64')); if (i % 100 === 0) console.log(i, '/', n, ((Date.now() - s) / 1000).toFixed(0) + 's'); } await br.close(); }));
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', dir + '/%05d.jpg', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', a], { stdio: 'inherit' }); await new Promise(r => ff.on('close', r)); console.log('done', n, 'frames');
  }
  srv.close();
})().catch(e => { console.error(e); process.exit(1); });
