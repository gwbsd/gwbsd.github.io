import {prepare} from "./reading.mjs"
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const temp=mkdtempSync(join(tmpdir(),'notes-'))
const git=(...args)=>execFileSync('git',args,{cwd:temp,encoding:'utf8',timeout:300000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})
try {
 git('clone','--quiet','--no-checkout','--filter=blob:none','--single-branch','https://github.com/gwbsd/study-notes-resources.git','.')
 const read=name=>JSON.parse(readFileSync('src/'+name+'.json','utf8'))
 const files=read('papers').map(p=>decodeURIComponent(p.url.split('/main/')[1])).concat(read('study').map(f=>'学习笔记/'+f))
 git('sparse-checkout','set','--no-cone','/papers/','/学习笔记/*.html')
 git('checkout','main')
 prepare(temp,files)
 const dates={}
 for(const file of files){
 const path=file.endsWith('/')?file+'README.md':file
 const rows=git('log','--follow','-M100%','--diff-filter=AM','--format=%as','--',path).trim().split('\n')
 if(rows[0])dates[file]=[rows.at(-1),rows[0]]
 }
 if(Object.keys(dates).length)writeFileSync('src/noteDates.json',JSON.stringify(dates,null,2)+'\n')
} catch(e){throw e}
finally{rmSync(temp,{recursive:true,force:true})}
