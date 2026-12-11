// Renders word pictures (emoji or pixel tiles), menu icons, the Word Book item, the Hush block and pack icons.
// Run from minecraft/: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node tools/gen_images.cjs
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const RP = path.join(ROOT, 'packs/WordCraft_RP');
const BP = path.join(ROOT, 'packs/WordCraft_BP');
const words = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/words.json'), 'utf8'));
const UI = { practice: '🎯', tasks: '🦉', cards: '🃏', story: '📜', parents: '⚙️', speaker: '🔊', little: '🐣', big: '🦁', back: '↩️', ok: '✅', lock: '🔒', star: '⭐', gift: '🎁' };

// 16x16 pixel tiles, original pastel style shared with the WordCraft Island app.
const TILES = `
function rng(seed){let s=seed;return()=>((s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff)}
function speckle(c,base,dots,n,seed){const r=rng(seed);c.fillStyle=base;c.fillRect(0,0,16,16);for(let i=0;i<n;i++){c.fillStyle=dots[Math.floor(r()*dots.length)];c.fillRect(Math.floor(r()*16),Math.floor(r()*16),1+Math.floor(r()*2),1)}}
const T={
 grass(c){speckle(c,'#b9875a',['#a97a50','#c49567','#9b6f48'],40,3);c.fillStyle='#7ccf6a';c.fillRect(0,0,16,5);const r=rng(9);for(let x=0;x<16;x++)if(r()>.45)c.fillRect(x,5,1,1+Math.floor(r()*2))},
 dirt(c){speckle(c,'#b9875a',['#a97a50','#c49567','#9b6f48','#d1a57a'],60,5)},
 stone(c){speckle(c,'#a7adb8',['#979daa','#b7bdc7','#8d939f'],50,7);c.fillStyle='#8d939f';c.fillRect(2,5,5,1);c.fillRect(9,11,5,1)},
 sand(c){speckle(c,'#f3dc9b',['#e8cf8a','#f8e7b5','#e2c67c'],60,11)},
 water(c){speckle(c,'#5fb6e8',['#6fc1ee','#54a8db','#82cff3'],30,13);c.fillStyle='#a5e0fb';c.fillRect(2,4,4,1);c.fillRect(9,10,5,1)},
 log(c){c.fillStyle='#9a6b44';c.fillRect(0,0,16,16);const r=rng(17);for(let x=0;x<16;x+=3){c.fillStyle=r()>.5?'#8a5e3a':'#a8784f';c.fillRect(x,0,1,16)}},
 leaves(c){speckle(c,'#5cb85c',['#4ca64c','#6ecb6e','#3f9a46','#83d883'],90,19)},
 hush(c){speckle(c,'#8f94a3',['#7d8291','#a2a7b5','#b4b8c4'],50,23);c.fillStyle='#e9ebf2';c.fillRect(6,3,4,2);c.fillRect(9,5,2,2);c.fillRect(7,7,2,2);c.fillRect(7,11,2,2);c.strokeStyle='#5d6170';c.strokeRect(.5,.5,15,15)},
 book(c){c.clearRect(0,0,16,16);c.fillStyle='#5e4585';c.fillRect(2,2,11,13);c.fillStyle='#8c6bb1';c.fillRect(3,2,10,12);c.fillStyle='#fff8ec';c.fillRect(12,3,2,11);c.fillStyle='#ffd166';c.fillRect(6,5,5,1);c.fillRect(6,7,4,1);c.fillStyle='#ffffff';c.fillRect(7,10,2,2);c.fillStyle='#1d1d2c';c.fillRect(7,10,1,1)},
};`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent(`<html><body style="margin:0;background:transparent"><script>${TILES}</script></body></html>`);
  const emoji = async (ch, size) =>
    p.evaluate(([ch, size]) => {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `${Math.round(size * 0.82)}px "Noto Color Emoji", sans-serif`; x.fillText(ch, size / 2, size / 2 + size * 0.04);
      return c.toDataURL('image/png').split(',')[1];
    }, [ch, size]);
  const tile = async (name, size) =>
    p.evaluate(([name, size]) => {
      const s = document.createElement('canvas'); s.width = s.height = 16; T[name](s.getContext('2d'));
      const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.drawImage(s, 0, 0, size, size); return c.toDataURL('image/png').split(',')[1];
    }, [name, size]);
  const save = (file, b64) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(b64, 'base64')); };

  for (const w of words) {
    const img = w.emoji.startsWith('tile:') ? await tile(w.emoji.slice(5), 64) : await emoji(w.emoji, 64);
    save(`${RP}/textures/wordcraft/words/${w.en}.png`, img);
  }
  for (const [k, e] of Object.entries(UI)) save(`${RP}/textures/wordcraft/ui/${k}.png`, await emoji(e, 64));
  save(`${RP}/textures/wordcraft/word_book.png`, await tile('book', 16));
  save(`${RP}/textures/wordcraft/hush_block.png`, await tile('hush', 16));
  // pack icon: Tiko on a block
  const icon = await p.evaluate(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#8fd3f4'; x.fillRect(0, 0, 256, 256);
    const r = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a * 2.56, b * 2.56, w * 2.56, h * 2.56); };
    r('#7ccf6a', 22, 62, 56, 10); r('#b9875a', 22, 72, 56, 12); r('#8c6bb1', 30, 24, 40, 42); r('#6f4f96', 25, 32, 7, 24); r('#6f4f96', 68, 32, 7, 24);
    r('#8c6bb1', 33, 17, 8, 10); r('#8c6bb1', 59, 17, 8, 10); r('#e9d8f5', 37, 42, 26, 20); r('#fff', 34, 30, 13, 13); r('#fff', 53, 30, 13, 13);
    r('#1d1d2c', 38, 33, 6, 7); r('#1d1d2c', 56, 33, 6, 7); r('#f4a259', 47, 40, 6, 6); r('#ffd166', 73, 50, 9, 11);
    return c.toDataURL('image/png').split(',')[1];
  });
  save(`${RP}/pack_icon.png`, icon);
  save(`${BP}/pack_icon.png`, icon);
  await b.close();
  console.log('images:', words.length, 'words,', Object.keys(UI).length, 'ui icons');
})();
