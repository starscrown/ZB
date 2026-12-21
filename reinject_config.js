/* 给客户端 HTML 重新注入 server-config.js 引用（覆盖前端后需要） */
const fs = require('fs');
const path = require('path');
const base = __dirname;
const targets = [
  path.join(base, 'tauri_windows/frontend/index.html'),
  path.join(base, 'tauri_windows/frontend/mobile.html'),
  path.join(base, 'flutter_android/assets/webapp/index.html'),
  path.join(base, 'flutter_android/assets/webapp/mobile.html')
];
for (const f of targets) {
  let h = fs.readFileSync(f, 'utf8');
  // 去掉旧的相对路径引用（联网版原始用 /app.js），换成本地相对路径
  h = h.replace(/<script src="\/app(-mobile)?\.js"><\/script>/g, (m, mob) => `<script src="server-config.js"></script>\n<script src="app${mob||''}.js"></script>`);
  // 已经有 server-config 且是本地 app.js 引用则跳过重复注入
  if (!h.includes('server-config.js')) {
    h = h.replace(/<script src="app(-mobile)?\.js"><\/script>/g, `<script src="server-config.js"></script>\n<script src="app$1.js"></script>`);
  }
  fs.writeFileSync(f, h, 'utf8');
  console.log(path.basename(path.dirname(f)) + '/' + path.basename(f) + ': server-config引用=' + h.includes('server-config.js') + ', 本地app引用=' + /src="app(-mobile)?\.js"/.test(h));
}
