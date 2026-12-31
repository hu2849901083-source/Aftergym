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

