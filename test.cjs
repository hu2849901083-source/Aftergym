// Run with node test.cjs. Only synthetic records are used.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const source = fs.readFileSync(__dirname + '/main.js', 'utf8')
const ctx = { module: {}, require: n => n === 'obsidian' ? {Plugin: class {},ItemView: class {}} : require(n) }
vm.runInNewContext(source, ctx)
const plugin = new ctx.module.exports()
async function run() {
  let opened = false
  Object.assign(plugin, {
    app: {vault: {adapter:{exists: async()=>false}},workspace:{on(){},onLayoutReady(){}}},
    manifest:{dir:'test'},loadData:async()=>null,registerView(){opened=true},
    register(){},registerEvent(){},registerInterval(){},addRibbonIcon(){},addCommand(){}
  })
  plugin.app.vault.on=()=>{}
  ctx.window={setInterval:()=>0}
  await plugin.onload()
  assert(opened)
  assert.equal(plugin.data.length,0)
  assert.equal(plugin.prefs.auto,false)
  assert.equal(ctx.fromGym({workouts:[{id:'a',end:1,d:'2028-02-29',entries:[]},{id:'b'}]},{}).length,1)
  assert.throws(()=>ctx.fromGym({workouts:[{id:'a',end:1,d:'2027-02-29',entries:[]}]},{}))
  const r={id:'a',source:'Local',date:'2028-02-29',title:'Test',types:[],memo:'initial'}
  const parse=()=>({...r,aftergym:r.id,title:'Edited'})
  const local=ctx.markdown(r)+'journal text'
  const merged=ctx.updateText(local,r,{...r,memo:'next'},parse)
  assert(merged.includes('Edited') && merged.includes('journal text') && merged.includes('next'))
  assert.throws(()=>ctx.updateText(local.replace('initial','conflict'),r,{...r,memo:'next'},parse))
  console.log('Fresh install, import and merge checks passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})


// Exercise the 1.0.0 calendar renderer without opening a personal vault.
function checkCalendar() {
  const start = source.indexOf('function calendar(rows)')
  const end = source.indexOf('function toggle(', start)
  assert(start >= 0 && end > start)
  const render = vm.runInNewContext(source.slice(start, end) + '\ncalendar', calendarContext)
  const rows = [1,2].map(id => ({id, date:'2026-12-31', title:'Test', types:['跑步'], memo:'note'}))
  const month = render(rows)
  assert.equal((month.match(/data-day="2026-12-/g)||[]).length,31)
  assert.equal((month.match(/data-day=/g)||[]).length,35)
  assert.match(month,/2 条<\/strong>/)
  assert.match(month,/class="labels">跑步</)
  assert.doesNotMatch(month,/class="event"/)
  calendarContext.mode = 'Week'
  const week = render(rows)
  assert.equal((week.match(/data-day=/g)||[]).length,7)
  assert.equal((week.match(/class="event" draggable="true"/g)||[]).length,2)
  assert.match(week,/data-edge="start"/)
  assert.match(week,/data-edge="end"/)
  assert.match(week,/note/)
  calendarContext.mode='Year'
  calendarContext.date='2028-02-29'
  const year=render([{date:'2028-02-29'}])
  assert.equal((year.match(/class="mini-month"/g)||[]).length,12)
  assert.equal((year.match(/data-a="day:/g)||[]).length,366)
  assert.match(year,/2028-02-29，1 条训练/)
}
const calendarContext = {
  date:'2026-12-31', today:'2026-12-31', mode:'Month', p:{}, undo:false,
  iso:d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-'),
  covers:(r,d)=>r.date===d, tags:r=>r.types.join(','), esc:String,
  attachments:()=>[], icon:()=>'', stamp:()=>'', button:()=>''
}
checkCalendar()

async function checkCloud(){
 const path=require('path')
 const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'aftergym-test-'))
 const file=path.join(dir,'opengym-backup-2026-12-30.json')
 const json={_ts:100,workouts:[{id:'test',name:'A',d:'2026-12-30',end:90,entries:[]}]}
 const rows=ctx.fromGym(json,{})
 const state={base:{'gym-test':rows[0]},pending:{}}
 ctx.setTimeout=setTimeout
 try{
  await assert.rejects(ctx.readCloud(dir),/等待/)
  fs.writeFileSync(file,'{')
  await assert.rejects(ctx.readCloud(dir),/不完整/)
  fs.writeFileSync(file,JSON.stringify(json))
  const snapshot=await ctx.readCloud(dir)
  assert.equal(ctx.validateSnapshot(snapshot,rows,state),100)
  state.gymStamp=100
  assert.equal(ctx.validateSnapshot(snapshot,rows,state),100)
  assert.throws(()=>ctx.validateSnapshot({_ts:99},rows,state),/旧备份/)
  assert.throws(()=>ctx.validateSnapshot(snapshot,[...rows,...rows],state),/重复/)
  assert.throws(()=>ctx.validateSnapshot(snapshot,[{...rows[0],id:'other'}],state),/匹配/)
  assert.throws(()=>ctx.validateSnapshot(snapshot,[{...rows[0],title:'B'}],state),/时间/)
  const instance=new ctx.module.exports()
  let merges=0
  Object.assign(instance,{prefs:{sourceMode:'OneDrive'},state:{...state,ready:true,gymStamp:0},seed:{map:{}},v:{getAbstractFileByPath:()=>true},data:rows,refresh:async()=>{},persist:async()=>{},merge:async()=>{merges++}})
  ctx.cloudFolder=()=>dir
  await instance.sync();await instance.sync()
  assert.equal(merges,1)
  assert.match(instance.status,/已是最新/)
  console.log('Cloud validation, source checks and duplicate sync passed')
 }finally{if(fs.existsSync(file))fs.unlinkSync(file);fs.rmdirSync(dir)}
}
checkCloud().catch(e=>{console.error(e);process.exitCode=1})
