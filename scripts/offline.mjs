import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const dir=new URL('../public/campus/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const flatten=name=>read(name).replace(/^import [^\n]+\n/gm,'').replace(/^export /gm,'');
const icon='data:image/svg+xml;base64,'+Buffer.from(read('mark.svg')).toString('base64');
const print='data:image/webp;base64,'+readFileSync(new URL('campus-print.webp',dir)).toString('base64');
let html=read('index.html').replaceAll('/campus/mark.svg',icon).replaceAll('/campus/campus-print.webp',print)
 .replace('<link rel="stylesheet" href="/campus/style.css">','<style>'+read('style.css')+'</style>')
 .replace('<button id="live" aria-pressed="true">','<button id="live" disabled title="Open the hosted site for live reports" aria-pressed="false">')
 .replace('<script type="module" src="/campus/app.mjs"></script>',()=>'<script type="module">'+flatten('catalog.mjs')+'\n'+flatten('discovery.mjs')+'\n'+flatten('map.mjs')+'\n'+flatten('app.mjs').replace("if(new URLSearchParams(location.search).get('demo')==='1')demo=true;","demo=true;").replace("history.replaceState(null,'','#'+v);","if(location.protocol!=='file:') history.replaceState(null,'','#'+v);")+'</script>');
mkdirSync('dist/offline',{recursive:true});
writeFileSync('dist/offline/JomCampus-Demo.html',html);
console.log('Exported standalone Demo');