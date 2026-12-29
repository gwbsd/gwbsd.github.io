import {writeFile} from 'node:fs/promises'
const root='https://raw.githubusercontent.com/gwbsd/study-notes-resources/main/papers/'
async function index(path='',group=''){
 const r=await fetch(root+path+'README.md',{signal:AbortSignal.timeout(15000)})
 if(!r.ok) throw Error(path+r.status)
 const links=[...(await r.text()).matchAll(/^- \[(.+?)\]\(([^)]+)\)/gm)]
 if(!links.length) throw Error('Empty index '+path)
 return (await Promise.all(links.map(async ([,title,file])=>{
 if(!/^[\w./-]+$/.test(file)||file.includes('..'))throw Error(file)
 if(!group||path==='embodied-intelligence/')return index(path+file,title)
 return {title,group,url:'https://github.com/gwbsd/study-notes-resources/'+(file.endsWith('.md')?'blob':'tree')+'/main/papers/'+path+file}
 }))).flat()
}
const save=(name,data)=>writeFile('src/'+name+'.json',JSON.stringify(data,null,2)+'\n')
try{const res=await fetch("https://api.github.com/repos/gwbsd/study-notes-resources/contents/"+encodeURIComponent("学习笔记"),{signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error(String(res.status));const list=(await res.json()).filter(x=>x.name.endsWith(".html")).map(x=>x.name);if(list.length)await save("study",list)}catch(e){console.warn("Keeping study snapshot",e)}
try{await save('papers',await index())}catch(e){console.warn('Keeping paper snapshot',e)}
try{
 const repos=[]
 for(let page=1;;page++){
 const r=await fetch('https://api.github.com/users/gwbsd/repos?per_page=100&page='+page,{headers:process.env.GITHUB_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_TOKEN}:{}})
 if(!r.ok)throw Error(String(r.status))
 const rows=await r.json()
 for(const {name,description,private:hidden} of rows)if(!hidden)repos.push({name,description})
 if(rows.length<100)break
 }
 if(repos.length)await save('repos',repos)
}catch(e){console.warn('Keeping repository snapshot',e)}
