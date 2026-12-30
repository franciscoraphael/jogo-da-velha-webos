# Jogo da Velha — LG webOS TV

Aplicativo **Hello World** evoluído para um **Jogo da Velha** completo para TVs LG (**webOS**), pronto para rodar no navegador, no **webOS TV Simulator** ou em uma TV LG real em *Developer Mode*.

## Recursos

- Tabuleiro **3×3** com layout responsivo para **1280×720** e **1920×1080** (com margens seguras para TV).
- Navegação 2D por D-pad (`◀` `▶` `▲` `▼`) entre as casas e os botões laterais, confirmação com **OK/Enter**, botão **Voltar** (`461` na LG) para reiniciar a partida ou sair, e suporte ao **Magic Remote**.
- Dois modos: **2 Jogadores** (no mesmo controle) e **Contra a TV** (IA imbatível com Minimax).
- Placar persistente na sessão (**X**, **Empates** e **O**) e destaque visual na trinca vencedora.

## Estrutura

- `appinfo.json` — metadados do app webOS (`com.example.helloworld`, `v1.1.0`, `requiredACG: []`).
- `index.html`, `style.css`, `app.js` — interface e lógica do jogo em HTML/CSS/JS puros.
- `icon.png` (80×80) e `largeIcon.png` (130×130) — ícones do launcher da TV.

## Publicar no GitHub Pages (sem precisar de conta LG)

O projeto já inclui `.nojekyll`, `.gitignore` e o workflow [pages.yml](.github/workflows/pages.yml).

```bash
# 1. Autenticar no GitHub CLI (se ainda não estiver logado)
gh auth login

# 2. Criar o repositório público e enviar o código
gh repo create jogo-da-velha-webos --public --source=. --remote=origin --push
```

Depois, no GitHub, vá em **Settings → Pages → Source: GitHub Actions**. Em poucos segundos o app ficará disponível em:

`https://<seu-usuario>.github.io/jogo-da-velha-webos/`

Basta abrir esse endereço no **Web Browser** da sua TV LG e salvar nos favoritos!

## Testar no navegador

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8123/` e use as setas, `Enter` e `Esc`.

## Testar no webOS TV Simulator

Com o **Node.js 20+** e `@webos-tools/cli` instalados:

```bash
nvm use 20
ares-launch -s 24 --simulator-path /caminho/para/o/simulador .
```

## Empacotar e instalar em uma TV LG real

```bash
nvm use 20
ares-package . -o ./dist --no-minify
ares-install --device minha-tv ./dist/com.example.helloworld_1.1.0_all.ipk
ares-launch --device minha-tv com.example.helloworld
```
