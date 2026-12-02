import {mkdir,cp,copyFile} from 'node:fs/promises';
await mkdir('dist/web',{recursive:true});
await cp('public/campus','dist/web/campus',{recursive:true});
await copyFile('public/campus/index.html','dist/web/index.html');
console.log('Built JomCampus web assets');