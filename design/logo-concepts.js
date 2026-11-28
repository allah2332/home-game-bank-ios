const { chromium } = require('playwright');
const fs = require('fs');
const SPADE = 'M50 8C50 8 14 36 14 57c0 13 11 21 23 20 5-.5 8.5-3 10-6-1 9-5 16-11 21h28c-6-5-10-12-11-21 1.5 3 5 5.5 10 6 12 1 23-7 23-20C86 36 50 8 50 8z';
const chip = (ring, inner, notch, spade) => `
  <circle cx="50" cy="50" r="40" fill="${ring}"/>
  ${[...Array(8)].map((_, i) => `<rect x="45.5" y="10.5" width="9" height="11" rx="2.2" fill="${notch}" transform="rotate(${i * 45} 50 50)"/>`).join('')}
  <circle cx="50" cy="50" r="27.5" fill="${inner}"/>
  <circle cx="50" cy="50" r="24.5" fill="none" stroke="${ring}" stroke-width="1.1" stroke-dasharray="3.2 2.6" opacity=".55"/>
  <g transform="translate(50 51) scale(.36) translate(-50 -50)"><path d="${SPADE}" fill="${spade}"/></g>`;
const icons = {
  // 1: green chip, green spade, dark background
  chip: `<defs><radialGradient id="bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#1E2128"/><stop offset="1" stop-color="#0C0D10"/></radialGradient>
         <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#57D98A" stop-opacity=".22"/><stop offset="1" stop-color="#57D98A" stop-opacity="0"/></radialGradient></defs>
         <rect width="100" height="100" fill="url(#bg)"/><circle cx="50" cy="50" r="48" fill="url(#glow)"/>
         <g transform="translate(50 50) scale(.98) translate(-50 -50)">${chip('#57D98A', '#121418', '#0C0D10', '#57D98A')}</g>`,
  // 2: spade whose stem becomes a rising profit line
  trend: `<defs><linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6BE39B"/><stop offset="1" stop-color="#2FAE66"/></linearGradient>
         <mask id="cut"><rect width="100" height="100" fill="#fff"/>
           <path d="M22 70 L39 55 L50 64 L71 41" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
           <path d="M60 40 L72 40 L72 52" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
         <rect width="100" height="100" fill="url(#bg2)"/>
         <g mask="url(#cut)"><g transform="translate(50 52) scale(.82) translate(-50 -50)"><path d="${SPADE}" fill="#0C0D10"/></g></g>`,
  // 3: chip stacks growing like a bar chart, small spade on top
  stacks: `<defs><linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1E24"/><stop offset="1" stop-color="#0C0D10"/></linearGradient></defs>
         <rect width="100" height="100" fill="url(#bg3)"/>
         ${[[24, 3], [50, 5], [76, 7]].map(([x, n], k) => [...Array(n)].map((_, i) => {
            const y = 80 - i * 7.2; const c = ['#2A9A55', '#3FBF74', '#57D98A'][k];
            return `<ellipse cx="${x}" cy="${y + 2.6}" rx="11" ry="4" fill="#0C0D10" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="11" ry="4" fill="${c}"/>
                    <path d="M${x - 11} ${y} v3 a11 4 0 0 0 22 0 v-3 a11 4 0 0 1 -22 0z" fill="${c}" opacity=".7"/>
                    <path d="M${x - 11} ${y} v3 a11 4 0 0 0 22 0 v-3 a11 4 0 0 1 -22 0z" fill="#0C0D10" opacity=".25"/>
                    ${[-6, 0, 6].map(dx => `<rect x="${x + dx - 1.2}" y="${y + 1.6}" width="2.4" height="3.4" fill="#F5F5F6" opacity=".55"/>`).join('')}`;
          }).join('')).join('')}
         <g transform="translate(76 17) scale(.2) translate(-50 -50)"><path d="${SPADE}" fill="#F5F5F6"/></g>`,
  // 4: white spade on a green chip, green background
  bold: `<defs><linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1F7A47"/><stop offset="1" stop-color="#0F3D24"/></linearGradient></defs>
         <rect width="100" height="100" fill="url(#bg4)"/>
         <g transform="translate(50 50) scale(1.02) translate(-50 -50)">${chip('#F5F5F6', '#57D98A', '#1F7A47', '#0C0D10')}</g>`,
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  for (const [k, body] of Object.entries(icons)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1024" height="1024">${body}</svg>`;
    fs.writeFileSync(`${k}.svg`, svg);
    await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await p.screenshot({ path: `${k}.png`, clip: { x: 0, y: 0, width: 1024, height: 1024 } });
  }
  // Comparison sheet: big masked versions plus home-screen size
  const names = { chip: '1 · Chip', trend: '2 · Rising spade', stacks: '3 · Chip stacks', bold: '4 · Bold chip' };
  const imgs = Object.keys(icons).map(k => [k, 'data:image/png;base64,' + fs.readFileSync(`${k}.png`).toString('base64')]);
  const html = `<html><body style="margin:0;background:#2b2d33;font-family:-apple-system,Helvetica,Arial;color:#fff">
    <div style="display:flex;gap:40px;padding:40px">${imgs.map(([k, s]) => `<div style="text-align:center"><img src="${s}" style="width:300px;height:300px;border-radius:67px;display:block"><div style="margin-top:14px;font-size:24px;font-weight:600">${names[k]}</div></div>`).join('')}</div>
    <div style="margin:0 40px 40px;padding:30px 40px;border-radius:30px;background:linear-gradient(135deg,#3a4a6b,#6b4a5e);display:flex;gap:56px">
      ${imgs.map(([k, s]) => `<div style="text-align:center;font-size:13px"><img src="${s}" style="width:64px;height:64px;border-radius:14px;display:block;margin:0 auto 6px">Game Bank</div>`).join('')}
      <div style="align-self:center;opacity:.8;font-size:15px">← actual home-screen size</div></div></body></html>`;
  await p.setViewportSize({ width: 1420, height: 620 }); await p.setContent(html); await p.waitForTimeout(200);
  await p.screenshot({ path: 'sheet.png', fullPage: true });
  await b.close();
})();
