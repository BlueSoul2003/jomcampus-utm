import {mkdir,cp,copyFile} from 'node:fs/promises';
import {build} from 'esbuild';
await mkdir('dist/web',{recursive:true});
await cp('public/campus','dist/web/campus',{recursive:true});
await copyFile('public/campus/index.html','dist/web/index.html');
await build({
  stdin:{
    contents:"export {getSettings,getUser,handleAuthCallback,login,logout,onAuthChange,requestPasswordRecovery,signup,updateUser} from '@netlify/identity';",
    resolveDir:process.cwd()
  },
  bundle:true, platform:'browser', format:'esm', minify:true,
  outfile:'dist/web/campus/identity-client.mjs'
});
console.log('Built JomCampus web assets');
