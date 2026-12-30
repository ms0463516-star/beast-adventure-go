import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,existsSync} from 'node:fs';
const src=f=>read('game/'+f,'utf8');
const uri=f=>'data:'+(f.endsWith('woff')?'font/woff':'image/webp')+';base64,'+read('game/'+f).toString('base64');
let page=src('index.html'),js='';
const shared={'assets/field.webp':'field','assets/newlands.webp':'newlands','assets/realms.webp':'realms','assets/loot.webp':'sprites'};
for(const id of Object.values(shared))js+='document.documentElement.style.setProperty("--image-'+id+'","url("+document.getElementById("'+id+'").src+")");\n';
page=page.replace(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g,(m,f)=>'<style>'+src(f).replace(/url\((assets\/[\w.-]+)\)/g,(m,a)=>shared[a]?'var(--image-'+shared[a]+')':'url('+uri(a)+')')+'</style>');
page=page.replace(/<script defer src="([^"?]+)[^"]*"><\/script>/g,(_,f)=>{js+=src(f)+'\n;\n';return ''});
page=page.replace(/src="(assets\/[\w.-]+)(\?[^"]*)?"/g,(m,f)=>'src="'+uri(f)+'"');
const app=mode=>page.replace('</body>',()=>'<script>window.PostMode="'+mode+'";\n'+js.replace(/<\/script/ig,'<\\/script')+'</script></body>');
mkdir('outputs',{recursive:true});
write('outputs/BeastAdventureGO_V1.2.html',app('offline'));
write('outputs/portable.html',app('portable'));
if(existsSync('worker/index.js')){
 mkdir('dist/server',{recursive:true});
 const engine=['styles.js','engine.js','office.js'].map(f=>src(f).replaceAll("typeof module!=='undefined'&&module.exports","false")).join('\n;\n');
 write('dist/server/index.js',engine+'\nconst html='+JSON.stringify(app('site'))+';\n'+read('worker/index.js','utf8'));
}
console.log('HTML size',Math.round(Buffer.byteLength(page)/1024),'KB')
