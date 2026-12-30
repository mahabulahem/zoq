// يجمع ملفات src في الموقع المنشور: node make.js            (النسخة المنشورة، في جذر المستودع)
//                                  node make.js local /مجلد  (للفحص على الجهاز)
const fs=require('fs'),p=require('path'),S=p.join(__dirname,'src'),V=require('./package.json').version.replace(/\.0$/,'');
const local=process.argv[2]==='local',OUT=local?process.argv[3]:__dirname,rd=f=>fs.readFileSync(p.join(S,f),'utf8');
const order=JSON.parse(rd('order.json')),onDisk=fs.readdirSync(p.join(S,'js')).map(f=>f.replace('.js',''));
const lost=onDisk.filter(f=>!order.includes(f));if(lost.length)throw new Error('ليس في order.json: '+lost);
let js=order.map(f=>rd('js/'+f+'.js')).join('\n').replace("'__VERSION__'",`'${V}'`);
let css=fs.readdirSync(p.join(S,'css')).sort((a,b)=>(a==='base.css'?-1:b==='base.css'?1:a.localeCompare(b))).map(f=>rd('css/'+f)).join('\n');
// كل محدّد خلفيته var(--card) أو var(--card2)، لألوان الهوية في duo.css
const surf=new Set();css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/([^{};]+)\{([^{}]*)\}/g,(m,s,b)=>{if(/background(-color)?:[^;]*var\(--card2?\)/.test(b)&&!/::|@/.test(s))s.split(/,(?![^(]*\))/).forEach(x=>{x=x.trim();if(!/:active|:hover|:focus|^body|^&|^\[data-duo/.test(x))surf.add(x)})});
css=css.replace(/@surfaces(?=\))/g,[...surf,'[style*="background:var(--card"]','[style*="background: var(--card"]'].join(','));
new Function(js);
// ضغط المسافات فقط: أسماء الدوال تبقى كما هي لأن الأزرار تناديها بالاسم
try{const e=require('esbuild'),o={minifyWhitespace:true,charset:'utf8',legalComments:'none'};js=e.transformSync(js,o).code;css=e.transformSync(css,{...o,loader:'css'}).code}catch(x){if(x.code!=='MODULE_NOT_FOUND')throw x;console.log('بلا ضغط (esbuild غير مثبّت)')}
const cfg=local?"window.ZQ_CONFIG={ url:'http://localhost:8300', key:'local' };\n":rd('config.js'),url=cfg.match(/url:'([^']*)'/)[1];
const html=rd('index.html').replace(/__URL__/g,url).replace(/__VERSION__/g,V);
const secret=[/localhost/,/@gmail/,/\+963/].filter(r=>!local&&r.test(js+css+html+cfg));if(secret.length)throw new Error('بيانات لا يجوز نشرها: '+secret);
fs.mkdirSync(OUT,{recursive:true});const w=(f,t)=>fs.writeFileSync(p.join(OUT,f),t);
w('app.js',js);w('style.css',css);w('index.html',html);w('config.js',cfg);
fs.mkdirSync(p.join(OUT,'card'),{recursive:true});for(const f of ['index.html','card.css','card.js'])w('card/'+f,rd('card/'+f).replace(/__URL__/g,url).replace(/__VERSION__/g,V));
for(const f of ['core.js','logo.js','icon-180.png','icon-512.png','manifest.webmanifest'])fs.copyFileSync(p.join(S,f),p.join(OUT,f));
console.log(V,OUT,(js.length/1024|0)+'KB js',(css.length/1024|0)+'KB css');
