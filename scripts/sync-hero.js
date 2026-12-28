const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");

function syncHero(html) {
  const files = fs.readdirSync(path.join(root, "assets/hero"), {withFileTypes: true})
    .filter(f => f.isFile() && /\.(png|jpe?g|webp|avif)$/i.test(f.name))
    .map(f => f.name);
  const priority = name => name === "首页.png" ? 0 : name === "hero.jpg" ? 3 : name.startsWith("ScreenShot_") ? 2 : 1;
  files.sort((a,b) => priority(a)-priority(b) || a.localeCompare(b, "zh-CN", {numeric:true}));
  if (!files.length) throw Error("assets/hero 中没有可用图片");
  const tags = files.map((name,i) => {
    const attr = i ? 'data-src' : 'class="is-current" fetchpriority="high" src';
    const safe = name.replace(/[%?#"&<>\s]/g, encodeURIComponent);
    return '      <img ' + attr + '="assets/hero/' + safe + '" alt="">';
  });
  const block = /(<div class="hero-bg" aria-hidden="true">)[\s\S]*?(<\/div>)/;
  if (!block.test(html)) throw Error("找不到首页轮播区域");
  const newline = html.includes("\r\n") ? "\r\n" : "\n";
  return html.replace(block, (_,start,end) => [start,...tags,"    "+end].join(newline));
}
module.exports = syncHero;
if (require.main === module) {
  const file = path.join(root, "index.html");
  fs.writeFileSync(file, syncHero(fs.readFileSync(file, "utf8")));
}
