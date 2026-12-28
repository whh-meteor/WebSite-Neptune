const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const crypto = require("node:crypto");
const path = require("node:path");
process.chdir(path.resolve(__dirname, ".."));
const git = (...args) => execFileSync("git", args, {maxBuffer: 128 * 1024 * 1024});
const out = "assets/hero-web";
const list = "assets/hero-list.js";
const staged = process.argv.includes("--staged");
const check = process.argv.includes("--check");
async function build() {
  const names = staged
    ? git("ls-files", "-z", "--", "assets/hero/").toString().split("\0").map(s => s.slice("assets/hero/".length))
    : fs.readdirSync("assets/hero",{withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.name);
  const images = names.filter(n=>/^[^/]+\.(png|jpe?g|webp|avif)$/i.test(n)).sort();
  const records = [];
  const keep = new Set();
  if (!check) fs.mkdirSync(out,{recursive:true});
  for (const name of images) {
    const file = "assets/hero/"+name;
    const data = staged ? git("show", ":"+file) : fs.readFileSync(file);
    const id = crypto.createHash("sha256").update("v1").update(data).digest("hex").slice(0,20);
    for (const width of [960,1920]) {
      const dest = out+"/"+id+"-"+width+".webp";
      keep.add(dest);
      if (fs.existsSync(dest)) continue;
      if (check) throw Error("Missing "+dest);
      const buffer = await require("sharp")(data).rotate().resize({width,height:width,fit:"inside",withoutEnlargement:true})
        .webp({quality:82,effort:5}).toBuffer();
      fs.writeFileSync(dest,buffer);
    }
    records.push({name,id});
  }
  const js = "window.heroImages = "+JSON.stringify(records,null,2)+";\n";
  if (check) {
    if(fs.readFileSync(list,"utf8").replaceAll("\r\n","\n")!==js) throw Error("Stale hero list");
    return;
  }
  fs.writeFileSync(list,js);
  for(const file of fs.readdirSync(out)) {
    if (/^[a-f0-9]{20}-(960|1920)\.webp$/.test(file) && !keep.has(out+"/"+file)) fs.unlinkSync(out+"/"+file);
  }
  if(staged) git("add","-A","--",list,out);
}
build().catch(err=>{console.error(err);process.exitCode=1;});
