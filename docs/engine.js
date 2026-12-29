/* Original educational model, no real equipment connection. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MaintenanceLab=factory();})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const SCENARIOS={
 healthy:{title:'Normalbetrieb',wear:0.11,rate:0.0007,temp:0,vib:0,current:0},
 bearing:{title:'Lagerverschleiß',wear:0.24,rate:0.0075,temp:11,vib:5.8,current:1.9},
 cooling:{title:'Kühlungsproblem',wear:0.21,rate:0.0079,temp:34,vib:1.4,current:1.4},
 overload:{title:'Überlastung',wear:0.18,rate:0.0088,temp:17,vib:2.6,current:5.8}
};
const FEATURES=['temperature_excess','vibration','current_excess','temperature_trend','vibration_trend'];
function random(seed){let s=seed>>>0;const f=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};f.state=()=>s;return f;}
function create(scenario='bearing',seed=42){if(!SCENARIOS[scenario])throw Error('Unknown scenario');let rng=random(seed);return {scenario,rng,seed,tick:0,wear:clamp(SCENARIOS[scenario].wear+(rng()-.5)*.11,0,1.1),temp:35,history:[],failed:false};}
function clone(state){return {...state,rng:random(state.rng.state()),history:state.history.map(p=>({...p}))};}
function features(history){if(!history.length)return null;const p=history.at(-1),q=history[Math.max(0,history.length-6)];const dt=Math.max(1,p.tick-q.tick);return [p.temperature-(35+25*p.load),p.vibration,p.current-(1.4+5.1*p.load),(p.temperature-q.temperature)/dt,(p.vibration-q.vibration)/dt];}
function step(state,load=.7){if(state.failed)return state.history.at(-1);load=clamp(Number(load),.2,1);const c=SCENARIOS[state.scenario],r=state.rng;state.tick++;state.wear+=c.rate*(.45+.85*load)*(.87+.26*r());const target=35+25*load+c.temp*state.wear;state.temp+=(target-state.temp)*.27+(r()-.5)*.65;const p={tick:state.tick,load,temperature:Math.max(20,state.temp),vibration:Math.max(.05,.45+.8*load+c.vib*state.wear+(r()-.5)*.30),current:Math.max(0,1.4+5.1*load+c.current*state.wear+(r()-.5)*.22),failed:state.wear>=1};state.failed=p.failed;state.history.push(p);return p;}
function predict(model,values){if(!values||values.length!==model.features.length||!values.every(Number.isFinite))throw Error('Invalid feature vector');const contributions=values.map((v,i)=>model.coefficients[i]*(v-model.mean[i])/model.scale[i]);const logit=model.intercept+contributions.reduce((a,b)=>a+b,0);const probability=1/(1+Math.exp(-clamp(logit,-45,45)));return {probability,contributions,logit};}
return {SCENARIOS,FEATURES,create,clone,step,features,predict,random};
});
