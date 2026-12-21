(function (root) {
  'use strict';

  const keyOf = (kind, key) => kind + ':' + key;
  const valueOf = (item) => item?.value ?? null;
  const canonical = value => {
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonical);
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  };
  const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  const indexed = entries => Object.fromEntries(entries.map(entry => [keyOf(entry.kind, entry.key), entry]));

  function localEntries(records, exams) {
    return indexed([
      ...records.map(value => ({kind:'record', key:value.id, value})),
      ...exams.map(value => ({kind:'exam', key:value.collected, value}))
    ]);
  }

  function create(scope) {
    return {scope, base:{}, conflicts:{}, flight:null};
  }

  function prepare(state, local, requestId) {
    if (state.flight) return state;
    const changes = [];
    for (const id of new Set([...Object.keys(local), ...Object.keys(state.base)])) {
      if (state.conflicts[id]) continue;
      const before = state.base[id];
      const after = local[id];
      if (equal(valueOf(before), valueOf(after))) continue;
      const {kind, key} = after || before;
      changes.push({kind, key, revision:before?.revision ?? 0, value:structuredClone(valueOf(after))});
      if (changes.length === 200) break;
    }
    return {...state, flight:{requestId, changes}};
  }

  function apply(state, local, response) {
    const base = indexed(response.entries);
    const outcomes = indexed(response.outcomes);
    const sent = indexed(state.flight.changes);
    const conflicts = {...state.conflicts};
    const merged = [];
    for (const id of new Set([...Object.keys(local), ...Object.keys(base), ...Object.keys(state.base)])) {
      const incoming = base[id];
      const before = state.base[id];
      const change = sent[id];
      const current = local[id];
      const remote = valueOf(incoming);
      const device = valueOf(current);
      const outcome = outcomes[id];
      const editedWhileSending = !equal(device, valueOf(change || before));
      const remoteChanged = (incoming?.revision ?? 0) !== (before?.revision ?? 0);
      let value = remote;
      if (change && !outcome) throw Error('Resposta sem confirmação do registro.');
      if (!conflicts[id]) {
        const conflict = outcome
          ? outcome.conflict || (editedWhileSending && (incoming?.revision ?? 0) !== outcome.revision)
          : editedWhileSending && remoteChanged;
        if (conflict && !equal(remote, device)) {
          const {kind, key} = current || incoming || change || before;
          conflicts[id] = {kind, key, value:structuredClone(device)};
        } else if (!conflict && editedWhileSending) {
          value = device;
        }
      }
      if (value !== null) merged.push({kind:(current || incoming).kind, value:structuredClone(value)});
    }
    return {
      sync:{...state, base, conflicts, flight:null},
      records:merged.filter(item => item.kind === 'record').map(item => item.value),
      exams:merged.filter(item => item.kind === 'exam').map(item => item.value)
    };
  }

  function resolve(state, local, id, keepDevice) {
    const conflict = state.conflicts[id];
    if (!conflict) return null;
    const conflicts = {...state.conflicts};
    delete conflicts[id];
    const entries = {...local};
    if (keepDevice) {
      if (conflict.value === null) delete entries[id];
      else entries[id] = conflict;
    }
    const values = Object.values(entries);
    return {
      sync:{...state, conflicts},
      records:values.filter(item => item.kind === 'record').map(item => item.value),
      exams:values.filter(item => item.kind === 'exam').map(item => item.value)
    };
  }

  root.Dm1Sync = {create, localEntries, prepare, apply, resolve, valueOf, equal};
})(globalThis);

