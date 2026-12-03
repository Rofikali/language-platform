// Pure advisory policy; caller must authenticate observations. No side effects.
const sha = value => typeof value === 'string' && /^[0-9a-f]{40}$/.test(value);
const result = (action, reason) => ({action, reason});
const jobs = ['static-checks', 'verify-merged-source'];
export function evaluateContinuation(input) {
  if (!input || typeof input !== 'object') return result('reconcile', 'invalid-input');
  const {event, task, live, evidence} = input;
  if (event === 'quota.exhausted') return result('checkpoint', 'execution-limit');
  if (event === 'pr.merged') return result('reconcile', 'verify-main-and-feature-acceptance');
  if (!['manual.resume', 'ci.completed'].includes(event)) return result('reconcile', 'unknown-event');
  if (!task || typeof task.id !== 'string' || !/^[A-Z0-9][A-Z0-9-]{0,63}$/.test(task.id)
      || task.authorized !== true || task.dependenciesAccepted !== true || task.blocked !== false)
    return result('hold', 'task-not-eligible');
  if (event === 'manual.resume') return result('implement', 'eligible-task');
  const fields = ['head', 'base', 'candidate'];
  if (!live || !evidence || !fields.every(k => sha(live[k]) && live[k] === evidence[k]))
    return result('reconcile', 'missing-or-stale-revision');
  if (!evidence.jobs || typeof evidence.jobs !== 'object' || !jobs.every(k => Object.hasOwn(evidence.jobs,k)))
    return result('wait', 'missing-required-check');
  const states = jobs.map(k => evidence.jobs[k]);
  if (states.some(s => ['failure','cancelled','timed_out','action_required','startup_failure'].includes(s)))
    return result('repair', 'required-check-failed');
  if (!states.every(s => s === 'success')) return result('wait', 'required-check-not-successful');
  return result('review', 'both-checks-successful-not-merge-authority');
}
