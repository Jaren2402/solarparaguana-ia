/**
 * Plugin local de Solar Paraguaná IA.
 * No bloquea nada: deja una nota cuando la sesión falla.
 */
export default async function projectGuardPlugin() {
  return {
    event: async ({ event }: { event: { type: string } }) => {
      if (event.type === 'session.error') {
        console.error('[project-guard] Revisa AGENTS.md, MEMORY.md y memory/ antes de reintentar.');
      }
    },
  };
}
