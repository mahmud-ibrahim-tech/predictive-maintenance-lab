const fs=require('node:fs');const E=require('./docs/engine.js');
const rows=[];
for(let run=0;run<240;run++){
 const scenario=Object.keys(E.SCENARIOS)[run%4],seed=42000+run*1327,s=E.create(scenario,seed),r=E.random(seed+5),samples=[];
 const base=.38+r()*.55;
 for(let t=0;t<220&&!s.failed;t++){
  const load=Math.max(.2,Math.min(1,base+.09*Math.sin(t/12)+(r()-.5)*.13));E.step(s,load);
  samples.push({tick:s.tick,features:E.features(s.history),failed:s.failed});
 }
 const failTick=samples.find(p=>p.failed)?.tick??Infinity;
 for(const p of samples){if(p.tick<16||p.failed||p.tick+15>samples.length&&failTick===Infinity)continue;
 rows.push([run,scenario,p.tick,...p.features,+(failTick-p.tick<=15)].join(','));}
}
fs.writeFileSync('synthetic.csv',['run,scenario,tick,'+E.FEATURES.join(',')+',label',...rows].join('\n')+'\n');
console.log(rows.length+' synthetic observations from 240 independent trajectories.');
