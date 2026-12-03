// Pure deterministic planning; no authority, IO or agent execution.
const id = v => typeof v === 'string' && /^[A-Z0-9][A-Z0-9-]{0,63}$/.test(v);
const sha = v => typeof v === 'string' && /^[0-9a-f]{40}$/.test(v);
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const only = (v, keys) => plain(v) && Object.keys(v).length === keys.length && keys.every(k=>Object.hasOwn(v,k));
const states = ['ready','blocked','accepted'];
export function validateRegistry(registry) {
  if (!only(registry,['version','tasks']) || registry.version !== 1 || !Array.isArray(registry.tasks) || registry.tasks.length > 128) throw Error('invalid-registry');
  const byId = new Map();
  for (const t of registry.tasks) {
    if (!only(t,['id','priority','authorized','status','dependsOn']) || !id(t.id) || byId.has(t.id)
        || !Number.isSafeInteger(t.priority) || t.priority < 0 || typeof t.authorized !== 'boolean'
        || !states.includes(t.status) || !Array.isArray(t.dependsOn) || t.dependsOn.length > 128
        || !t.dependsOn.every(id) || new Set(t.dependsOn).size !== t.dependsOn.length) throw Error('invalid-task');
    byId.set(t.id,t);
  }
  const visiting = new Set(), visited = new Set();
  function visit(key) {
    if (visiting.has(key)) throw Error('dependency-cycle');
    if (visited.has(key)) return;
    const t = byId.get(key);
    if (!t) throw Error('unknown-dependency');
    visiting.add(key);
    for (const dep of t.dependsOn) visit(dep);
    visiting.delete(key); visited.add(key);
  }
  for (const key of byId.keys()) visit(key);
  for (const t of byId.values()) if (t.status === 'accepted' && (!t.authorized || !t.dependsOn.every(d=>byId.get(d).status==='accepted'))) throw Error('inconsistent-acceptance');
  return byId;
}
export function planContinuation(registry, observation, checkpoint = null) {
  const tasks = validateRegistry(registry);
  if (!only(observation,['main','openIntegrationPRs']) || !sha(observation.main)
      || !Number.isSafeInteger(observation.openIntegrationPRs) || observation.openIntegrationPRs < 0) throw Error('invalid-observation');
  if (checkpoint !== null) {
    if (!only(checkpoint,['version','main','taskId']) || checkpoint.version !== 1 || !sha(checkpoint.main) || !id(checkpoint.taskId) || !tasks.has(checkpoint.taskId)) throw Error('invalid-checkpoint');
    if (checkpoint.main !== observation.main) return {action:'reconcile',reason:'stale-checkpoint',checkpoint:null};
  }
  if (observation.openIntegrationPRs !== 0) return {action:'reconcile',reason:'active-integration-pr',checkpoint:null};
  const eligible = [...tasks.values()].filter(t=>t.authorized && t.status==='ready' && t.dependsOn.every(d=>tasks.get(d).status==='accepted'))
    .sort((a,b)=>a.priority-b.priority || (a.id<b.id?-1:a.id>b.id?1:0));
  if (checkpoint && !eligible.some(t=>t.id===checkpoint.taskId)) return {action:'reconcile',reason:'checkpoint-task-not-eligible',checkpoint:null};
  const task = checkpoint ? tasks.get(checkpoint.taskId) : eligible[0];
  if (!task) return {action:'hold',reason:'no-eligible-task',checkpoint:null};
  return {action:'review-task',reason:'eligible-advisory-only',checkpoint:{version:1,main:observation.main,taskId:task.id}};
}
