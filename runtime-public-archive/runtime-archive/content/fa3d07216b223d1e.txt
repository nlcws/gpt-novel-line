// CLI for a private local host work directory: journal is the only authority.
// Packets and material files are views; never trust them to alter state.
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync,unlinkSync,openSync,closeSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createWorkbenchJournal,makeHostPacket,openWorkbenchJournal,submitHostPacket} from './host-workbench.js';
import {editorReport,advanceEditorJournal} from './runtime-engine.js';
import {sha256,need,digest} from './editorial-evidence.js';

const [command,...args]=process.argv.slice(2);
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const atomic=(p,data)=>{const tmp=p+'.'+randomUUID()+'.tmp';try{writeFileSync(tmp,data,{flag:'wx'});renameSync(tmp,p);}finally{if(existsSync(tmp))unlinkSync(tmp);}};
function writePacket(dir,j){
 const {packet,materials}=makeHostPacket(j);
 const materialDir=join(dir,'materials');mkdirSync(materialDir,{recursive:true});
 for(const [id,t] of Object.entries(materials)){
  const path=join(materialDir,id+'.txt');
  if(existsSync(path))need(sha256(readFileSync(path))===id,'WORKBENCH_MATERIAL_TAMPERED:'+id);
  else atomic(path,t);
 }
 atomic(join(dir,'packet.json'),JSON.stringify(packet,null,2)+'\n');return packet;
}
function validateView(dir,{packet,materials}){
 need(existsSync(join(dir,'packet.json')),'WORKBENCH_PACKET_VIEW_MISSING');
 need(digest(json(join(dir,'packet.json')))===digest(packet),'WORKBENCH_PACKET_VIEW_TAMPERED_OR_STALE');
 for(const [id,text] of Object.entries(materials)){
  const path=join(dir,'materials',id+'.txt');
  need(existsSync(path)&&sha256(readFileSync(path))===id,'WORKBENCH_MATERIAL_TAMPERED_OR_MISSING:'+id);
 }
}
let lockPath=null;
function acquire(dir){
 const p=join(dir,'.workbench.lock');
 let fd;try{fd=openSync(p,'wx');}catch(e){if(e.code==='EEXIST')throw Error('WORKBENCH_BUSY_OR_STALE_LOCK');throw e;}
 lockPath=p;
 try{writeFileSync(fd,String(process.pid));}finally{closeSync(fd);}
}
function summary(session){return {state:session.state,reason:session.reason,sessionId:session.sessionId,snapshotSha:session.snapshotSha,pendingAction:session.pendingAction?.actionType??null};}
try{
 let dir, j,s,result;
 if(command==='start'){
  const request=json(args[0]);dir=resolve(args[1]);mkdirSync(dir,{recursive:true});acquire(dir);
  need(!existsSync(join(dir,'journal.json')),'WORKBENCH_JOURNAL_ALREADY_EXISTS');
  j=createWorkbenchJournal(request);s=openWorkbenchJournal(j);
  atomic(join(dir,'journal.json'),JSON.stringify(j));
 }else{
  dir=resolve(args[0]);if(['submit','pause','continue','extend-budget','packet'].includes(command))acquire(dir);j=json(join(dir,'journal.json'));
  if(command==='submit'||command==='preview'){
   result=submitHostPacket(j,json(args[1]),view=>validateView(dir,view));s=result.session;
   if(command==='submit')atomic(join(dir,'journal.json'),JSON.stringify(result.journal));
   if(command==='preview'){console.log(JSON.stringify({...summary(s),persisted:false},null,2));if(s.state.startsWith('STOP'))process.exitCode=1;process.exit();}
   j=result.journal;
  }else if(command==='pause'||command==='continue'||command==='extend-budget'){
   const event=command==='pause'?{kind:'PAUSE',reason:args[1]??'USER_INTERRUPTION'}:command==='continue'?{kind:'RESUME'}:{kind:'EXTEND_BUDGET',additional:Number(args[1])};
   result=advanceEditorJournal(j,()=>event);s=result.session;j=result.journal;atomic(join(dir,'journal.json'),JSON.stringify(j));
  }else{
   s=openWorkbenchJournal(j);
   if(command==='report'){console.log(JSON.stringify(editorReport(s),null,2));process.exit();}
   if(command==='deliver'){
    need(s.state==='SUCCESS_RUNTIME'&&s.delivery,'VALIDATED_RUNTIME_SUCCESS_REQUIRED');
    const out=resolve(args[1]);mkdirSync(out,{recursive:true});
    for(const [name,text] of Object.entries(s.delivery.files))atomic(join(out,name),text);
    console.log(JSON.stringify({state:s.state,deliverySha:s.delivery.sha256,files:Object.keys(s.delivery.files)},null,2));process.exit();
   }
   need(command==='packet'||command==='status','WORKBENCH_UNKNOWN_COMMAND');
  }
 }
 let packet=null;
 if(s.pendingAction&&command!=='status')packet=writePacket(dir,j);
 else if(command!=='status'&&!s.pendingAction&&existsSync(join(dir,'packet.json')))unlinkSync(join(dir,'packet.json'));
 console.log(JSON.stringify({...summary(s),packetToken:packet?.packetToken??null},null,2));
 if(s.state.startsWith('STOP'))process.exitCode=1;
}catch(e){console.error(JSON.stringify({state:'WORKBENCH_REJECTED',reason:e.code??e.message}));process.exitCode=1;}finally{if(lockPath&&existsSync(lockPath))unlinkSync(lockPath);}
