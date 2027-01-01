// Canonical entry: boot never starts prose editing. Legacy A/B/C is opt-in.
export {RUNTIME_VERSION,PACKAGE_VERSION,VERSION,BOOT_READ_ORDER,AUTHORITY_ORDER,SKILLS} from './src/program.js';
export {createEditorSession,resumeEditorSession,validateEditorSession,pauseEditorSession,continueEditorSession,extendEditorBudget,editorReport,resolveIntent,ACTION_SCHEMA,SESSION_SCHEMA} from './src/runtime-engine.js';
export {createEditorSession as createTS90RuntimeSession,resumeEditorSession as resumeTS90RuntimeSession,validateEditorSession as validateTS90RuntimeSession} from './src/runtime-engine.js';
export * as legacy from './legacy/START_HERE.js';

export {SECOND_PASS_METHODS} from './src/second-pass-selector.js';

export {JOURNAL_SCHEMA,makeEditorJournal,createEditorJournal,restoreEditorJournal,advanceEditorJournal} from './src/runtime-engine.js';
export {makeHostPacket,compileHostOutput,submitHostPacket,createWorkbenchJournal,openWorkbenchJournal} from './src/host-workbench.js';
export {buildNativeLayerContract} from './src/editorial-evidence.js';
