// Avvia il giro di nodo a orario fisso: da solo GitHub lo fa partire ogni 2-8 ore.
// L'orario sta in wrangler.toml; il token è un segreto del Worker (GITHUB_TOKEN), mai nel repository.
export default {
  async scheduled(evento, env) {
    const r = await fetch(`https://api.github.com/repos/${env.REPOSITORY}/actions/workflows/giro.yml/dispatches`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'nodo-avvio' },
      body: JSON.stringify({ ref: 'main' })
    });
    if (!r.ok) throw new Error(`GitHub ${r.status}: ${(await r.text()).slice(0, 200)}`);
  }
};
