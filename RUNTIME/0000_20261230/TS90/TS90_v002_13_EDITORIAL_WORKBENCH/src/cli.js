import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createEditorSession,resumeEditorSession,validateEditorSession,pauseEditorSession,continueEditorSession,extendEditorBudget,editorReport} from './runtime-engine.js';
const [command='boot',...args]=process.argv.slice(2);
const read=p=>JSON.parse(readFileSync(p,'utf8'));
try {
 let value;
 switch(command) {
  case 'boot':value=createEditorSession();break;
  case 'start':value=createEditorSession(read(args[0]));break;
  case 'resume':value=resumeEditorSession(read(args[0]),read(args[1]));break;
  case 'validate':value=validateEditorSession(read(args[0]));break;
  case 'pause':value=pauseEditorSession(read(args[0]),args[1]??'USER_INTERRUPTION');break;
  case 'continue':value=continueEditorSession(read(args[0]));break;
  case 'extend-budget':value=extendEditorBudget(read(args[0]),Number(args[1]));break;
  case 'report': {const s=read(args[0]);if(validateEditorSession(s).decision!=='SESSION_VALID')throw Error('INVALID_SESSION');value=editorReport(s);break;}
  case 'deliver': {
   const s=read(args[0]);if(validateEditorSession(s).decision!=='SESSION_VALID'||s.state!=='SUCCESS_RUNTIME'||!s.delivery)throw Error('VALIDATED_RUNTIME_SUCCESS_REQUIRED');
   mkdirSync(args[1],{recursive:true});for(const [name,text]of Object.entries(s.delivery.files))writeFileSync(join(args[1],name),text);
   value={state:s.state,deliverySha:s.delivery.sha256,files:Object.keys(s.delivery.files)};break;
  }
  default:throw Error('UNKNOWN_COMMAND');
 }
 console.log(JSON.stringify(value,null,2));
 if(value.state?.startsWith('STOP')||value.decision==='SESSION_INVALID')process.exitCode=1;
}catch(e){console.error(JSON.stringify({state:'STOP_EVIDENCE',reason:e.message}));process.exitCode=1;}
