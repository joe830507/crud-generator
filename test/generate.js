// 用法: node test/generate.js <輸出資料夾> <ddl檔> [設定 JSON] [欄位覆寫 JSON]
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').replace(/\r\n/g, '\n');
const Core = vm.runInThisContext('(function () {\n' + html.match(/<script id="core">([\s\S]*?)<\/script>/)[1] + '\nreturn Core;\n})()');
const templates = [...html.matchAll(/<script type="text\/plain" class="tpl"( data-shared)? data-id="([^"]+)" data-path="([^"]+)">\n([\s\S]*?)<\/script>/g)]
  .map(m => ({ shared: !!m[1], id: m[2], path: m[3], body: m[4].replace(/<\\\/script>/g, '</script>') }));
module.exports = { Core, templates };
if (require.main === module) {
  const [out, ddl, cfg, ov] = process.argv.slice(2);
  const r = Core.generate(fs.readFileSync(ddl, 'utf8'), cfg ? JSON.parse(cfg) : {}, templates, ov ? JSON.parse(ov) : {});
  for (const f of r.files) { const p = path.join(out, f.path); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, f.content); }
  fs.writeFileSync(path.join(out, 'out.zip'), Buffer.concat(Core.zip(r.files).map(x => Buffer.from(x))));
  console.log(r.dialect, r.files.length + ' files', r.warnings);
}
