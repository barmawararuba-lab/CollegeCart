export function workspaceIdentity(user) {
  if (!user?.isLoggedIn) return 'anonymous';
  const account = user.id ?? user.userId ?? user.email ?? 'unknown';
  return `${String(user.role || '').toLowerCase()}:${String(account).trim().toLowerCase()}`;
}

export function createWorkspaceRequestGuard() {
  let generation = 0;
  return {
    begin(identity) {
      return { identity, generation: ++generation };
    },
    isCurrent(ticket, identity) {
      return Boolean(ticket)
        && ticket.identity === identity
        && ticket.generation === generation;
    },
  };
}
