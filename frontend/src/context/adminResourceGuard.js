export function createAdminResourceGuard() {
  let generation = 0
  const latest = new Map()
  return {
    begin(identity, resource) {
      const ticket = { identity, resource, generation: ++generation }
      latest.set(resource, ticket.generation)
      return ticket
    },
    isCurrent(ticket, identity) {
      return Boolean(ticket)
        && ticket.identity === identity
        && latest.get(ticket.resource) === ticket.generation
    },
  }
}
