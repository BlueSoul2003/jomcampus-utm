import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {build} from 'esbuild';
const dir=new URL('../public/campus/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const bundle=await build({
 entryPoints:['public/campus/app.mjs'],bundle:true,write:false,format:'esm',platform:'browser',
 external:['/campus/identity-client.mjs']
});
const icon='data:image/svg+xml;base64,'+Buffer.from(read('mark.svg')).toString('base64');
const print='data:image/webp;base64,'+readFileSync(new URL('campus-print.webp',dir)).toString('base64');
let html=read('index.html').replaceAll('/campus/mark.svg',icon).replaceAll('/campus/campus-print.webp',print)
 .replace(/^[ \t]*<link rel="manifest" href="\/campus\/manifest.json">\r?\n/m,'')
 .replace('<link rel="stylesheet" href="/campus/style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace('<link rel="stylesheet" href="/campus/account.css">',()=>'<style>'+read('account.css')+'</style>')
 .replace('<button id="live" aria-pressed="true">','<button id="live" disabled title="Open the hosted site for live reports" aria-pressed="false">')
 .replace('<script type="module" src="/campus/app.mjs"></script>',()=>'<script type="module">'+bundle.outputFiles[0].text+'</script>');
mkdirSync('dist/offline',{recursive:true});
writeFileSync('dist/offline/JomCampus-Demo.html',html);
console.log('Exported standalone Demo');
