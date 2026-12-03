import { build } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { compileInkSources } from './compile_ink.mjs';
import { validateLabContent } from '../src/dev/dialogue-lab.js';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const sources={en:await read('story/en/mygal.ink'),ar:await read('story/ar/mygal.ink')};
const errors=validateLabContent(sources);
if(errors.length)throw new Error('Dialogue Lab content checks:\n'+errors.join('\n'));
const result=await build({
  root:fileURLToPath(root),configFile:false,publicDir:false,logLevel:'silent',
  define:{__MYGAL_LAB_INK__:JSON.stringify(compileInkSources())},
  build:{write:false,target:'es2022',minify:true,
    lib:{entry:fileURLToPath(new URL('src/dev/dialogue-lab-ui.js',root)),name:'MYGALDialogueLab',formats:['iife']},
  },
});
const outputs=(Array.isArray(result)?result:[result]).flatMap(x=>x.output);
if(outputs.length!==1||outputs[0].type!=='chunk'||outputs[0].imports.length)throw new Error('Expected one offline Lab bundle');
const html=(await read('tools/dialogue-lab.html')).replace('<!-- DIALOGUE_LAB_BUNDLE -->',
  ()=>'<script>'+outputs[0].code.replace(/<\/script/gi,'<\\/script')+'</script>');
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/dialogue-lab.html',root),html);
process.stdout.write('Built dist/dialogue-lab.html (developer fixture, offline)\n');
