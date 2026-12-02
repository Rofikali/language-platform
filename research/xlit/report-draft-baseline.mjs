import {evaluateDictionaryDraft,scoreRecordedSmoke} from './draft-baseline.mjs';
console.log(JSON.stringify({dictionaryDraft:evaluateDictionaryDraft(),recordedDiagnostic:scoreRecordedSmoke()},null,2));
