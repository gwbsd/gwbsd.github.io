import {existsSync,readFileSync,writeFileSync,copyFileSync,mkdirSync,rmSync} from 'node:fs'
import {join,dirname,basename,relative} from 'node:path'
export function prepare(root,files){
 const dir='src/reading'
 rmSync(dir,{recursive:true,force:true})
 mkdirSync(dir,{recursive:true})
 const slug=file=>basename(file).replace(/\.md$/,'').toLowerCase()
 const seen=new Set()
 function transform(path,id){
 if(seen.has(id)) throw Error('Duplicate '+id)
 seen.add(id)
 const src=readFileSync(join(root,path),'utf8')
 const text=src.replace(/(!?)\[([^\]\n]*)\]\(([^)\n]+)\)/g,(all,image,label,target)=>{
 if(/^(?:[a-z]+:|#|\/)/i.test(target))return all
 const file=join(dirname(path),decodeURIComponent(target))
 if(!file.startsWith('papers/'))throw Error(file)
 if(image){
 if(!existsSync(join(root,file)))return "（原笔记未附此图）"
 const dest='public/note-images/'+file
 mkdirSync(dirname(dest),{recursive:true})
 copyFileSync(join(root,file),dest)
 return '!['+label+'](/note-images/'+encodeURI(file)+')'
 }
 if(!existsSync(join(root,file)))return label
 if(file.endsWith('.md')&&!file.includes('/code/')){
 const sub=id+'-appendix'
 transform(file,sub)
 return '['+label+'](/papers/'+sub+'/)'
 }
 return '['+label+'](https://github.com/gwbsd/study-notes-resources/'+(target.endsWith('/')?'tree':'blob')+'/main/'+encodeURI(file)+')'
 })
 writeFileSync(dir+'/'+id+'.md',text)
 }
 for(const file of files){
 if(file.startsWith('papers/'))transform(file.endsWith('/')?file+'README.md':file,slug(file))
 else copyFileSync(join(root,file),dir+'/'+basename(file))
 }
}
