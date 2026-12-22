# OGame Slot Map

Aplicação web estática (pronta para GitHub Pages) para consultar e exportar posições livres de qualquer comunidade e universo do OGame.

## Estrutura do repositório

- `index.html` — interface web minimalista (carrega automaticamente `./servers.json` e faz fetch ao `universe.xml?toJson=1`).
- `.github/workflows/update-servers.yml` — GitHub Action que atualiza `servers.json` todas as segundas-feiras às 06:00 UTC (e permite execução manual).

## Como publicar no GitHub Pages

1. Descompacta este ZIP na raiz do teu repositório e faz *push* para a branch `main`.
2. Vai a **Actions → Atualizar lista de servidores OGame → Run workflow** para gerar o primeiro `servers.json`.
3. Vai a **Settings → Pages → Build and deployment** e escolhe `Deploy from a branch` (`main` / `/ (root)`).

## Nota sobre CORS

Se o browser bloquear o pedido direto a `https://s{universo}-{comunidade}.ogame.gameforge.com/api/universe.xml?toJson=1`, a interface mostra o link direto para guardares o ficheiro e carregá-lo pelo botão **Carregar ficheiro**.
