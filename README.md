# OGame Slot Map

Aplicação web estática (pronta para GitHub Pages) para consultar e exportar posições livres de qualquer comunidade e universo do OGame.

## Estrutura do repositório

- `index.html` — interface web minimalista (carrega automaticamente `./servers.json` e faz fetch ao `universe.xml?toJson=1`).
- `.github/workflows/update-servers.yml` — GitHub Action que atualiza `servers.json` todas as segundas-feiras às 06:00 UTC (e permite execução manual).

