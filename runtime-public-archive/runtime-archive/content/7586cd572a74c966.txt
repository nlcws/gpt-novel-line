import {verifyPackage} from './verify-package.js';
import {createEditorSession,validateEditorSession} from './runtime-engine.js';
import {localV28} from './editorial-evidence.js';
const packageResult=verifyPackage();
const s=createEditorSession();const roundTrip=validateEditorSession(JSON.parse(JSON.stringify(s)));
const pass=packageResult.decision==='PACKAGE_STRUCTURE_OK'&&s.state==='WAIT_FOR_RECEIVABLE_TEXT'&&roundTrip.decision==='SESSION_VALID'&&localV28().length>0;
console.log(JSON.stringify({decision:pass?'RUNTIME_VERIFY_OK':'RUNTIME_VERIFY_FAILED',packageResult,zeroStart:s.state,roundTrip,mechanicalOnly:true,literaryQuality:'NOT_TESTED'},null,2));
if(!pass)process.exitCode=1;
