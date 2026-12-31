function validDate(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s}
const groupNames = {chest:'胸',back:'背',shoulders:'肩',waist:'腰腹',cardio:'室内跑','upper arms':'手臂','upper legs':'臀腿','lower legs':'小腿'}
function fromGym(data, dictionary){
 if(!Array.isArray(data.workouts))throw Error('Invalid openGym backup')
 return data.workouts.filter(w=>w.end).map(w=>{
  if(!validDate(w.d)||!/^[\w-]+$/.test(w.id)||!w.id||!/^\d{4}-\d\d-\d\d$/.test(w.d))throw Error('Invalid workout')
  const types=new Set()
  const exercises=w.entries.map(e=>{
   const [name,part]=dictionary[e.id]||[data.customEx?.find(x=>x.id===e.id)?.name||'Exercise '+e.id,'']
   if(part)types.add(groupNames[part]||part)
   return {name,id:e.id,sets:e.sets,note:e.note||''}
  })
  const title=w.name==='自由训练'&&exercises.length===1?exercises[0].name:w.name||'Workout'
  return {id:'gym-'+w.id,source:'openGym',date:w.d,title,types:[...types],memo:w.note||'',start:w.start,end:w.end,unit:data.unit||'kg',exercises,volume:w.vol,originalTitle:w.name}
 })
}
function describe(s,unit){
 return [s.done?'✓':'○',s.w!=null?s.w+' '+unit:'',s.r!=null?'× '+s.r:'',s.min!=null?s.min+' min':'',s.speed!=null?'Speed '+s.speed:'',s.incline!=null?'Incline '+s.incline:'',s.rir!=null?'RIR '+s.rir:'',s.rpe!=null?'RPE '+s.rpe:'',s.warmup?'Warm-up':''].filter(Boolean).join(' ')
}
function details(r){
 const lines=[r.date+' · '+r.source,r.feel,r.km!=null?r.km+' km':'',r.media?.join(' / '),r.memo,r.url?'[Notion]('+r.url+')':'']
 if(r.exercises?.length===0)lines.push('No exercise details')
 for(const e of r.exercises||[])lines.push('### '+e.name,e.sets.map(s=>'- '+describe(s,r.unit)).join('\n'),e.note)
 return lines.filter(Boolean).join('\n\n')
}
const marker='\n## Journal\n'
function markdown(r){
 return ['---','aftergym: '+r.id,'source: '+r.source,'date: '+r.date,'title: '+JSON.stringify(r.title),'types: '+JSON.stringify(r.types),'---','',details(r),'',marker].join('\n')
}
function parseLocal(text,r,parse){
 const body=text.replaceAll('\r\n','\n')
 const match=body.match(/^---\n([\s\S]*?)\n---\n/)
 const meta=match&&parse(match[1])
 const index=body.indexOf(marker)
 if(typeof meta?.title!=="string"||!meta.types?.every?.(x=>typeof x==="string")||!validDate(meta.date)||(meta.until&&(!validDate(meta.until)||meta.until<meta.date))||meta?.aftergym!==r.id||index<0||!Array.isArray(meta.types)||!/^\d{4}-\d\d-\d\d$/.test(meta.date))throw Error('Check Markdown: '+r.id)
 return {...r,date:meta.date,until:meta.until||meta.date,title:meta.title,types:meta.types,extra:body.slice(index+marker.length),manual:body.slice(match[0].length,index).trim()!==details(r).trim()}
}
function updateText(text,base,next,parse){
 const local=parseLocal(text,base,parse)
 if(local.manual)throw Error('Local exercise edits: '+base.id)
 const fields={...next}
 for(const k of ['date','types','title'])if(JSON.stringify(local[k])!==JSON.stringify(base[k]))fields[k]=local[k]
 const body=text.replaceAll('\r\n','\n')
 const head=body.slice(0,body.indexOf('\n---\n',4))
 if(/^types:\s*$/m.test(head)||!['date','title','types'].every(k=>head.includes('\n'+k+':')))throw Error('Check properties')
 if(local.until!==local.date&&fields.date!==local.date)throw Error('跨日记录需核对')
  const changed=head.replace(/^(date|title|types):.*$/gm,(_,k)=>k+': '+(k==='date'?fields[k]:JSON.stringify(fields[k])))
 return (local.until===local.date?changed.replace(/^until:.*$/m,'until: '+fields.date):changed)+'\n---\n\n'+details(next)+'\n\n'+marker+local.extra
}
const {Plugin,ItemView,Notice,parseYaml}=require('obsidian')
const {execFile}=require('child_process')
const kind='aftergym'
const directory='Aftergym/Workouts'
const adbPath=()=>process.env.AFTERGYM_ADB||localStorage.getItem('aftergym.adb')||'adb'
function usb(...args){
 return new Promise((resolve,reject)=>execFile(adbPath(),args,{windowsHide:true,timeout:15000,maxBuffer:32000000},(err,out)=>err?reject(Error('请检查 ADB、USB 授权和设备数量')):resolve(out.trim())))
}
async function backup(){
 const path='/sdcard/Documents/openGym/'
 const name=(await usb('shell','ls','-t',path)).split(/\s+/).find(n=>/^opengym-backup-[\d-]+\.json$/.test(n))
 if(!name)throw Error('未找到 openGym 备份')
 return JSON.parse(await usb('exec-out','cat',path+name))
}
class Dashboard extends ItemView{
 getViewType(){return kind}
 getDisplayText(){return 'Aftergym'}
 getIcon(){return 'activity'}
 async onOpen(){
  this.contentEl.style.padding='0'
  this.contentEl.style.overflow='hidden'
  const host=this.contentEl.createDiv()
  host.style.height='100%'
  const shadow=host.attachShadow({mode:'open'})
  const css=document.createElement('style')
  css.textContent=await this.app.vault.adapter.read(this.owner.manifest.dir+'/styles.css')
  this.surface=document.createElement('div')
  this.surface.style.height='100%'
  shadow.append(css,this.surface)
  const body=host.ownerDocument.body
  const theme=()=>this.surface.classList.toggle('theme-dark',body.classList.contains('theme-dark'))
  theme()
  this.registerEvent(this.app.workspace.on('css-change',theme))
  this.renderApp=mount(this.surface,this.owner)
  await this.owner.refresh()
 }
}
module.exports=class Aftergym extends Plugin{
 async onload(){
  this.v=this.app.vault
  this.state=await this.loadData()||{base:{},prefs:{},pending:{}}
  this.prefs=this.state.prefs
  this.data=[]
  this.status='本地记录'
  this.seed={map:{}}
  const legacy=this.manifest.dir+'/seed.json'
  if(await this.v.adapter.exists(legacy))this.seed.map=JSON.parse(await this.v.adapter.read(legacy)).map||{}
  if(!this.state.ready&&this.prefs.auto==null)this.prefs.auto=false
  this.registerView(kind,leaf=>{const view=new Dashboard(leaf);view.owner=this;return view})
  this.addRibbonIcon('activity','Aftergym',()=>this.open())
  let timer
  const refreshLocal=file=>{
   if(!file.path.startsWith(directory+'/'))return
   clearTimeout(timer)
   timer=setTimeout(()=>this.refresh(),350)
  }
  for(const event of ['modify','create','delete'])this.registerEvent(this.v.on(event,refreshLocal))
  this.registerEvent(this.v.on('rename',(file,old)=>{refreshLocal(file);refreshLocal({path:old})}))
  this.register(()=>clearTimeout(timer))
  this.addCommand({id:'open',name:'打开 Aftergym',callback:()=>this.open()})
  this.addCommand({id:'sync',name:'通过 USB 同步',callback:()=>this.sync()})
  this.registerInterval(window.setInterval(()=>{if(this.prefs.auto!==false&&this.leaves().length)this.sync()},30000))
  this.app.workspace.onLayoutReady(()=>this.prefs.auto===false?this.refresh():this.sync())
 }
 leaves(){return this.app.workspace.getLeavesOfType(kind)}
 async open(){
  let leaf=this.leaves()[0]
  if(!leaf){leaf=this.app.workspace.getLeaf('tab');await leaf.setViewState({type:kind,active:true})}
  await this.app.workspace.revealLeaf(leaf)
  await this.refresh()
 }
 persist(){
  this.writes=(this.writes||Promise.resolve()).catch(()=>{}).then(()=>this.saveData(this.state))
  return this.writes
 }
 path(id){return directory+'/'+id+'.md'}
 async sync(){
  if(this.busy)return
  this.busy=true
  try{
   for(const dir of ['Aftergym',directory])if(!this.v.getAbstractFileByPath(dir))await this.v.createFolder(dir)
   if(!this.state.ready){

    this.state.ready=true
    await this.persist()
   }
   if(!this.data.length)await this.refresh()
   const json=await backup()
   const rows=fromGym(json,this.seed.map)
   await this.merge(rows)
   const missing=Object.values(this.state.base).filter(r=>r.source==='openGym'&&!rows.some(x=>x.id===r.id))
   this.status='USB · '+rows.length+' · '+new Date().toLocaleTimeString()+(missing.length?' · '+missing.length+' retained':'')
  }catch(e){this.status=e.message.slice(0,90)}
  finally{this.busy=false;await this.refresh()}
 }
 async merge(rows){
  let changed=false
  for(const r of rows){
   const old=this.state.base[r.id]
   if(JSON.stringify(old)===JSON.stringify(r)){
    if(this.state.pending[r.id]){delete this.state.pending[r.id];changed=true}
    continue
   }
   const file=this.v.getAbstractFileByPath(this.path(r.id))
   try{
    if(!old&&!file)await this.v.create(this.path(r.id),markdown(r))
    else if(old&&file)await this.v.process(file,t=>updateText(t,old,r,parseYaml))
    else if(!old&&file&&(await this.v.read(file))===markdown(r)){}
    else throw Error('File moved or changed')
    this.state.base[r.id]=r
    delete this.state.pending[r.id]
   }catch{this.state.pending[r.id]=r}
   changed=true
  }
  if(changed)await this.persist()
 }
 async refresh(){
  const version=this.readVersion=(this.readVersion||0)+1
  const data=[]
  let skipped=0
  for(const r of Object.values(this.state.base)){
   try{
    const file=this.v.getAbstractFileByPath(this.path(r.id))
    if(!file)throw Error()
    const text=await this.v.cachedRead(file)
    data.push({...parseLocal(text,r,parseYaml),file,text})
   }catch{skipped++}
  }
  const same=this.data.length===data.length&&data.every((r,i)=>r.text===this.data[i].text&&r.file===this.data[i].file)
  if(version!==this.readVersion)return
  this.data=data
  this.warning=skipped
  const conflicts=JSON.stringify(this.state.pending)
  for(const leaf of this.leaves()){
   const status=leaf.view.surface?.querySelector('.aftergym-app header [data-a="sync"]')
   if(same&&status&&this.lastPending===conflicts)status.title=this.status
   else leaf.view.renderApp?.()
  }
  this.lastPending=conflicts
 }
 async change(r,patch){
  await this.v.process(r.file,t=>{
   if(t!==r.text)throw Error('笔记已更改，请重新打开后编辑。')
   const local={...r,...patch}
   const body=t.replaceAll('\r\n','\n')
   const end=body.indexOf('\n---\n',4)
   let head=body.slice(0,end)
   if(patch.until&&!head.includes('\nuntil:'))head+='\nuntil: '+patch.until
   for(const k of ['date','until','title','types']){
    if(!(k in patch))continue
    const line=head.split('\n').find(s=>s.startsWith(k+':'))
    if(!line||line===k+':')throw Error('Edit this property in Markdown')
    head=head.replace(line,()=>k+': '+(['date','until'].includes(k)?local[k]:JSON.stringify(local[k])))
   }
   return head+body.slice(end,body.indexOf(marker)+marker.length)+local.extra
  })
  await this.refresh()
 }
 note(r){return this.app.workspace.getLeaf('tab').openFile(r.file)}
 async add(date,title){
  for(const dir of ['Aftergym',directory])if(!this.v.getAbstractFileByPath(dir))await this.v.createFolder(dir)
  const r={id:'local-'+crypto.randomUUID(),source:'Local',date,title,types:[],memo:''}
  await this.merge([r])
  await this.refresh()
  if(!this.state.base[r.id])throw Error('未能创建记录，请检查训练目录')
  return r.id
 }
}
function mount(root,app){
 const p=app.prefs
 const now=new Date()
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const today=iso(now)
 let date=today,tab='Journal',mode=p.mode==='Week'?'Week':'Month',filter='',query='',selected='',drag='',undo=null
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const arrow='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
 const button=(a,label,active=false)=>{
  const name={calprev:'上一期',calnext:'下一期',prev:'上一期',next:'下一期',close:'关闭'}[a]
  const shape=a==='close'?arrow.replace('M6 9l6 6 6-6','M6 6l12 12M18 6 6 18'):arrow
  return '<button data-a="'+esc(a)+'" class="'+(active?'on':'')+'" '+(name?'aria-label="'+name+'"':'')+'>'+(name?shape:label)+'</button>'
 }
 const pick=(key,values,current)=>'<div class="choice"><button type="button" data-menu="'+esc(key)+'">'+"<b>"+esc(current||values[0])+"</b>"+'<span>' +arrow+'</span></button><div class="options" hidden>'+values.map(v=>'<button data-value="'+esc(v)+'" data-setting="'+esc(key)+'" class="'+(v===current?'chosen':'')+'">'+esc(v)+'</button>').join('')+'</div></div>'
 const pages=['Journal','Insights']
 const seasons=['Spring','Summer','Autumn','Winter']
 const covers=(r,d)=>r.date<=d&&d<=(r.until||r.date)
 const shift=(d,from,to)=>{
  const dt=new Date(d+'T12:00:00')
  dt.setDate(dt.getDate()+(Date.parse(to)-Date.parse(from))/86400000)
  return iso(dt)
 }
 const byDate=(a,b)=>b.date.localeCompare(a.date)||Number(b.start||0)-Number(a.start||0)
 const tags=r=>r.types.map(t=>{
  const hue=Array.from(String(t)).reduce((n,c)=>(n*31+c.codePointAt(0)*47)%360,0)
  return '<em data-hue style="--tag-hue:'+hue+'">'+esc(t)+'</em>'
 }).join('')
 const done=r=>(r.exercises||[]).flatMap(e=>e.sets).filter(s=>s.done).length
 const subtitle=r=>[r.source,r.exercises?done(r)+' sets':'',r.km?r.km+' km':'',r.feel].filter(Boolean).map(esc).join(' · ')
 root.innerHTML='<div class="aftergym-app"><header></header><main></main><div class="shade" hidden><aside></aside></div></div>'
 const el=s=>root.querySelector(s),shell=el('.aftergym-app'),main=el('main'),shade=el('.shade'),aside=el('aside')
 const list=items=>items.map(r=>button('edit:'+r.id,`<time>${r.date}</time><strong>${esc(r.title)}</strong><span>${tags(r)}</span><small>${subtitle(r)}</small>${r.manual?' • Markdown':''}`)).join('')||'<p>No entries</p>'
 let focus='',period='Month',exercise='',lastTab='',lastId=''
 const stamp=(d,options)=>new Date(d+'T12:00:00').toLocaleDateString('zh-CN',options)
 const pretty=d=>stamp(d,{weekday:'long',year:'numeric',month:'long',day:'numeric'})
 const icon=(name)=>{
  const paths={
   push:'M3 18h18M7 15l2-6 6 2 3 4M9 9l3-3m3 5 2-6',pull:'M3 3h18M7 3v5l5 5 5-5V3M12 13v7m-4 2 4-2 4 2',leg:'M11 3l2 6-3 6 7 5M13 9l5 3 2 7M6 21l4-6',cable:'M4 3v18h4V3ZM8 5h11v5l-5 5m-3 0h6M3 21h8',
   calendar:'M4 5h16v16H4Z M4 10h16 M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2',
   settings:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
   sync:'M7 18H6a5 5 0 0 1-1-10 7 7 0 0 1 13 1 5 5 0 0 1 0 10h-2M12 10v10m-3-3 3 3 3-3',
   lift:'M2 9v6m3-9h3v12H5zM8 12h8m0-6h3v12h-3zM22 9v6',
   run:'M17 4a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0M5 10l3-4 5 1 3 4 5-3M13 7l-4 7 6 2-3 6M9 14l-4 6H2',
   edit:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4',
   image:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M16 8h1',
   add:'M4 12h16M12 4v16'
  }
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
 }
 const tool=(action,name,label)=>'<button data-a="'+action+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon(name)+'</button>'
 const exerciseIcon=name=>icon(/跑|run|treadmill/i.test(name)?'run':/卧推|俯卧撑|press|push/i.test(name)?'push':/引体|下拉|pull.?up/i.test(name)?'pull':/腿|深蹲|硬拉|squat|leg/i.test(name)?'leg':/下压|夹胸|绳|杠杆|划船|cable|row/i.test(name)?'cable':'lift')
 function attachments(r){
  const files=[]
  for(const m of (r.extra||'').matchAll(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)){
   const file=app.app?.metadataCache.getFirstLinkpathDest(m[1],r.file.path)
   if(file&&/^(png|jpg|jpeg|webp|gif|mp4|mov|webm)$/i.test(file.extension))
    files.push({r,url:app.v.getResourcePath(file),video:/^(mp4|mov|webm)$/i.test(file.extension),key:r.id+'-'+files.length})
  }
  if(!files.length&&r.media?.length)files.push({r,key:r.id,video:r.media.includes('视频')})
  return files
 }
 function picture(item,large=false){
  if(!item.url)return '<div class="missing">'+icon('image')+'<small>'+esc(item.r.media.join(' · '))+' · Notion</small></div>'
  const src=esc(item.url)
  return item.video?'<video '+(large?'controls':'muted')+' preload="metadata" src="'+src+'"></video>':'<img loading="lazy" src="'+src+'">'
 }
 function sidebar(rows,heading,allTags,season,symbol){
  let html='',month=''
  for(const r of rows){
   const k=r.date.slice(0,7)
   if(k!==month){month=k;html+='<h4>'+stamp(r.date,{month:'long',year:'numeric'})+'</h4>'}
   html+=button('select:'+r.id,`<time><b>${r.date.slice(-2)}</b>${stamp(r.date,{weekday:'short'})}</time>${exerciseIcon(r.title)}<span><strong>${esc(r.title)}</strong><small>${subtitle(r)}</small></span>`,focus===r.id)
  }
  return `<div class="library"><div class="line"><h2>Workouts</h2><span class="${season}">${symbol}</span>${tool('calendar','calendar','运动日历')}${tool('add','add','新建记录')}</div><input type="search" id="agsearch" placeholder="Search workouts ↵" value="${esc(query)}"><div class="line">${pick('filter',['All tags',...allTags],filter||'All tags')}${pick('month',Array.from({length:36},(_,i)=>{const d=new Date(+date.slice(0,4)-1,0,1);d.setMonth(i);return iso(d).slice(0,7)}),date.slice(0,7))}</div><div class="history">${html||'No workouts'}</div></div>`
 }
 function journal(r){
  if(!r)return '<div class="empty">没有匹配的训练 '+button('clear','清除筛选')+button('add','新建记录',true)+'</div>'
  const items=r.exercises||[]
  const duration=r.end&&typeof r.start==='number'?Math.round((r.end-r.start)/60000)+' min':''
  const info=[duration,items.length?items.length+(items.length===1?' exercise':' exercises'):'',items.length?done(r)+' sets':'',r.km?r.km+' km':'',r.source].filter(Boolean)
  const related=app.data.filter(x=>covers(x,r.date)&&x.id!==r.id&&rowsMatch(x)).sort(byDate)
  const sameDay=related.map(x=>button('select:'+x.id,exerciseIcon(x.title)+'<strong>'+esc(x.title)+'</strong><small>'+subtitle(x)+'</small>'+arrow)).join('')
  const sets=items.map((e,i)=>`<details ${i?'':'open'}><summary>${exerciseIcon(e.name)}<b>${esc(e.name)}</b><small>${e.sets.filter(s=>s.done).length} sets</small></summary><table><thead><tr><th>Set</th><th>Weight</th><th>Reps / Time</th><th>Effort</th></tr></thead><tbody>${e.sets.map((s,j)=>`<tr><td>${s.done?'':'○ '}${j+1}</td><td>${s.w?esc(s.w+' '+r.unit):'—'}</td><td>${esc(s.min!=null?s.min+' min':s.r??'—')}</td><td>${esc(s.rir!=null?'RIR '+s.rir:s.rpe!=null?'RPE '+s.rpe:'—')}</td></tr>`).join('')}</tbody></table>${esc(e.note)}</details>`).join('')
  return `<div class="hero"><div>${pretty(r.date)}<h1>${esc(r.title)}</h1>${info.map(esc).join('　 ·　 ')}</div><div class="day-context"><small>Training day</small><b>${related.length} other records</b>${button("day:"+r.date,"View day ↗")}</div></div>
  <div class="columns"><section><h2>Exercises</h2>${sets||'<p>'+esc(r.memo||'No exercise details')+'</p>'}${r.manual?'<p>动作明细已在本地修改，请打开笔记查看。</p>':''}${sameDay?'<div class="same-day"><h3>Same day</h3>'+sameDay+'</div>':''}</section>
  <section><div class="line"><h2>Session notes</h2>${tool('edit:'+r.id,'edit','编辑训练')}</div>
  ${r.feel?'<em class="rose">'+esc(r.feel)+'</em>':''}${tags(r)}
  <p>${esc([items.length?r.memo:'',r.extra].filter(Boolean).join('\n'))||button('edit:'+r.id,'+ Add note')}</p>
  <div class="media-wrap" ${p.showMedia===false?"hidden":""}><h3>训练影像</h3><div class="session-media">${app.data.filter(x=>x.date===r.date).flatMap(attachments).map(x=>picture(x,true)).join("")||"<p>编辑手记，插入 ![[照片.jpg]] 即可显示库内影像。</p>"}</div></div><h3>关联笔记</h3>${button('note:'+r.id,'Open Markdown ↗')} ${r.url?'<a href="'+esc(r.url)+'" target="_blank">Notion ↗</a>':''}</section></div>`
 }
 function insights(rows,heading){
  const anchor=new Date(date+'T12:00:00')
  anchor.setDate(anchor.getDate()-(anchor.getDay()+6)%7)
  const monday=iso(anchor)
  anchor.setDate(anchor.getDate()+6)
  const weekEnd=iso(anchor)
  const subset=rows.filter(r=>period==='Week'?r.date>=monday&&r.date<=weekEnd:r.date.startsWith(date.slice(0,period==='Month'?7:4)))
  const weights=new Map(),groups=new Map()
  for(const r of subset){
   for(const t of r.types)groups.set(t,(groups.get(t)||0)+1)
   for(const e of r.exercises||[])for(const s of e.sets){
    if(!s.done||!(s.w>0))continue
    const k=e.name+' · '+r.unit
    if(!weights.has(k))weights.set(k,new Map())
    const series=weights.get(k)
    series.set(r.date,Math.max(series.get(r.date)||0,s.w))
   }
  }
  if(!weights.has(exercise))exercise=[...weights.keys()].sort((a,b)=>weights.get(b).size-weights.get(a).size)[0]
  const series=[...(weights.get(exercise)||[])].sort()
  const values=series.map(x=>x[1]),max=Math.max(...values),min=Math.min(...values)
  const points=values.map((v,i)=>[42+i*410/Math.max(1,values.length-1),116- eighty(v)])
  function eighty(v){return 80*(v-min)/(max-min||1)}
  const trend=series.length?`${pick('exercise',[...weights.keys()],exercise)} <em class="rose">Best set · ${max}</em>
  <svg class="graph" viewBox="0 0 500 158"><polyline points="${points.join(' ')}" stroke="var(--accent)" stroke-width="2" fill="none"/>${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="${i===points.length-1?'#cc6875':'var(--accent)'}"><title>${series[i].join(' · ')}</title></circle>${i%Math.ceil(points.length/6)?'':'<text x="'+x+'" y="'+(y-12)+'">'+values[i]+'</text><text x="'+x+'" y="144">'+series[i][0].slice(5)+'</text>'}`).join('')}</svg>`:'No weighted sets in this period'
  const colors=['var(--accent)','#c5966d','#b2acbd','#cc6875','#76a69b','#97add0','#c2b788','#8899a2']
  const counts=[...groups].sort((a,b)=>b[1]-a[1])
  const total=counts.reduce((n,x)=>n+x[1],0)
  let offset=0
  const slices=counts.map(([,n],i)=>{
   const start=offset
   offset+=100*n/total
   return '<circle cx="60" cy="60" r="48" pathLength="100" fill="none" stroke="'+colors[i%colors.length]+'" stroke-width="19" stroke-dasharray="'+(offset-start)+' 100" stroke-dashoffset="'+(-start)+'"/>'
  }).join('')







  return `<div class="line"><h1>Training overview</h1>${pick('period',['Week','Month','Year'],period)}</div><p class="period">${period==='Week'?monday+' – '+weekEnd:period==='Year'?date.slice(0,4):heading} ${button('prev','‹')}${button('next','›')}</p>
  <div class="metrics">${[[new Set(subset.map(r=>r.date)).size,'Training days'],[subset.length,'Records'],[subset.reduce((s,r)=>s+done(r),0),'Logged sets'],[subset.reduce((s,r)=>s+(r.km||0),0).toFixed(2),'Recorded km']].map(([n,t])=>'<div>'+t+'<b>'+n+'</b></div>').join('')}</div>
  <div class="columns stats">
   <section class="review-activity">
    ${calendar(rows)}

   </section>
   ${p.strength===false?'':'<section class="strength"><h2>力量变化</h2>'+trend+'</section>'}
   ${p.groups===false?'':'<section class="groups"><h2>运动类型</h2><div class="ring"><svg viewBox="0 0 120 120">'+slices+'</svg><b>'+counts.length+' 种</b></div>'+counts.map(([k,n],i)=>'<p class="line"><span><i style="background:'+colors[i%colors.length]+'"></i>'+esc(k)+'</span>'+n+'</p>').join('')+'</section>'}
  </div>`
 }
 function dialog(title,body){
  aside.classList.remove('preferences')
  aside.classList.toggle('compact',title==='Calendar properties'||title==='横幅设置'||title==='New workout')
  aside.dataset.category=''
  aside.innerHTML='<div class="line"><h2>'+esc(title)+'</h2>'+button('close','×')+'</div>'+body+'<p class="error"></p>'
  shade.hidden=false
  localize()
  aside.scrollTop=0
 }
 function edit(id){
  selected=id
  const r=app.data.find(x=>x.id===id)
  if(!r)return
  editVersion=r.text
  const pending=app.state.pending[id]
  dialog(r.title,`<small>${subtitle(r)} · 来源日期 ${esc(app.state.base[id].date)}</small>
  ${pending?'<article>来源更新待核对<pre>'+esc(details(pending))+'</pre></article>':''}
  <label>Title<input id="agtitle" value="${esc(r.title)}"></label>
  <div class="line"><label>Date<input type="date" id="agdate" value="${r.date}"></label><label>Through<input type="date" id="aguntil" value="${r.until||r.date}"></label><label>Tags<input id="agtypes" value="${esc(r.types.join(', '))}"></label></div>
  <div>${[...new Set(app.data.flatMap(x=>x.types))].map(t=>button('tag:'+t,esc(t),r.types.includes(t))).join('')}</div>
  <article><pre>${esc(r.manual?r.text.split(marker)[0].split('\n---\n').slice(1).join('\n'):details(r))}</pre></article>
  <label>训练手记<textarea rows="5" id="agextra">${esc(r.extra)}</textarea></label>
  <div class="line">${button('save','Save locally',true)}${button('note','Open Markdown')}${r.url?'<a target="_blank" rel="noopener" href="'+esc(r.url)+'">Notion ↗</a>':''}</div>`)
 }
 function settings(){
  dialog('Settings',`
<div class="settings-title">PERSONALIZATION</div><label>Theme ${pick('theme',['System','Light','Dark'],p.theme||'System')}</label>
  <label>Accent ${pick('accent',['Violet','Green','Blue','Orange','Pink','Red','Teal','Yellow','Sand','Custom'],p.accent||'Sand')} <input type="color" data-key="custom" value="${esc(p.custom||'#9760cc')}"></label>
  <label>Season ${pick('season',['Auto','Off',...seasons],p.season||'Auto')}</label>
  <label>Motion ${pick('motion',['Smooth','Reduced'],p.motion||'Smooth')}</label>
  <label>Text ${pick('size',['Default','Large','Small'],p.size||'Default')}</label>
  <h3>布局</h3>${[['showBanner','回顾横幅'],['strength','力量变化'],['groups','运动类型'],['showMedia','训练影像']].map(([k,t])=>toggle(k,t)).join('')}
  ${button('reset','Reset layout')}<h3>USB · openGym</h3>
  <label><input type="checkbox" data-key="auto" ${p.auto!==false?'checked':''}> Check every 30s while open</label>
  <p>通过 ADB 读取已授权的单台安卓设备。未连接时仍可使用本地笔记。</p>
  <p>openGym → Obsidian · Local edits stay here.</p>
  ${button('sync','Sync now')} <small>${esc(app.status)}</small>
  <p>本地记录共 ${app.data.length} 条，待核对 ${Object.keys(app.state.pending).length} 条</p>`)
  aside.classList.add('preferences')
  const side=document.createElement('div')
  side.className='settings-nav'
  side.innerHTML=['Appearance','Workspace','Sync'].map((x,i)=>button('settinggroup:'+i,x,i===0)).join('')
  aside.prepend(side)
  let category='appearance'
  for(const node of [...aside.children].filter(x=>x!==side)){
   if(node.tagName==='H3')category=/Workspace|布局/.test(node.textContent)?'workspace':'sync'
   if(node.classList.contains('line')&&node.querySelector('h2'))continue
   node.dataset.section=category
  }
  aside.dataset.category='appearance'
  localize()
 }
 function dayList(d){
  const rows=app.data.filter(r=>covers(r,d)&&rowsMatch(r)).sort(byDate)
  dialog(d,'<div class="records">'+list(rows)+'</div>'+button('new:'+d,'＋ 新建训练',true))
 }
 function calendar(rows){
  const start=new Date(date+'T12:00:00')
  const month=date.slice(0,7)
  if(mode!=='Week')start.setDate(1)
  start.setDate(start.getDate()-(start.getDay()+6)%7)
  const slots=mode==='Week'?7:Math.ceil(((new Date(date.slice(0,7)+'-01T12:00:00').getDay()+6)%7+new Date(+date.slice(0,4),+date.slice(5,7),0).getDate())/7)*7
  const cells=[]
  for(let i=0;i<slots;i++){
   const d=iso(start)
   const items=rows.filter(r=>covers(r,d))
   const dim=!d.startsWith(month)&&mode!=='Week'
   const card=r=>{
    const memo=p.memo===false?'':(r.extra?.trim()||r.memo||'')
    const media=p.media===false?'':attachments(r)
    return `<button class="event" draggable="true" data-id="${esc(r.id)}" data-a="edit:${esc(r.id)}"><span class="grip left" draggable="true" data-edge="start" title="拖动调整开始日期"></span><b>${esc(r.title)}</b>${p.tags===false?'':tags(r)}${media.length?'<small>影像 · '+media.length+'</small>':''}${memo?'<small>'+esc(memo)+'</small>':''}<span class="grip right" draggable="true" data-edge="end" title="拖动调整结束日期"></span></button>`
   }
   const count=items.length
   const labels=[...new Set(items.flatMap(r=>r.types))]
   const hint=items.map(r=>[r.title,p.memo===false?'':(r.extra?.trim()||r.memo)].filter(Boolean).join(' · ')).join('\n')
   const flags=[p.media!==false&&items.some(r=>attachments(r).length)?'影像':'',p.memo!==false&&items.some(r=>r.extra?.trim()||r.memo)?'手记':''].filter(Boolean)
   const summary=count?`<button class="day-summary" data-a="day:${d}" title="${esc(hint)}" aria-label="${d}，${count} 条训练">
    <strong>${count} 条</strong><span class="indicators">${flags.map(t=>'<i title="'+t+'">'+icon(t==='影像'?'image':'edit')+'</i>').join('')}</span>
    <span class="labels">${p.tags!==false&&labels.length?tags({types:labels}):esc(count===1?items[0].title:'训练记录')}</span></button>`:''
   const marks=items.map(r=>`<button class="mark" draggable="true" data-id="${esc(r.id)}" data-a="edit:${esc(r.id)}" title="${esc(r.title)}" aria-label="${esc(r.title)}"></button>`).join('')
   const content=mode==='Week'?items.map(card).join(''):summary+(count?'<div class="marks">'+marks+'</div>':'')
   cells.push(`<div data-day="${d}" class="day ${dim?'dim':''} ${d===today?'today':''} ${count?'trained':''}"><div class="line"><button data-a="day:${d}" title="${d}">${start.getDate()}<span class="weekday"> · ${stamp(d,{month:'short',weekday:'short'})}</span></button><button data-a="new:${d}" aria-label="${d} 新建训练">＋</button></div>${content}</div>`)
   start.setDate(start.getDate()+1)
  }
  return `<div class="line modes"><h2>运动日历</h2><div class="cal-date">${button('calprev','上一期')}<b>${mode==='Week'?cellsDate(date):stamp(date,{year:'numeric',month:'long'})}</b>${button('calnext','下一期')}</div>${button('today','今天')}<div class="cal-tabs">${['Month','Week'].map(x=>button('mode:'+x,x,mode===x)).join('')}</div>${button('props','显示设置')}${undo?button('undo','撤销移动'):''}</div><div class="calendar ${mode}">${Array.from('一二三四五六日',t=>'<small>'+t+'</small>').join('')}${cells.join('')}</div>`
 }
 function cellsDate(d){
  const start=new Date(d+'T12:00:00')
  start.setDate(start.getDate()-(start.getDay()+6)%7)
  return iso(start)+' 起'
 }
 function toggle(k,t){return '<label>'+t+'<input type="checkbox" data-key="'+k+'" '+(p[k]!==false?'checked':'')+'></label>'}
 const rowsMatch=r=>(!filter||r.types.includes(filter))&&[r.title,r.memo,r.extra,r.date,...(r.exercises||[]).map(e=>e.name),...r.types].join(' ').toLowerCase().includes(query.toLowerCase())
 function render(){
  const season=(p.season||'Auto')==='Auto'?seasons[Math.floor(((+date.slice(5,7)+9)%12)/3)]:p.season
  const colors={Violet:'#8654c9',Green:'#258449',Blue:'#3172c1',Orange:'#b75b1a',Pink:'#b44785',Red:'#c33f47',Teal:'#007f85',Yellow:'#936b03',Sand:'#966641',Custom:p.custom||'#9760cc'}
  shell.style.setProperty('--accent',colors[p.accent]||colors.Sand)
  const hex=colors[p.accent]||colors.Sand
  const luminance=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).reduce((sum,c,i)=>sum+[.2126,.7152,.0722][i]*Math.pow((c+.055)/1.055,2.4),0)
  shell.style.setProperty('--contrast',luminance>.18?'#101015':'white')
  shell.dataset.theme=p.theme||'System'
  shell.dataset.motion=p.motion||'Smooth'
  shell.style.fontSize=({Large:17,Small:13})[p.size]+'px'
  if(!['Small','Large'].includes(p.size))shell.style.fontSize='15px'
  const symbol={Spring:'❀',Summer:'☀',Autumn:'❧',Winter:'❄'}[season]||''
  const conflicts=Object.keys(app.state.pending)
  const head=el('header')
  if(!head.children.length)head.innerHTML='<b><i></i>Aftergym</b><nav>'+pages.map(x=>button('tab:'+x,x,x===tab)).join('')+'</nav><div>'+tool('sync','sync',app.status)+tool('settings','settings','设置')+'</div>'
  head.querySelector('nav').dataset.page=tab
  for(const b of head.querySelectorAll('nav button'))b.classList.toggle('on',b.dataset.a==='tab:'+tab)
  head.querySelector('[data-a=sync]').title=app.status
  if(!shade.hidden)return
  const rows=app.data.filter(rowsMatch).sort(p.sort==='Oldest'?(a,b)=>byDate(b,a):p.sort==='Title'?(a,b)=>a.title.localeCompare(b.title):byDate)
  const month=rows.filter(r=>r.date.startsWith(date.slice(0,7)))
  const allTags=[...new Set(app.data.flatMap(r=>r.types))]
  const heading=new Date(date+'T12:00:00').toLocaleDateString('zh-CN',{month:'long',year:'numeric'})
  let html=''
  const history=el('.history')
  const top=history?.scrollTop||0
  const panelScroll=el('.panel')?.scrollTop||0
  const outerScroll=el('.split')?.scrollTop||0
  const saved=Object.fromEntries([...main.querySelectorAll('details')].map((e,i)=>[i,e.open]))
  const active=(query?rows:month).find(r=>r.id===focus)||month[0]||(query?rows[0]:null)
  focus=active?.id||''
  html='<div class="split">'+sidebar(query?rows:month,heading,allTags,season,symbol)+'<div class="panel">'+(tab==='Journal'?journal(active):insights(rows,heading))+'</div></div>'
  const imageFile=p.banner&&app.v?.getAbstractFileByPath(p.banner)
  const imageUrl=imageFile?app.v.getResourcePath(imageFile):''
  if(p.showBanner!==false&&tab==='Insights')html=html.replace('<div class="panel">','<div class="panel"><div class="review-banner" style="'+(imageUrl?'background-image:url(&quot;'+esc(imageUrl)+'&quot;)':'')+'"><span>每一次训练，都有迹可循</span>'+button('banner','设置横幅')+'</div>')
  main.innerHTML=(conflicts.length||app.warning?'<div class="warning">缺失或格式异常 '+(app.warning||0)+' 条 · 待核对 '+conflicts.map(id=>button('pending:'+id,esc(app.state.pending[id].title))).join('')+'</div>':'')+html
  if(el('.history')){
   el('.history').scrollTop=top
   el('.panel').scrollTop=lastTab===tab?panelScroll:0
  
  }
  el('.split').scrollTop=lastTab===tab?outerScroll:0
  if(lastId===focus)  for(const [i,d] of [...main.querySelectorAll('details')].entries())if(saved[i]!=null)d.open=saved[i]
  lastId=focus;lastTab=tab
  localize()
 }
 function localize(){
  const dict={'No entries':'暂无记录','No workouts':'本月没有匹配记录','Local':'本地','No media':'暂无影像','Journal':'训练','Insights':'回顾','Workouts':'训练记录','Settings':'设置','Appearance':'外观','Workspace':'布局','Sync':'同步','PERSONALIZATION':'个性化','Theme':'显示模式','Accent':'主题颜色','Season':'季节装饰','Motion':'动效','Text':'文字大小','Calendar':'日历','Summary':'汇总','Theme':'显示模式','Light':'浅色','Dark':'深色','System':'跟随系统','Orange':'橙色','Sand':'暖砂','Violet':'紫色','Green':'绿色','Blue':'蓝色','Red':'红色','Pink':'粉色','Teal':'青色','Yellow':'黄色','Custom':'自定义','Auto':'自动','Off':'关闭','Spring':'春日','Summer':'夏日','Autumn':'秋日','Winter':'冬日','Smooth':'流畅','Reduced':'减少动效','Default':'默认','Large':'大','Small':'小','Show':'显示','Fold':'折叠','Hide':'隐藏','Exercises':'动作明细','Session notes':'训练手记','Training overview':'训练回顾','Training days':'训练天数','Records':'运动记录','Logged sets':'已完成组','Recorded km':'已记录公里','Strength trend':'力量变化','Training tags':'运动类型','Month':'月视图','Week':'周视图','Year':'年视图','Properties':'显示设置','All tags':'全部标签','Set':'组次','Weight':'重量','Reps / Time':'次数／时间','Effort':'强度','Same day':'同日训练','Linked notes':'关联笔记','Open Markdown ↗':'打开笔记 ↗','Training day':'当天记录','View day ↗':'查看当天 ↗','+ Add note':'＋ 写训练手记','No exercise details':'暂无动作明细','No weighted sets in this period':'此时间段暂无重量记录','Reset layout':'恢复默认布局','Sync now':'立即同步','All':'全部','Favorites':'收藏','Videos':'视频','Training overview':'训练回顾','Title':'标题','Date':'日期','Through':'结束日期','Tags':'标签','Save locally':'保存','Today':'今天','Newest':'最新优先','Oldest':'最早优先','Open Markdown':'打开笔记','New workout':'新建记录','Create':'创建','Calendar properties':'日历显示设置','Undo move':'撤销移动','Mon':'一','Tue':'二','Wed':'三','Thu':'四','Fri':'五','Sat':'六','Sun':'日'}
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  let n
  while(n=walker.nextNode()){
   if(n.parentElement.closest('textarea,input,pre,.event,.history strong,.hero h1,.same-day strong,.records strong,.recent strong,em[data-hue],.columns:not(.stats) p'))continue
   const t=n.textContent.trim()
   if(Object.hasOwn(dict,t))n.textContent=n.textContent.replace(t,dict[t])
   else n.textContent=n.textContent.replace(/Best set · /g,'最佳组 · ').replace(/(\d+) other records/g,'另有 $1 条记录').replace(/(\d+) sets/g,'$1 组').replace(/(\d+) exercises?/g,'$1 个动作').replace(/(\d+) min/g,'$1 分钟').replace(/Check every 30s while open/g,'打开时每 30 秒检查更新').replace(/Notion · 1 blank row excluded/g,'Notion 的 1 条空白记录已排除').replace(/openGym → Obsidian · Local edits stay here./g,'openGym → Obsidian，本地整理内容独立保存。')
  }
  for(const input of root.querySelectorAll('input[placeholder]'))input.placeholder=input.id==='agsearch'?'搜索训练、动作或手记':input.placeholder==='Workout name'?'运动名称':input.placeholder
 }
 function fail(err){
  if(shade.hidden)dialog('Aftergym','')
  el('.error').textContent=err.message
 }
 root.onclick=async event=>{
  try{
   const section=event.target.closest('[data-a^="settinggroup:"]')
   if(section){
    const index=Number(section.dataset.a.split(':')[1])
    aside.dataset.category=['appearance','workspace','sync'][index]
    for(const b of aside.querySelectorAll('.settings-nav button'))b.classList.toggle('on',b===section)
    aside.scrollTop=0
    return
   }
   if(event.target.closest('[data-a="banner"]')){
    dialog('横幅设置','<label>库内图片路径<input id="agbanner" placeholder="例如：Image/训练.jpg" value="'+esc(p.banner||'')+'"></label>'+button('bannersave','保存横幅',true)+button('bannerremove','移除图片'))
    return
   }
   if(event.target.closest('[data-a="bannersave"]')){
    const path=el('#agbanner').value.trim()
    if(path&&(!/\.(png|jpe?g|webp|gif|avif)$/i.test(path)||!app.v?.getAbstractFileByPath(path)))throw Error('没有找到这张库内图片')
    p.banner=path;await app.persist();shade.hidden=true;render();return
   }
   if(event.target.closest('[data-a="bannerremove"]')){p.banner='';await app.persist();shade.hidden=true;render();return}
   const menu=event.target.closest('[data-menu]')
   if(menu){
    const box=menu.nextElementSibling
    const show=box.hidden
    const rect=menu.getBoundingClientRect()
    const bounds=(menu.closest('aside,.panel')||shell).getBoundingClientRect()
    for(const b of root.querySelectorAll('.options'))b.hidden=true
    box.hidden=!show
    if(show){
     const above=rect.top-bounds.top,below=bounds.bottom-rect.bottom
     const up=above>below
     box.style.maxHeight=Math.max(60,Math.min(260,(up?above:below)-14))+'px'
     box.style.top=up?'auto':'calc(100% + 5px)'
     box.style.bottom=up?'calc(100% + 5px)':'auto'
     box.style.left=rect.left+box.offsetWidth>bounds.right?'auto':'0'
     box.style.right=box.style.left==='auto'?'0':'auto'
     const active=box.querySelector('.chosen')
     if(active)box.scrollTop=active.offsetTop-45
    }
    return
   }
   const option=event.target.closest('[data-setting]')
   if(option){
    option.parentElement.hidden=true
    const key=option.dataset.setting,value=option.dataset.value
    option.parentElement.previousElementSibling.querySelector('b').textContent=value
    root.onchange({target:{dataset:{key},value,type:'select-one'}})
    if(key==='sort')localize()
    if(!shade.hidden&&aside.classList.contains('preferences')){
     const category=aside.dataset.category
     settings();aside.dataset.category=category;aside.querySelectorAll('.settings-nav button').forEach((b,i)=>b.classList.toggle('on',['appearance','workspace','sync'][i]===category))
    }
    return
   }
   for(const b of root.querySelectorAll('.options'))b.hidden=true
   if(event.target===shade){shade.hidden=true;render();return}
   const action=event.target.closest('[data-a]')?.dataset.a
   if(!action)return
   const a=action.split(':')[0],x=action.slice(a.length+1)
   if(a==='close'){shade.hidden=true;render();return}
   if(a==='pending'){
    if(app.data.some(r=>r.id===x))return edit(x)
    return dialog('来源更新待核对','<pre>'+esc(details(app.state.pending[x]))+'</pre><p>对应笔记缺失或格式异常，请检查训练目录。</p>')
   }
   if(a==='clear'){query=filter='';render();return}
   if(a==='calendar'){tab='Insights';p.mode=mode='Month';render();el('.review-activity').scrollIntoView({block:'start'});return app.persist()}
   if(a==='select'){
    focus=x;date=app.data.find(r=>r.id===x).date
    tab='Journal';if(!rowsMatch(app.data.find(r=>r.id===x)))filter=query=''
    render();el('.panel').scrollTop=0;return
   }
   if(a==='sync'){
    const inSettings=!shade.hidden
    await app.sync()
    if(inSettings&&!shade.hidden&&aside.classList.contains('preferences')){settings();aside.querySelector('[data-a="settinggroup:2"]').click()}
    else if(!inSettings)new Notice(app.status)
    return
   }
   if(a==='settings')return settings()
   if(a==='edit')return edit(x)
   if(a==='day')return dayList(x)
   if(a==='props')return dialog('Calendar properties','<label>排列顺序'+pick('sort',['Newest','Oldest','Title'],p.sort||'Newest')+'</label>'+toggle('tags','训练标签')+toggle('memo','训练手记（周视图显示全文）')+toggle('media','影像标记'))
   if(a==='tag'){
    const input=el('#agtypes'),values=new Set(input.value.split(/[,，]/).map(s=>s.trim()).filter(Boolean))
    if(values.has(x))values.delete(x);else values.add(x)
    input.value=[...values].join(', ')
    event.target.classList.toggle('on')
    return
   }
   if(a==='note')return await app.note(app.data.find(r=>r.id===(x||selected)))
   if(a==='save'){
    const r=app.data.find(r=>r.id===selected)
    if(!r||r.text!==editVersion)throw Error('笔记已更改，请重新打开 before saving.')
    const d=el('#agdate').value,title=el('#agtitle').value.trim()
    if(!validDate(d)||!title)throw Error('请填写日期和标题')
    const until=el('#aguntil').value||d
    const end=until===(r.until||r.date)?shift(until,r.date,d):until||d
    if(end<d)throw Error('结束日期不能早于开始日期')
    await app.change(r,{date:d,until:end,title,types:[...new Set(el('#agtypes').value.split(/[,，]/).map(t=>t.trim()).filter(Boolean))],extra:el('#agextra').value})
    date=d;focus=selected;shade.hidden=true
   }
   if(a==='add'&&!x){return dialog('New workout','<label>训练日期<input type="date" id="agnewdate" value="'+(date.slice(0,7)===today.slice(0,7)?today:date)+'"></label><input id="agnew" placeholder="运动名称">'+button('create','创建',true))}
   if(a==='add'||a==='new')return dialog('New workout','<input id="agnew" placeholder="Workout name">'+button('create:'+(x||date),'Create',true))
   if(a==='create'){
    const title=el('#agnew').value.trim()
    const when=el('#agnewdate')?.value??x;if(!title||!validDate(when))throw Error('请填写运动名称和有效日期')
    event.target.disabled=true
    date=when;filter=query='';focus=await app.add(when,title);return edit(focus)
   }
   if(a==='tab')tab=x
   if(a==='calprev'||a==='calnext'){
    const d=new Date(date+'T12:00:00'),delta=a==='calnext'?1:-1
    if(mode==='Week')d.setDate(d.getDate()+7*delta)
    else d.setMonth(d.getMonth()+delta,1)
    date=iso(d)
   }
   if(a==='mode')p.mode=mode=x
   if(a==='fold')p[x]=p[x]==='Fold'?'Show':'Fold'
   if(a==='today')date=today
   if(a==='prev'||a==='next'){
    const d=new Date(date+'T12:00:00'),delta=a==='next'?1:-1
    if(tab==='Insights'&&period==='Year')d.setFullYear(d.getFullYear()+delta,0,1)
    else if((mode==='Week'&&tab==='Journal')||(tab==='Insights'&&period==='Week'))d.setDate(d.getDate()+delta*7)
    else d.setMonth(d.getMonth()+delta,1)
    date=iso(d)
   }
   if(a==='undo'&&undo){
    const r=app.data.find(r=>r.id===undo.id)
    if(r.date!==undo.target||r.until!==undo.finish)throw Error('Date changed')
    await app.change(r,{date:undo.date,until:undo.until});if(!undo.date.startsWith(date.slice(0,7)))date=undo.date;undo=null
   }
   if(a==='reset'){for(const k of ['showBanner','strength','groups','showMedia'])p[k]=true;settings();aside.querySelector('[data-a="settinggroup:1"]').click()}
   render()
 
   await app.persist()
  }catch(e){fail(e)}
 }
 root.onchange=e=>{
  const k=e.target.dataset.key
  if(!k)return
  const v=e.target.type==='checkbox'?e.target.checked:e.target.value
  if(k==='period')period=v
  else if(k==='exercise')exercise=v
  else if(k==='month'){if(v){date=v+'-01';focus=''}}
  else if(k==='filter')filter=v==='All tags'?'':v
  else{p[k]=v;if(k==='custom'){p.accent='Custom';settings()}app.persist().catch(fail)}
  render()
  
 }
 root.onkeydown=e=>{
  if(e.key==='Escape'&&!shade.hidden)e.stopPropagation()
  if(e.key==='Escape'){
   const open=el('.options:not([hidden])')
   if(open){open.hidden=true;return}
   shade.hidden=true;render()
  }
  if(e.target.id==='agsearch'&&e.key==='Enter'){query=e.target.value.trim();render()}
 }
 root.oninput=e=>{if(e.target.id==='agsearch'&&!e.target.value){query='';render();el('#agsearch').focus()}}
 root.ondragstart=e=>{
  edge=e.target.dataset.edge;drag=e.target.closest('[data-id]')?.dataset.id||''
  if(drag)e.dataTransfer.setData('text/plain',drag)
 }
 root.ondragover=e=>{if(drag&&e.target.closest('[data-day]'))e.preventDefault()}
 root.ondragend=()=>drag=''
 root.ondrop=async e=>{
  const target=e.target.closest('[data-day]')?.dataset.day
  if(!drag||!target)return
  e.preventDefault()
  const r=app.data.find(r=>r.id===drag)
  drag=''
  if(!r)return
  const oldEnd=r.until||r.date
  const start=edge==='end'?r.date:target
  const finish=edge==='start'?oldEnd:edge==='end'?target:shift(oldEnd,r.date,target)
  if(start>finish)return fail(Error('结束日期不能早于开始日期'))
  try{const previous={id:r.id,date:r.date,until:oldEnd,target:start,finish}
   await app.change(r,{date:start,until:finish});if(!target.startsWith(date.slice(0,7)))date=target;undo=previous;render()}catch(err){fail(err)}
 }
 let editVersion,edge
 render()
 return render
}