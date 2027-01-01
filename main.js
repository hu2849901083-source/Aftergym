function english(p){
 return p.language==='English'||(!p.language||p.language==='Auto')&&!/^zh/i.test(globalThis.document?.documentElement.lang||globalThis.navigator?.language||'zh')
}
const enMessages={
 '上一期':'Previous','下一期':'Next','新建记录':'New workout','收起训练记录':'Collapse workouts','展开训练记录':'Show workouts','已完成':'Completed','未完成':'Incomplete','运动日历':'Workout calendar','训练详情':'Workout details','编辑':'Edit','编辑训练':'Edit workout','来源日期':'Source date','来源更新待核对':'Review source changes','训练手记':'Session notes','取消':'Cancel','训练影像':'Media','关联笔记':'Linked notes','＋ 写训练手记':'+ Add note','动作明细已在本地修改，请打开笔记查看。':'Exercise details were edited locally. Open the note to review them.','编辑手记，插入 ![[照片.jpg]] 即可显示库内影像。':'Embed ![[photo.jpg]] in your notes to display vault media.',
 '外观':'Appearance','横幅':'Banner','布局':'Layout','同步':'Sync','设置':'Settings','显示模式':'Theme','文字大小':'Text size','界面动效':'Motion','主题颜色':'Accent','自定义':'Custom','自定义颜色':'Custom color','暖砂':'Sand','粉色':'Pink','橙色':'Orange','红色':'Red','黄色':'Yellow','绿色':'Green','青色':'Teal','蓝色':'Blue','紫色':'Violet','显示回顾横幅':'Show banner','横幅文字':'Caption','留空可隐藏文字':'Leave blank to hide','库内图片':'Vault image','选择图片或输入库内路径':'Select an image or enter a vault path','恢复默认文字':'Reset caption','移除图片':'Remove image','显示训练影像':'Show media','恢复横幅、训练影像和左侧记录的显示。':'Show the banner, media and workout list again.','恢复默认布局':'Reset layout','同步来源':'Source','立即同步':'Sync now','每 30 秒检查更新':'Check every 30 seconds','本地记录':'Local workouts','读取 OneDrive / Aftergym / openGym 内最新备份。请在手机开启仅上传。 本地手记不会回传。':'Read the latest backup in OneDrive / Aftergym / openGym. Use upload only on Android. Notes stay local.','通过 ADB 读取已授权的安卓设备。 本地手记不会回传。':'Read one authorized Android device via ADB. Notes stay local.',
 '＋ 新建训练':'+ New workout','拖动调整开始日期':'Drag to change start date','拖动调整结束日期':'Drag to change end date','影像':'Media','手记':'Notes','训练记录':'Workouts','今天':'Today','显示设置':'Display','撤销移动':'Undo move','排列顺序':'Sort by','训练标签':'Tags','训练手记（周视图显示全文）':'Notes in week view','影像背景与标记':'Media covers and indicators','训练日期':'Workout date','运动名称':'Workout name','创建':'Create','对应笔记缺失或格式异常，请检查训练目录。':'Missing or invalid note. Check the workouts folder.',
 '一点不剩，做到力竭':'No reps left. Reached failure.','也许还能再做半次':'Maybe half a rep left','还能再做一次':'One rep left','还能再做两次':'Two reps left','还能再做三次':'Three reps left','轻松，热身区间':'Easy, warm-up effort',
 '一':'Mon','二':'Tue','三':'Wed','四':'Thu','五':'Fri','六':'Sat','日':'Sun',
 '请检查 ADB、USB 授权和设备数量':'Check ADB and connect one authorized device','未找到 openGym 备份':'No openGym backup found','请检查 OneDrive / Aftergym / openGym 文件夹':'Check the OneDrive / Aftergym / openGym folder','备份格式或大小异常':'Invalid backup format or size','备份正在传输，稍后重试':'Backup in progress. Try again later.','备份尚不完整，未导入':'Incomplete backup. Import skipped.','训练记录缺失或重复，未导入':'Missing or duplicate workouts. Import skipped.','没有匹配到本机训练，请核对手机账号':'No matching workouts. Check your profile.','备份缺少有效时间，未导入':'Missing backup timestamp. Import skipped.','已拦截旧备份，保留当前训练':'Older backup skipped. Current workouts retained.','相同时间的备份内容不同，请重新备份':'Conflicting snapshots. Create a fresh backup.','读取或写入失败，请检查文件同步状态':'Read or write failed. Check file sync.','笔记已更改，请重新打开后编辑。':'Note changed. Reopen before editing.','未能创建记录，请检查训练目录':'Cannot create workout. Check the workouts folder.','请填写日期和标题':'Enter a date and title','结束日期不能早于开始日期':'End date must not precede start date','请填写运动名称和有效日期':'Enter a workout name and valid date','未找到这张库内图片，已保留原图。':'Image not found. Previous image retained.','笔记已更改，请重新打开 before saving.':'Note changed. Reopen before saving.'
}
function translate(value,p){
 if(!english(p)||!value)return value
 const key=String(value).trim()
 if(Object.hasOwn(enMessages,key))return value.replace(key,enMessages[key])
 if(!/[\u3400-\u9fff]/.test(key))return value
 return value.replace(/^(\d+) 月$/,(_,m)=>new Date(2020,m-1,1).toLocaleDateString('en-US',{month:'long'}))
 .replace(/(\d{4})年/g,'$1').replace('等待手机上传 openGym 备份','Waiting for an openGym backup').replace('已是最新','Up to date').replace('已选择','Selected').replace('来源日期','Source date').replace('缺失或格式异常','Missing or invalid').replace('待核对','Pending').replace('影像 ·','Media ·').replace(' 新建训练',' New workout').replace('，',', ').replace(/^共 /,'').replace(/(\d+) 条(?:训练)?/g,(_,n)=>n+(n==='1'?' workout':' workouts')).replace(/ 起$/,' onward').replace(/预计还能做 (.+) 次/,'About $1 reps left')
}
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
function cloudFolder(){
 const path=require('path')
 return path.join(require('process').env.OneDriveConsumer||path.join(require('os').homedir(),'OneDrive'),'Aftergym','openGym')
}
function sourceFor(p){
 return p.sourceMode||(require('fs').existsSync(cloudFolder())?'OneDrive':'USB')
}
async function readCloud(folder){
 const fs=require('fs').promises,path=require('path')
 const files=await fs.readdir(folder).catch(()=>{throw Error('请检查 OneDrive / Aftergym / openGym 文件夹')})
 const name=files.filter(n=>/^opengym-backup-\d{4}-\d{2}-\d{2}\.json$/i.test(n)&&validDate(n.slice(15,25))).sort().pop()
 if(!name)throw Error('OneDrive · 等待手机上传 openGym 备份')
 const file=path.join(folder,name)
 const stat=await fs.stat(file)
 if(!stat.isFile()||stat.size>64000000)throw Error('备份格式或大小异常')
 const raw=await fs.readFile(file,'utf8')
 await new Promise(resolve=>setTimeout(resolve,550))
 const after=await fs.stat(file)
 if(stat.size!==after.size||stat.mtimeMs!==after.mtimeMs)throw Error('备份正在传输，稍后重试')
 try{return JSON.parse(raw.replace(/^\uFEFF/,''))}catch{throw Error('备份尚不完整，未导入')}
}
function validateSnapshot(json,rows,state){
 const ids=new Set(rows.map(r=>r.id))
 if(!rows.length||ids.size!==rows.length||rows.some(r=>r.exercises.some(e=>!Array.isArray(e.sets))))throw Error('训练记录缺失或重复，未导入')
 const known=Object.values(state.base).filter(r=>r.source==='openGym')
 if(known.length&&!known.some(r=>ids.has(r.id)))throw Error('没有匹配到本机训练，请核对手机账号')
 const stamp=json._ts
 if(!Number.isSafeInteger(stamp)||stamp<=0)throw Error('备份缺少有效时间，未导入')
 if(stamp<Math.max(state.gymStamp||0,...known.map(r=>Number(r.end)||0)))throw Error('已拦截旧备份，保留当前训练')
 if(stamp===state.gymStamp&&rows.some(r=>JSON.stringify(state.pending[r.id]||state.base[r.id])!==JSON.stringify(r)))throw Error('相同时间的备份内容不同，请重新备份')
 return stamp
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
  this.register(this.renderApp.dispose)
  this.registerDomEvent(host.ownerDocument,'click',event=>{
   if(!event.composedPath().includes(host))this.renderApp.closeDialog()
  },true)
  await this.owner.refresh()
 }
}
module.exports=class Aftergym extends Plugin{
 async onload(){
  this.v=this.app.vault
  this.state=await this.loadData()||{base:{},prefs:{},pending:{}}
  this.prefs=this.state.prefs
  if(!this.prefs.sourceMode&&sourceFor(this.prefs)==='OneDrive')this.prefs.sourceMode='OneDrive'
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
  this.addCommand({id:'open',name:english(this.prefs)?'Open Aftergym':'打开 Aftergym',callback:()=>this.open()})
  this.addCommand({id:'sync',name:english(this.prefs)?'Sync openGym workouts':'同步 openGym 训练',callback:()=>this.sync()})
  this.registerInterval(window.setInterval(()=>{if(this.prefs.auto!==false&&(sourceFor(this.prefs)==='OneDrive'||this.leaves().length))this.sync()},30000))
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
   const source=sourceFor(this.prefs)
   const json=source==='OneDrive'?await readCloud(cloudFolder()):await backup()
   const rows=fromGym(json,this.seed.map)
   const stamp=validateSnapshot(json,rows,this.state)
   if(stamp===this.state.gymStamp){this.status=source+' · 已是最新 · '+rows.length+' 条';return}
   await this.merge(rows)
   this.state.gymStamp=stamp
   try{await this.persist()}catch(e){delete this.state.gymStamp;throw e}
   const missing=Object.values(this.state.base).filter(r=>r.source==='openGym'&&!rows.some(x=>x.id===r.id))
   this.status=source+' · '+rows.length+' · '+new Date().toLocaleTimeString()+(missing.length?' · '+missing.length+' retained':'')
  }catch(e){this.status=e.code?'读取或写入失败，请检查文件同步状态':e.message.slice(0,90)}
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
   const label=leaf.view.surface?.querySelector('.sync-status')
   if(label)label.textContent=translate(this.status,this.prefs)
   if(same&&status&&this.lastPending===conflicts)status.title=translate(this.status,this.prefs)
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
 let date=today,mode=['Week','Year'].includes(p.mode)?p.mode:'Month',filter='',query='',selected='',drag='',undo=null
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const arrow='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
 const button=(a,label,active=false)=>{
  const name={calprev:'上一期',calnext:'下一期',prev:'上一期',next:'下一期'}[a]
  return '<button data-a="'+esc(a)+'" class="'+(active?'on':'')+'" '+(name?'aria-label="'+name+'"':'')+'>'+(name?arrow:label)+'</button>'
 }
 const pick=(key,values,current)=>'<div class="choice"><button type="button" data-menu="'+esc(key)+'">'+"<b>"+esc(current||values[0])+"</b>"+'<span>' +arrow+'</span></button><div class="options" hidden>'+values.map(v=>'<button data-value="'+esc(v)+'" data-setting="'+esc(key)+'" aria-pressed="'+(v===current)+'" class="'+(v===current?'chosen':'')+'">'+esc(v)+'</button>').join('')+'</div></div>'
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
 const list=items=>items.map(r=>button('select:'+r.id,`${exerciseMark}<strong>${esc(r.title)}</strong><span>${tags(r)}</span><small>${subtitle(r)}</small>${r.manual?' • Markdown':''}`)).join('')||'<p>No entries</p>'
 const stamp=(d,options)=>new Date(d+'T12:00:00').toLocaleDateString(english(p)?'en-US':'zh-CN',options)
 const pretty=d=>stamp(d,{weekday:'long',year:'numeric',month:'long',day:'numeric'})
 const icon=(name)=>{
  const paths={
   sidebar:'M3 4h18v16H3ZM9 4v16M16 9l-3 3 3 3',
   calendar:'M4 5h16v16H4Z M4 10h16 M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2',
   settings:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
   sync:'M7 18H6a5 5 0 0 1-1-10 7 7 0 0 1 13 1 5 5 0 0 1 0 10h-2M12 10v10m-3-3 3 3 3-3',
   edit:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4',
   image:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M16 8h1',
   add:'M4 12h16M12 4v16'
  }
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
 }
 const tool=(action,name,label)=>'<button data-a="'+action+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon(name)+'</button>'
 const exerciseMark='<svg class="exercise-mark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path opacity=".46" d="M4 17l2-5"/><path opacity=".74" d="M10 17l4-10"/><path d="M16 17l5-13"/></svg>'
 const rirLabels={0:'一点不剩，做到力竭',0.5:'也许还能再做半次',1:'还能再做一次',2:'还能再做两次',3:'还能再做三次',4:'轻松，热身区间'}
 function effort(s){
  if(s.rir==null)return s.rpe==null?'—':'RPE '+esc(s.rpe)
  const n=Number(s.rir),hint=rirLabels[n]??('预计还能做 '+n+' 次')
  return '<span class="rir" tabindex="0" data-hint="'+esc(hint)+'" aria-label="RIR '+esc(s.rir)+'，'+esc(hint)+'">RIR '+esc(s.rir)+'</span>'
 }
 const frameCache=new Map()
 function videoFrame(url){
  if(frameCache.has(url))return frameCache.get(url)
  const task=new Promise(resolve=>{
   const video=document.createElement('video')
   video.muted=true
   video.preload='auto'
   const timer=setTimeout(()=>finish(null),10000)
   function finish(frame){
    clearTimeout(timer)
    video.onseeked=video.onloadedmetadata=video.onerror=null
    video.removeAttribute('src')
    video.load()
    resolve(frame)
   }
   video.onerror=()=>finish(null)
   video.onloadedmetadata=()=>{
    video.currentTime=Number.isFinite(video.duration)?Math.min(1,video.duration/3):0.1
   }
   video.onseeked=()=>{
    const canvas=document.createElement('canvas')
    const scale=Math.min(1,560/Math.max(video.videoWidth,video.videoHeight))
    canvas.width=Math.round(video.videoWidth*scale)
    canvas.height=Math.round(video.videoHeight*scale)
    try{
     canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height)
     finish(canvas)
    }catch{finish(null)}
   }
   video.src=url
  })
  if(frameCache.size>=32)frameCache.delete(frameCache.keys().next().value)
  frameCache.set(url,task)
  task.then(frame=>{if(!frame&&frameCache.get(url)===task)frameCache.delete(url)})
  return task
 }
 async function paintCover(cell,files){
  for(const file of files){
   if(!cell.isConnected)return
   let cover
   if(file.video){
    const frame=await videoFrame(file.url)
    if(!frame)continue
    cover=document.createElement('canvas')
    cover.width=frame.width
    cover.height=frame.height
    cover.getContext('2d').drawImage(frame,0,0)
   }else{
    cover=new Image()
    cover.src=file.url
    try{await cover.decode()}catch{continue}
   }
   if(!cell.isConnected)return
   cover.className='day-cover'
   cover.setAttribute('aria-hidden','true')
   cell.prepend(cover)
   cell.classList.add('has-cover')
   break
  }
 }
 function paintCalendar(rows){
  if(p.media===false||p.showMedia===false)return
  const queue=[]
  for(const cell of main.querySelectorAll('.day.trained')){
   const files=rows.filter(r=>covers(r,cell.dataset.day)).flatMap(attachments).filter(f=>f.url)
   if(files.length)queue.push([cell,files.sort((a,b)=>Number(a.video)-Number(b.video))])
  }
  async function next(){
   while(queue.length)await paintCover(...queue.shift())
  }
  next();next()
 }
 let slide,closing=false
 // Refraction is applied to the backdrop only. Text and hit targets stay stationary.
 const glassSelector='aside,.options,.review-banner span,.metrics>div'
 const doc=root.ownerDocument,win=doc.defaultView
 const glassDefaults={glassOpacity:76,glassBlur:16,glassDepth:30}
 const glassValue=k=>Number.isFinite(p[k])?p[k]:glassDefaults[k]
 // Scroll events do not bubble. Capture once for all current and future panes.
 const scrollTimers=new Map()
 const restoredScroll=new WeakMap()
 function updateEdge(node){
  if(!node.matches?.('.panel,.split,aside'))return
  const amount=Math.max(0,Math.min(1,node.scrollTop/32))
  if(node===aside){
   node.style.setProperty('--bar-opacity',String(amount*amount*(3-2*amount)))
  }else node.style.setProperty('--edge-opacity',String(amount))
 }
 function restoreScroll(node,top){
  if(node.scrollTop===top)return
  node.scrollTop=top
  updateEdge(node)
  restoredScroll.set(node,node.scrollTop)
 }
 function revealScrollbar(event){
  const node=event.target
  updateEdge(node)
  const restored=restoredScroll.get(node)
  restoredScroll.delete(node)
  if(restored===node.scrollTop||!node.classList)return
  win.clearTimeout(scrollTimers.get(node))
  node.classList.add('ag-scrolling')
  scrollTimers.set(node,win.setTimeout(()=>{
   node.classList.remove('ag-scrolling')
   scrollTimers.delete(node)
  },2000))
 }
 shell.addEventListener('scroll',revealScrollbar,true)
 const svgNS='http://www.w3.org/2000/svg'
 const svgPart=(parent,name,attrs)=>{
  const node=doc.createElementNS(svgNS,name)
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value)
  parent.append(node)
  return node
 }
 const defs=svgPart(svgPart(shell,'svg',{width:0,height:0,'aria-hidden':true,style:'position:absolute'}),'defs',{})
 const lenses=new Map()
 const prefix='ag-lens-'+win.crypto.randomUUID()
 function lens(node,slot){
  const w=node.offsetWidth,h=node.offsetHeight
  if(!w||!h||w*h>1100000){node.style.removeProperty('--lens');return}
  const radius=Math.min(parseFloat(win.getComputedStyle(node).borderRadius)||16,w/2,h/2)
  const id=prefix+'-'+slot
  let entry=lenses.get(slot)
  if(!entry){
   const filter=svgPart(defs,'filter',{id,x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB'})
   const image=svgPart(filter,'feImage',{result:'map',preserveAspectRatio:'none'})
   const warp=svgPart(filter,'feDisplacementMap',{in:'SourceGraphic',in2:'map',xChannelSelector:'R',yChannelSelector:'G'})
   entry={image,warp}
   lenses.set(slot,entry)
  }
  const key=[w,h,radius].join('-')
  if(entry.key!==key){
   const canvas=doc.createElement('canvas')
   const ratio=Math.min(1,440/Math.max(w,h))
   const W=canvas.width=Math.ceil(w*ratio),H=canvas.height=Math.ceil(h*ratio)
   const ctx=canvas.getContext('2d')
   if(!ctx)return
   const pixels=ctx.createImageData(W,H),edge=Math.min(14,radius*.85)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const dx=((x+.5)/W-.5)*w,dy=((y+.5)/H-.5)*h
    const a=Math.abs(dx)-w/2+radius,b=Math.abs(dy)-h/2+radius
    const nx=Math.max(a,0),ny=Math.max(b,0),len=Math.sqrt(nx*nx+ny*ny)
    const depth=radius-len
    const lift=len&&depth<edge?Math.pow(1-Math.max(0,depth)/edge,2)*124/len:0
    const i=(y*W+x)*4
    pixels.data[i]=128-Math.sign(dx)*nx*lift
    pixels.data[i+1]=128-Math.sign(dy)*ny*lift
    pixels.data[i+3]=255
   }
   ctx.putImageData(pixels,0,0)
   entry.image.setAttribute('href',canvas.toDataURL())
   entry.key=key
  }
  entry.warp.setAttribute('scale',String(glassValue('glassDepth')*.6))
  node.style.setProperty('--lens','url("#'+id+'")')
 }
 const transparency=win.matchMedia('(prefers-reduced-transparency: reduce)')
 function refreshLenses(){
  if(shell.dataset.material!=='Liquid'||!glassValue('glassDepth')||transparency.matches)return
  for(const [slot,selector] of Object.entries({caption:'.panel .review-banner span',sheet:'.shade:not([hidden]) aside',menu:'.options:not([hidden])',sample:'.banner-preview span'})){
   const node=el(selector)
   if(node)lens(node,slot)
  }
 }
 let frame=0,lit=null
 function releaseLight(){
  if(lit){
   for(const key of ['--lit-x','--lit-y'])lit.style.removeProperty(key)
   lit=null
  }
 }
 function applyGlass(){
  releaseLight()
  shell.dataset.material=shell.dataset.glassFallback&&(!p.material||p.material==='Liquid')?'Frosted':p.material||'Liquid'
  shell.style.setProperty('--glass-weight',glassValue('glassOpacity')+'%')
  shell.style.setProperty('--glass-blur',glassValue('glassBlur')+'px')
  shell.dataset.refract=glassValue('glassDepth')?'on':'off'
  scheduleGlass()
 }
 function scheduleGlass(){
  if(frame)return
  frame=win.requestAnimationFrame(()=>{frame=0;if(root.isConnected)refreshLenses()})
 }
 const glassObserver=new win.ResizeObserver(scheduleGlass)
 glassObserver.observe(shell)
 glassObserver.observe(aside)
 let pointerFrame=0,slowFrames=0
 shell.addEventListener('pointermove',event=>{
  if(shell.dataset.material!=='Liquid'||!motionEnabled()||event.pointerType==='touch'||transparency.matches)return releaseLight()
  const target=event.target.closest(glassSelector)
  if(target!==lit)releaseLight()
  if(!target||pointerFrame)return
  lit=target
  const started=win.performance.now()
  pointerFrame=win.requestAnimationFrame(()=>{
   const delay=win.performance.now()-started
   slowFrames=delay>48?slowFrames+1:Math.max(0,slowFrames-1)
   if(slowFrames>=6){
    releaseLight()
    shell.dataset.material='Frosted'
    shell.dataset.glassFallback='true'
   }
   pointerFrame=0
   if(lit!==target)return
   const rect=target.getBoundingClientRect()
   const x=event.clientX-rect.left,y=event.clientY-rect.top
   if(p.glassLight!==false){
    target.style.setProperty('--lit-x',x+'px')
    target.style.setProperty('--lit-y',y+'px')
   }
  })
 })
 shell.addEventListener('pointerleave',releaseLight)
 render.dispose=()=>{
  shell.removeEventListener('scroll',revealScrollbar,true)
  for(const timer of scrollTimers.values())win.clearTimeout(timer)
  scrollTimers.clear()
  glassObserver.disconnect();win.cancelAnimationFrame(frame);win.cancelAnimationFrame(pointerFrame)}
 function glassControls(){
  const labels=english(p)?['Opacity','Blur','Refraction','Moving highlights']:['玻璃不透明度','背景模糊','边缘折射','动态高光']
  const range=(key,index,min,max,unit)=>'<label class="glass-control">'+labels[index]+'<input type="range" min="'+min+'" max="'+max+'" data-key="'+key+'" value="'+glassValue(key)+'"><output>'+glassValue(key)+unit+'</output></label>'
  return '<div class="pref-group glass-controls">'+range('glassOpacity',0,55,95,'%')+range('glassBlur',1,4,32,'px')+range('glassDepth',2,0,60,'%')+toggle('glassLight',labels[3])+'</div>'
 }
 function motionEnabled(){
  return p.motion!=='Reduced'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches
 }
 function enableMomentum(list){
  let frame=0,velocity=0,position=0,last=0
  function stop(){
   cancelAnimationFrame(frame)
   frame=velocity=0
  }
  function step(now){
   if(!list.isConnected||!shade.hidden||!motionEnabled())return stop()
   const dt=Math.min(50,Math.max(1,now-last))
   last=now
   const drag=Math.exp(-dt/145)
   position+=velocity*145*(1-drag)
   velocity*=drag
   list.scrollTop=position
   if(position<=0||position>=list.scrollHeight-list.clientHeight||Math.abs(velocity)<0.004)return stop()
   frame=requestAnimationFrame(step)
  }
  list.addEventListener('wheel',event=>{
   if(event.ctrlKey||event.shiftKey||!event.cancelable||!motionEnabled()||Math.abs(event.deltaX)>Math.abs(event.deltaY))return
   const delta=event.deltaY*(event.deltaMode===1?32:event.deltaMode===2?list.clientHeight:1)
   const limit=list.scrollHeight-list.clientHeight
   if(!delta||limit<=0)return
   if(delta*velocity<0)stop()
   if(delta<0?list.scrollTop<=0:list.scrollTop>=limit)return stop()
   event.preventDefault()
   const impulse=delta*(0.85+Math.min(0.45,Math.abs(delta)/320))/145
   velocity=Math.max(-4,Math.min(4,velocity+impulse))
   if(!frame){
    position=list.scrollTop
    last=performance.now()
    frame=requestAnimationFrame(step)
   }
  },{passive:false})
  list.addEventListener('pointerdown',stop)
  list.addEventListener('keydown',stop)
 }
 function alignDrawer(){
  const top=el('.split').getBoundingClientRect().top-shell.getBoundingClientRect().top
  shade.style.setProperty('--drawer-top',top+'px')
 }
 function closeDialog(){
  if(closing||shade.hidden)return
  const finish=()=>{
   closing=false
   shade.hidden=true
   aside.replaceChildren()
   render()
  }
  if(!shade.classList.contains('drawer')||!motionEnabled())return finish()
  closing=true
  const from=getComputedStyle(aside).transform
  slide?.cancel()
  slide=aside.animate([{transform:from},{transform:'translateX(calc(100% + 24px))'}],{duration:245,easing:'cubic-bezier(.4,0,.85,.65)',fill:'forwards'})
  slide.onfinish=()=>{slide.cancel();finish()}
 }
 function attachments(r){
  const files=[]
  for(const m of (r.extra||'').matchAll(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]|!\[[^\]]*\]\(([^)]+)\)/g)){
   let path=m[1]||m[2].replace(/^<|>$/g,'')
   if(/^[a-z]+:/i.test(path))continue
   if(!m[1])try{path=decodeURIComponent(path)}catch{continue}
   const file=app.app?.metadataCache.getFirstLinkpathDest(path,r.file.path)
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
 function sidebar(rows,heading,allTags){
  let html='',month=''
  for(const r of rows){
   const k=r.date.slice(0,7)
   if(k!==month){month=k;html+='<h4>'+stamp(r.date,{month:'long',year:'numeric'})+'</h4>'}
   html+=button('select:'+r.id,`<time><b>${r.date.slice(-2)}</b>${stamp(r.date,{weekday:'short'})}</time>${exerciseMark}<span><strong>${esc(r.title)}</strong><small>${subtitle(r)}</small></span>`)
  }
  return `<div class="library"><div class="line"><h2>Workouts</h2>${tool('calendar','calendar','运动日历')}${tool('add','add','新建记录')}${tool('library','sidebar','收起训练记录')}</div><input type="search" id="agsearch" placeholder="Search workouts ↵" value="${esc(query)}"><div class="line">${pick('filter',['All tags',...allTags],filter||'All tags')}${pick('month',Array.from({length:36},(_,i)=>{const d=new Date(+date.slice(0,4)-1,0,1);d.setMonth(i);return iso(d).slice(0,7)}),date.slice(0,7))}</div><div class="history">${html||'No workouts'}</div></div>`
 }
 function previewDetails(text){
  return esc(text).replace(/^- ([✓○]) *(.*)$/gm,(_,state,line)=>
   '<span class="set-preview'+(state==='✓'?' completed':'')+'" aria-label="'+(state==='✓'?'已完成':'未完成')+'">- '+line+'</span>')
 }
 function recordDetails(r){
  const items=r.exercises||[]
  const duration=r.end&&typeof r.start==='number'?Math.round((r.end-r.start)/60000)+' min':''
  const info=[duration,items.length?items.length+(items.length===1?' exercise':' exercises'):'',items.length?done(r)+' sets':'',r.km?r.km+' km':'',r.source].filter(Boolean)
  const related=app.data.filter(x=>covers(x,r.date)&&x.id!==r.id&&rowsMatch(x)).sort(byDate)
  const sameDay=related.map(x=>button('select:'+x.id,exerciseMark+'<strong>'+esc(x.title)+'</strong><small>'+subtitle(x)+'</small>'+arrow)).join('')
  const sets=items.map((e,i)=>`<details ${i?'':'open'}><summary>${exerciseMark}<b>${esc(e.name)}</b><small>${e.sets.filter(s=>s.done).length} sets</small></summary><table><thead><tr><th>Set</th><th>Weight</th><th>Reps / Time</th><th>Effort</th></tr></thead><tbody>${e.sets.map((s,j)=>`<tr><td>${s.done?'':'○ '}${j+1}</td><td>${s.w?esc(s.w+' '+r.unit):'—'}</td><td>${esc(s.min!=null?s.min+' min':s.r??'—')}</td><td>${effort(s)}</td></tr>`).join('')}</tbody></table>${esc(e.note)}</details>`).join('')
  return `<div class="hero"><div>${pretty(r.date)}<h1>${esc(r.title)}</h1>${info.map(esc).join('　 ·　 ')}</div><div class="day-context"><small>Training day</small><b>${related.length} other records</b>${button("day:"+r.date,"View day ↗")}</div></div>
  <div class="columns"><section><h2>Exercises</h2>${sets||'<p>'+esc(r.memo||'No exercise details')+'</p>'}${r.manual?'<p>动作明细已在本地修改，请打开笔记查看。</p>':''}${sameDay?'<div class="same-day"><h3>Same day</h3>'+sameDay+'</div>':''}</section>
  <section><h2>Session notes</h2>
  ${r.feel?'<em class="rose">'+esc(r.feel)+'</em>':''}${tags(r)}
  <p>${esc([items.length?r.memo:'',r.extra].filter(Boolean).join('\n'))||button('edit:'+r.id,'＋ 写训练手记')}</p>
  <div class="media-wrap" ${p.showMedia===false?"hidden":""}><h3>训练影像</h3><div class="session-media">${app.data.filter(x=>x.date===r.date).flatMap(attachments).map(x=>picture(x,true)).join("")||"<p>编辑手记，插入 ![[照片.jpg]] 即可显示库内影像。</p>"}</div></div><h3>关联笔记</h3>${button('note:'+r.id,'Open Markdown ↗')} ${/^https?:\/\//i.test(r.url||'')?'<a href="'+esc(r.url)+'" target="_blank">Notion ↗</a>':''}</section></div>`
 }
 function insights(rows,heading){
  const anchor=new Date(date+'T12:00:00')
  anchor.setDate(anchor.getDate()-(anchor.getDay()+6)%7)
  const monday=iso(anchor)
  anchor.setDate(anchor.getDate()+6)
  const weekEnd=iso(anchor)
  const subset=rows.filter(r=>mode==='Week'?r.date>=monday&&r.date<=weekEnd:r.date.startsWith(date.slice(0,mode==='Month'?7:4)))
  return `<div class="line"><h1>Training overview</h1></div><p class="period">${mode==='Week'?monday+' – '+weekEnd:mode==='Year'?date.slice(0,4)+'年':heading} ${button('prev','‹')}${button('next','›')}</p>
  <div class="metrics">${[[new Set(subset.map(r=>r.date)).size,'Training days'],[subset.length,'Records'],[subset.reduce((s,r)=>s+done(r),0),'Logged sets'],[subset.reduce((s,r)=>s+(r.km||0),0).toFixed(2),'Recorded km']].map(([n,t])=>'<div>'+t+'<b>'+n+'</b></div>').join('')}</div>
  <div class="columns stats">
   <section class="review-activity">
    ${calendar(rows)}

   </section>
  </div>`
 }
 function showRecord(id){
  const r=app.data.find(x=>x.id===id)
  if(!r)return
  dialog('训练详情',recordDetails(r),button('edit:'+id,'编辑',true))
 }
 function dialog(title,body,actions=null){
  const opening=actions!==null&&(shade.hidden||!shade.classList.contains('drawer'))
  if(closing){slide.cancel();closing=false}
  shade.classList.toggle('drawer',actions!==null)
  aside.classList.remove('preferences')
  aside.classList.toggle('compact',actions===null&&(title==='Calendar properties'||title==='New workout'))
  aside.dataset.category=''
  aside.innerHTML='<div class="line"><h2>'+esc(title)+'</h2>'+(actions||'')+'</div>'+body+'<p class="error"></p>'
  shade.hidden=false
  scheduleGlass()
  if(opening){
   alignDrawer()
   if(motionEnabled())slide=aside.animate([{transform:'translateX(calc(100% + 24px))'},{transform:'translateX(0)'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'})
  }
  localize()
  restoreScroll(aside,0)
  if(actions!==null)aside.querySelector('button').focus({preventScroll:true})
 }
 function edit(id){
  selected=id
  const r=app.data.find(x=>x.id===id)
  if(!r)return
  editVersion=r.text
  const pending=app.state.pending[id]
  dialog('编辑训练',`<small>${subtitle(r)} · 来源日期 ${esc(app.state.base[id].date)}</small>
  ${pending?'<article>来源更新待核对<pre>'+previewDetails(details(pending))+'</pre></article>':''}
  <label>Title<input id="agtitle" value="${esc(r.title)}"></label>
  <div class="line"><label>Date<input type="date" id="agdate" value="${r.date}"></label><label>Through<input type="date" id="aguntil" value="${r.until||r.date}"></label><label>Tags<input id="agtypes" value="${esc(r.types.join(', '))}"></label></div>
  <div>${[...new Set(app.data.flatMap(x=>x.types))].map(t=>button('tag:'+t,esc(t),r.types.includes(t))).join('')}</div>
  <article><pre>${previewDetails(r.manual?r.text.split(marker)[0].split('\n---\n').slice(1).join('\n'):details(r)).replace(/\bRIR (\d+(?:\.\d+)?)/g,(_,rir)=>effort({rir}))}</pre></article>
  <label>训练手记<textarea rows="5" id="agextra">${esc(r.extra)}</textarea></label>
  <div class="line">${button('save','Save locally',true)}${button('note','Open Markdown')}${/^https?:\/\//i.test(r.url||'')?'<a target="_blank" rel="noopener" href="'+esc(r.url)+'">Notion ↗</a>':''}</div>`,button('select:'+id,'取消'))
 }
  const colors={Violet:'#8654c9',Green:'#258449',Blue:'#3172c1',Orange:'#b75b1a',Pink:'#b44785',Red:'#c33f47',Teal:'#007f85',Yellow:'#936b03',Sand:'#966641'}
 const defaultCaption=()=>english(p)?'Every workout tells a story':'每一次训练，都有迹可循'
 const isPicture=path=>/\.(png|jpe?g|webp|gif|avif)$/i.test(path)
 function decorateBanner(node,path,caption){
  const file=path&&app.v?.getAbstractFileByPath(path)
  node.classList.toggle('placeholder',!file)
  node.style.backgroundImage=file?'url('+JSON.stringify(app.v.getResourcePath(file))+')':''
  const span=node.querySelector('span')
  span.textContent=caption
  span.hidden=!caption.trim()
 }
 function updateBanner(){
  const path=el('#agbanner').value.trim(),caption=el('#agcaption').value
  const valid=!path||(isPicture(path)&&!!app.v?.getAbstractFileByPath(path))
  el('.banner-error').textContent=valid?'':translate('未找到这张库内图片，已保留原图。',p)
  const next=valid?path:p.banner
  decorateBanner(el('.banner-preview'),next,caption)
  if(p.banner===next&&p.bannerText===caption)return
  p.banner=next;p.bannerText=caption
  app.persist().catch(fail)
 }
 function settings(page='appearance'){
  const tabs={appearance:'外观',banner:'横幅',layout:'布局',sync:'同步'}
  const select=(key,label,values,initial)=>'<div class="pref-row"><span>'+label+'</span>'+pick(key,values,p[key]||initial)+'</div>'
  const palette={Sand:'暖砂',Pink:'粉色',Orange:'橙色',Red:'红色',Yellow:'黄色',Green:'绿色',Teal:'青色',Blue:'蓝色',Violet:'紫色'}
  const swatches=Object.entries(palette).map(([key,label])=>'<button data-a="accent:'+key+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+((p.accent||'Sand')===key)+'" style="--chip:'+colors[key]+'"></button>').join('')
  let body
  if(page==='appearance')body=`
   <div class="pref-group">${select('language',english(p)?'Language':'语言',['Auto','简体中文','English'],p.language||'Auto')}
   ${select('theme','显示模式',['System','Light','Dark'],'System')}
   ${select('size','文字大小',['Small','Default','Large'],'Default')}
   ${select('motion','界面动效',['Smooth','Reduced'],'Smooth')}
   ${select('material',english(p)?'Material':'界面材质',['Liquid','Frosted','Classic'],'Liquid')}</div>
   ${glassControls()}
   <div class="pref-group"><div class="line"><b>主题颜色</b><small>${palette[p.accent||'Sand']||'自定义'}</small></div>
   <div class="swatches">${swatches}<input aria-label="自定义颜色" title="自定义颜色" type="color" data-key="custom" value="${esc(p.custom||'#9760cc')}" class="${p.accent==='Custom'?'picked':''}"></div></div>`
  if(page==='banner'){
   const files=(app.v?.getFiles?.()||[]).filter(f=>isPicture(f.path))
   body=`${toggle('showBanner','显示回顾横幅')}
    <div class="review-banner banner-preview"><span></span></div>
    <label class="field">横幅文字<input id="agcaption" placeholder="留空可隐藏文字" value="${esc(p.bannerText??defaultCaption())}"></label>
    <label class="field">库内图片<input id="agbanner" list="agpictures" placeholder="选择图片或输入库内路径" value="${esc(p.banner||'')}"></label>
    <datalist id="agpictures">${files.map(f=>'<option value="'+esc(f.path)+'"></option>').join('')}</datalist>
    <small class="banner-error" role="status"></small>
    <div class="line">${button('captionreset','恢复默认文字')}${button('bannerremove','移除图片')}</div>`
  }
  if(page==='layout')body=`<div class="pref-group">
   ${toggle('showMedia','显示训练影像')}
   <label>收起训练记录<input type="checkbox" data-key="libraryCollapsed" ${p.libraryCollapsed?'checked':''}></label></div>
   <div class="line"><small>恢复横幅、训练影像和左侧记录的显示。</small>${button('reset','恢复默认布局')}</div>`
  if(page==='sync')body=`<div class="pref-group">
   ${select('sourceMode','同步来源',['OneDrive','USB'],sourceFor(p))}
   <div class="line"><b>openGym</b>${button('sync','立即同步',true)}</div>
   <p class="sync-status">${esc(app.status)}</p>${toggle('auto','每 30 秒检查更新')}</div>
   <div class="pref-group"><div class="line"><b>本地记录</b><span>${app.data.length} 条 · 待核对 ${Object.keys(app.state.pending).length} 条</span></div>
   <p>${sourceFor(p)==='OneDrive'?'读取 OneDrive / Aftergym / openGym 内最新备份。请在手机开启仅上传。':'通过 ADB 读取已授权的安卓设备。'} 本地手记不会回传。</p></div>`
  dialog('设置','<div class="settings-nav">'+Object.entries(tabs).map(([k,t])=>button('settinggroup:'+k,t,k===page)).join('')+'</div><div class="pref-body">'+body+'</div>')
  aside.classList.add('preferences')
  el('.pref-body').append(aside.querySelector('.error'))
  aside.dataset.category=page
  if(page==='banner')decorateBanner(el('.banner-preview'),p.banner,p.bannerText??defaultCaption())
 }
 function dayList(d){
  const rows=app.data.filter(r=>covers(r,d)&&rowsMatch(r)).sort(byDate)
  dialog(d,'<div class="records">'+list(rows)+'</div><div class="day-footer"><small>共 '+rows.length+' 条训练</small>'+button('new:'+d,'＋ 新建训练',true)+'</div>')
 }
 function calendar(rows){
  const start=new Date(date+'T12:00:00')
  const month=date.slice(0,7)
  if(mode!=='Week')start.setDate(1)
  start.setDate(start.getDate()-(start.getDay()+6)%7)
  const slots=mode==='Year'?0:mode==='Week'?7:Math.ceil(((new Date(date.slice(0,7)+'-01T12:00:00').getDay()+6)%7+new Date(+date.slice(0,4),+date.slice(5,7),0).getDate())/7)*7
  const cells=[]
  for(let i=0;i<slots;i++){
   const d=iso(start)
   const items=rows.filter(r=>covers(r,d))
   const dim=!d.startsWith(month)&&mode!=='Week'
   const card=r=>{
    const memo=p.memo===false?'':(r.extra?.trim()||r.memo||'')
    const media=p.media===false?'':attachments(r)
    return `<button class="event" draggable="true" data-id="${esc(r.id)}" data-a="select:${esc(r.id)}"><span class="grip left" draggable="true" data-edge="start" title="拖动调整开始日期"></span><b>${esc(r.title)}</b>${p.tags===false?'':tags(r)}${media.length?'<small>影像 · '+media.length+'</small>':''}${memo?'<small>'+esc(memo)+'</small>':''}<span class="grip right" draggable="true" data-edge="end" title="拖动调整结束日期"></span></button>`
   }
   const count=items.length
   const labels=[...new Set(items.flatMap(r=>r.types))]
   const hint=items.map(r=>[r.title,p.memo===false?'':(r.extra?.trim()||r.memo)].filter(Boolean).join(' · ')).join('\n')
   const flags=[p.media!==false&&items.some(r=>attachments(r).length)?'影像':'',p.memo!==false&&items.some(r=>r.extra?.trim()||r.memo)?'手记':''].filter(Boolean)
   const summary=count?`<button class="day-summary" data-a="day:${d}" title="${esc(hint)}" aria-label="${d}，${count} 条训练">
    <strong>${count} 条</strong><span class="indicators">${flags.map(t=>'<i title="'+t+'">'+icon(t==='影像'?'image':'edit')+'</i>').join('')}</span>
    <span class="labels">${p.tags!==false&&labels.length?tags({types:labels}):esc(count===1?items[0].title:'训练记录')}</span></button>`:''
   const marks=items.map(r=>`<button class="mark" draggable="true" data-id="${esc(r.id)}" data-a="select:${esc(r.id)}" title="${esc(r.title)}" aria-label="${esc(r.title)}"></button>`).join('')
   const content=mode==='Week'?items.map(card).join(''):summary+(count?'<div class="marks">'+marks+'</div>':'')
   cells.push(`<div data-day="${d}" class="day ${dim?'dim':''} ${d===today?'today':''} ${count?'trained':''}"><div class="line"><button data-a="day:${d}" title="${d}">${start.getDate()}<span class="weekday"> · ${stamp(d,{month:'short',weekday:'short'})}</span></button><button data-a="new:${d}" aria-label="${d} 新建训练">＋</button></div>${content}</div>`)
   start.setDate(start.getDate()+1)
  }
  return `<div class="line modes"><h2>运动日历</h2><div class="cal-date">${button('calprev','上一期')}<b>${mode==='Week'?cellsDate(date):mode==='Year'?date.slice(0,4)+'年':stamp(date,{year:'numeric',month:'long'})}</b>${button('calnext','下一期')}</div>${button('today','今天')}<div class="cal-tabs">${['Week','Month','Year'].map(x=>button('mode:'+x,x,mode===x)).join('')}${button('props','显示设置')}</div>${undo?button('undo','撤销移动'):''}</div><div class="calendar ${mode}">${mode==='Year'?yearGrid(rows):Array.from('一二三四五六日',t=>'<small>'+t+'</small>').join('')+cells.join('')}</div>`
 }
 function yearGrid(rows){
  const year=date.slice(0,4)
  const totals=new Map()
  for(const r of rows)totals.set(r.date,(totals.get(r.date)||0)+1)
  return Array.from({length:12},(_,i)=>{
   const prefix=year+'-'+String(i+1).padStart(2,'0')
   const first=(new Date(+year,i,1).getDay()+6)%7
   const count=new Date(+year,i+1,0).getDate()
   let sum=0
   const days=Array.from({length:count},(_,j)=>{
    const d=prefix+'-'+String(j+1).padStart(2,'0')
    const n=totals.get(d)||0
    sum+=n
    return '<button data-a="day:'+d+'" class="'+(n?'logged ':'')+(d===today?'current':'')+'" title="'+d+' · '+n+' 条" aria-label="'+d+'，'+n+' 条训练"'+(j?'':' style="grid-column:'+(first+1)+'"')+'>'+(j+1)+'</button>'
   }).join('')
   return '<div class="mini-month"><button class="line" data-a="openmonth:'+prefix+'"><b>'+(i+1)+' 月</b><small>'+sum+' 条</small></button><div class="mini-days">'+Array.from('一二三四五六日',t=>'<small>'+t+'</small>').join('')+days+'</div></div>'
  }).join('')
 }
 function cellsDate(d){
  const start=new Date(d+'T12:00:00')
  start.setDate(start.getDate()-(start.getDay()+6)%7)
  return iso(start)+' 起'
 }
 function toggle(k,t){return '<label>'+t+'<input type="checkbox" data-key="'+k+'" '+(p[k]!==false?'checked':'')+'></label>'}
 const rowsMatch=r=>(!filter||r.types.includes(filter))&&[r.title,r.memo,r.extra,r.date,...(r.exercises||[]).map(e=>e.name),...r.types].join(' ').toLowerCase().includes(query.toLowerCase())
 function render(){
  shell.style.setProperty('--accent',p.accent==='Custom'?p.custom||'#9760cc':colors[p.accent]||colors.Sand)
  const hex=shell.style.getPropertyValue('--accent')
  const luminance=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).reduce((sum,c,i)=>sum+[.2126,.7152,.0722][i]*Math.pow((c+.055)/1.055,2.4),0)
  shell.style.setProperty('--contrast',luminance>.18?'#101015':'white')
  shell.dataset.theme=p.theme||'System'
  shell.dataset.motion=p.motion||'Smooth'
  applyGlass()
  shell.style.fontSize=({Large:17,Small:13})[p.size]+'px'
  if(!['Small','Large'].includes(p.size))shell.style.fontSize='15px'
  const conflicts=Object.keys(app.state.pending)
  const head=el('header')
  if(!head.children.length)head.innerHTML='<b><i></i>Aftergym</b>'+tool('library','sidebar','展开训练记录')+'<div>'+tool('sync','sync',app.status)+tool('settings','settings','设置')+'</div>'
  const toggleLibrary=head.querySelector('[data-a=library]')
  toggleLibrary.hidden=!p.libraryCollapsed
  head.querySelector('[data-a=sync]').title=translate(app.status,p)
  if(!shade.hidden)return
  const rows=app.data.filter(rowsMatch).sort(p.sort==='Oldest'?(a,b)=>byDate(b,a):p.sort==='Title'?(a,b)=>a.title.localeCompare(b.title):byDate)
  const month=rows.filter(r=>r.date.startsWith(date.slice(0,7)))
  const allTags=[...new Set(app.data.flatMap(r=>r.types))]
  const heading=new Date(date+'T12:00:00').toLocaleDateString(english(p)?'en-US':'zh-CN',{month:'long',year:'numeric'})
  let html=''
  const history=el('.history')
  const top=history?.scrollTop||0
  const panelScroll=el('.panel')?.scrollTop||0
  const outerScroll=el('.split')?.scrollTop||0
  const banner=p.showBanner===false?'':'<div class="review-banner"><span></span></div>'
  html='<div class="split">'+sidebar(query?rows:month,heading,allTags)+'<div class="panel">'+banner+'<div class="review-card">'+insights(rows,heading)+'</div></div></div>'
  main.innerHTML=(conflicts.length||app.warning?'<div class="warning">缺失或格式异常 '+(app.warning||0)+' 条 · 待核对 '+conflicts.map(id=>button('pending:'+id,esc(app.state.pending[id].title))).join('')+'</div>':'')+html
  if(p.showBanner!==false)decorateBanner(el('.panel .review-banner'),p.banner,p.bannerText??defaultCaption())
  el('.library').hidden=!!p.libraryCollapsed
  el('.split').classList.toggle('collapsed',!!p.libraryCollapsed)
  if(el('.history')){
   restoreScroll(el('.history'),top)
   enableMomentum(el('.history'))
   restoreScroll(el('.panel'),panelScroll)
  
  }
  restoreScroll(el('.split'),outerScroll)
  paintCalendar(rows)
  localize()
 }
 function localize(){
  const dict={'Liquid':'液态玻璃','Frosted':'磨砂玻璃','Classic':'经典','No entries':'暂无记录','No workouts':'本月没有匹配记录','Local':'本地','No media':'暂无影像','Workouts':'训练记录','Settings':'设置','Appearance':'外观','Workspace':'布局','Sync':'同步','PERSONALIZATION':'个性化','Theme':'显示模式','Accent':'主题颜色','Season':'季节装饰','Motion':'动效','Text':'文字大小','Calendar':'日历','Summary':'汇总','Theme':'显示模式','Light':'浅色','Dark':'深色','System':'跟随系统','Orange':'橙色','Sand':'暖砂','Violet':'紫色','Green':'绿色','Blue':'蓝色','Red':'红色','Pink':'粉色','Teal':'青色','Yellow':'黄色','Custom':'自定义','Auto':'自动','Off':'关闭','Spring':'春日','Summer':'夏日','Autumn':'秋日','Winter':'冬日','Smooth':'流畅','Reduced':'减少动效','Default':'默认','Large':'大','Small':'小','Show':'显示','Fold':'折叠','Hide':'隐藏','Exercises':'动作明细','Session notes':'训练手记','Training overview':'训练回顾','Training days':'训练天数','Records':'运动记录','Logged sets':'已完成组','Recorded km':'已记录公里','Month':'月视图','Week':'周视图','Year':'年视图','Properties':'显示设置','All tags':'全部标签','Set':'组次','Weight':'重量','Reps / Time':'次数／时间','Effort':'强度','Same day':'同日训练','Linked notes':'关联笔记','Open Markdown ↗':'打开笔记 ↗','Training day':'当天记录','View day ↗':'查看当天 ↗','+ Add note':'＋ 写训练手记','No exercise details':'暂无动作明细','No weighted sets in this period':'此时间段暂无重量记录','Reset layout':'恢复默认布局','Sync now':'立即同步','All':'全部','Favorites':'收藏','Videos':'视频','Training overview':'训练回顾','Title':'标题','Date':'日期','Through':'结束日期','Tags':'标签','Save locally':'保存','Today':'今天','Newest':'最新优先','Oldest':'最早优先','Open Markdown':'打开笔记','New workout':'新建记录','Create':'创建','Calendar properties':'日历显示设置','Undo move':'撤销移动','Mon':'一','Tue':'二','Wed':'三','Thu':'四','Fri':'五','Sat':'六','Sun':'日'}
  const en=english(p)
  shell.lang=en?'en':'zh-CN'
  for(const node of root.querySelectorAll('[title],[aria-label],[data-hint],[placeholder]')){
   for(const key of ['title','aria-label','data-hint','placeholder']){
    if(!en||!node.hasAttribute(key)||key==='title'&&node.matches('.event,.mark,.day-summary'))continue
    const raw=node.getAttribute(key)
    const label=translate(raw,p)
    if(raw!==label)node.setAttribute(key,label)
   }
  }
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  let n
  while(n=walker.nextNode()){
   if(en){
    if(!n.parentElement.closest('textarea,input,.review-banner,pre,.history strong,.hero h1,.same-day strong,.records strong,.event b,em[data-hue],summary b,.event small:not(:first-of-type)')){
     if(/[\u3400-\u9fff]/.test(n.textContent))n.textContent=translate(n.textContent,p)
    }
    continue
   }
   if(n.parentElement.closest('textarea,input,.review-banner,pre,.event,.history strong,.hero h1,.same-day strong,.records strong,.recent strong,em[data-hue],.columns:not(.stats) p'))continue
   const t=n.textContent.trim()
   if(Object.hasOwn(dict,t))n.textContent=n.textContent.replace(t,dict[t])
   else n.textContent=n.textContent.replace(/Best set · /g,'最佳组 · ').replace(/(\d+) other records/g,'另有 $1 条记录').replace(/(\d+) sets/g,'$1 组').replace(/(\d+) exercises?/g,'$1 个动作').replace(/(\d+) min/g,'$1 分钟').replace(/Check every 30s while open/g,'打开时每 30 秒检查更新').replace(/Notion · 1 blank row excluded/g,'Notion 的 1 条空白记录已排除').replace(/openGym → Obsidian · Local edits stay here./g,'openGym → Obsidian，本地整理内容独立保存。')
  }
  if(en){if(el('#agsearch'))el('#agsearch').placeholder='Search workouts, exercises or notes';return}
  for(const input of root.querySelectorAll('input[placeholder]'))input.placeholder=input.id==='agsearch'?'搜索训练、动作或手记':input.placeholder==='Workout name'?'运动名称':input.placeholder
 }
 function fail(err){
  if(shade.hidden)dialog('Aftergym','')
  el('.error').textContent=translate(err.message,p)
 }
 root.onclick=async event=>{
  try{
   const section=event.target.closest('[data-a^="settinggroup:"]')
   if(section)return settings(section.dataset.a.split(':')[1])
   if(event.target.closest('[data-a="captionreset"]')){el('#agcaption').value=defaultCaption();return updateBanner()}
   if(event.target.closest('[data-a="bannerremove"]')){el('#agbanner').value='';return updateBanner()}
   const menu=event.target.closest('[data-menu]')
   if(menu){
    const box=menu.nextElementSibling
    const show=box.hidden
    const rect=menu.getBoundingClientRect()
    const bounds=(menu.closest('.pref-body,aside,.panel')||shell).getBoundingClientRect()
    for(const b of root.querySelectorAll('.options'))b.hidden=true
    box.hidden=!show
    if(show)scheduleGlass()
    if(show){
     const above=rect.top-bounds.top,below=bounds.bottom-rect.bottom
     const up=above>below
     box.style.maxHeight=Math.max(60,Math.min(260,(up?above:below)-14))+'px'
     box.style.top=up?'auto':'calc(100% + 5px)'
     box.style.bottom=up?'calc(100% + 5px)':'auto'
     box.style.left=rect.left+box.offsetWidth>bounds.right?'auto':'0'
     box.style.right=box.style.left==='auto'?'0':'auto'
     const active=box.querySelector('.chosen')
     if(active)restoreScroll(box,active.offsetTop-45)
    }
    return
   }
   const option=event.target.closest('[data-setting]')
   if(option){
    option.parentElement.hidden=true
    const key=option.dataset.setting,value=option.dataset.value
    option.parentElement.previousElementSibling.querySelector('b').textContent=value
    root.onchange({target:{dataset:{key},value,type:'select-one'}})
    for(const item of option.parentElement.children)item.setAttribute('aria-pressed',String(item.classList.toggle('chosen',item===option)))
    localize()
    return
   }
   for(const b of root.querySelectorAll('.options'))b.hidden=true
   if(event.target===shade)return closeDialog()
   const action=event.target.closest('[data-a]')?.dataset.a
   if(!action)return
   const a=action.split(':')[0],x=action.slice(a.length+1)
   if(a==='accent'){p.accent=x;render();settings();await app.persist();return}
   if(a==='pending'){
    if(app.data.some(r=>r.id===x))return edit(x)
    return dialog('来源更新待核对','<pre>'+previewDetails(details(app.state.pending[x]))+'</pre><p>对应笔记缺失或格式异常，请检查训练目录。</p>')
   }
   if(a==='clear'){query=filter='';render();return}
   if(a==='calendar'){p.mode=mode='Month';render();el('.review-activity').scrollIntoView({block:'start'});return app.persist()}
   if(a==='select')return showRecord(x)
   if(a==='sync'){
    const inSettings=!shade.hidden
    await app.sync()
    if(inSettings&&!shade.hidden&&aside.dataset.category==='sync')settings('sync')
    else if(!inSettings)new Notice(translate(app.status,p))
    return
   }
   if(a==='settings')return settings()
   if(a==='edit')return edit(x)
   if(a==='day')return dayList(x)
   if(a==='props')return dialog('Calendar properties','<label>排列顺序'+pick('sort',['Newest','Oldest','Title'],p.sort||'Newest')+'</label>'+toggle('tags','训练标签')+toggle('memo','训练手记（周视图显示全文）')+toggle('media','影像背景与标记'))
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
    if(d!==r.date)date=d
    showRecord(selected);return
   }
   if(a==='add'&&!x){return dialog('New workout','<label>训练日期<input type="date" id="agnewdate" value="'+(date.slice(0,7)===today.slice(0,7)?today:date)+'"></label><input id="agnew" placeholder="运动名称">'+button('create','创建',true))}
   if(a==='add'||a==='new')return dialog('New workout','<input id="agnew" placeholder="Workout name">'+button('create:'+(x||date),'Create',true))
   if(a==='create'){
    const title=el('#agnew').value.trim()
    const when=el('#agnewdate')?.value??x;if(!title||!validDate(when))throw Error('请填写运动名称和有效日期')
    event.target.disabled=true
    date=when;filter=query='';return edit(await app.add(when,title))
   }
   if(a==='library')p.libraryCollapsed=!p.libraryCollapsed
   if(a==='openmonth'){date=x+'-01';p.mode=mode='Month'}
   if(['calprev','calnext','prev','next'].includes(a)){
    const d=new Date(date+'T12:00:00'),delta=(a==='calnext'||a==='next')?1:-1
    if(mode==='Week')d.setDate(d.getDate()+7*delta)
    else if(mode==='Year')d.setFullYear(d.getFullYear()+delta,0,1)
    else d.setMonth(d.getMonth()+delta,1)
    date=iso(d)
   }
   if(a==='mode'){
    if(x===mode)return
    const order=['Week','Month','Year'],shiftBy=order.indexOf(mode)-order.indexOf(x)
    p.mode=mode=x
    render()
    const active=el('.cal-tabs .on')
    if(motionEnabled()){
     const offset=shiftBy*active.offsetWidth
     active.animate([{transform:'translateX('+offset+'px)'},{transform:'translateX(0)'}],{duration:285,easing:'cubic-bezier(.2,.8,.25,1)',pseudoElement:'::after'})
     el('.calendar').animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'})
    }
    active.focus({preventScroll:true})
    await app.persist();return
   }
   if(a==='fold')p[x]=p[x]==='Fold'?'Show':'Fold'
   if(a==='today')date=today
   if(a==='undo'&&undo){
    const r=app.data.find(r=>r.id===undo.id)
    if(r.date!==undo.target||r.until!==undo.finish)throw Error('Date changed')
    await app.change(r,{date:undo.date,until:undo.until});if(!undo.date.startsWith(date.slice(0,7)))date=undo.date;undo=null
   }
   if(a==='reset'){p.showBanner=p.showMedia=true;p.libraryCollapsed=false;settings('layout')}
   render()
 
   await app.persist()
  }catch(e){fail(e)}
 }
 root.onchange=e=>{
  if(['agcaption','agbanner'].includes(e.target.id))return updateBanner()
  const k=e.target.dataset.key
  if(!k)return
  if(e.target.type==='range'){app.persist().catch(fail);return}
  const v=e.target.type==='checkbox'?e.target.checked:e.target.value
  if(k==='material'){delete shell.dataset.glassFallback;slowFrames=0}
  if(k==='language'){
   p.language=v
   el('header').replaceChildren();render()
   settings()
   app.persist().catch(fail)
   return
  }
  if(k==='sourceMode'){
   p.sourceMode=v;app.status='已选择 '+v
   app.persist().catch(fail);settings('sync');return
  }
  if(k==='month'&&v)date=v+'-01'
  else if(k==='filter')filter=v==='All tags'?'':v
  else{p[k]=v;if(k==='custom'){p.accent='Custom';settings()}app.persist().catch(fail)}
  render()
  
 }
 root.onkeydown=e=>{
  if(e.key==='Escape'&&!shade.hidden)e.stopPropagation()
  if(e.key==='Escape'){
   const open=el('.options:not([hidden])')
   if(open){open.hidden=true;return}
   closeDialog()
  }
  if(e.target.id==='agsearch'&&e.key==='Enter'){query=e.target.value.trim();render()}
 }
 root.oninput=e=>{
  if(e.target.type==='range'){
   const key=e.target.dataset.key
   if(!Object.hasOwn(glassDefaults,key))return
   p[key]=e.target.valueAsNumber
   e.target.nextElementSibling.textContent=p[key]+(key==='glassBlur'?'px':'%')
   applyGlass()
   return
  }
  if(['agcaption','agbanner'].includes(e.target.id))return updateBanner();if(e.target.id==='agsearch'&&!e.target.value){query='';render();el('#agsearch').focus()}}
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
 render.closeDialog=closeDialog
 return render
}
