# JH Facas — site institucional

Next.js 14 (App Router) + TypeScript + Tailwind + GSAP/ScrollTrigger + Lenis.
Os vídeos são **pré-gerados** no Higgsfield e servidos de um CDN; o site os reproduz controlados pelo scroll.

## Rodar
```bash
npm install
cp .env.example .env.local   # preencha
npm run dev
```
Sem vídeos, o site funciona com **placeholders** (lâmina SVG que gira com o scroll).

## Preencher antes de publicar
- `src/lib/site.ts`: telefone, WhatsApp (só dígitos com DDI), e-mail, endereço, geo, `mapEmbed`, segmentos, etapas e números (`[PREENCHER]`).
- `src/lib/products.ts`: categorias reais. `src/components/Clients.tsx`: logos/certificações reais (vazio = seção oculta).
- `tailwind.config.ts`: cor `spark` → cor da marca. Fotos de antes/depois em `BeforeAfter`.

## Pipeline de cenas
1. Coloque fotos reais dos produtos em `assets/ref/` (nomes em `scenes.json`: `serrated_full.jpg`, `serrated_detail.jpg`, `serrated_back.jpg` — faca serrilhada de corte de fita, referência dos produtos).
2. Configure `HF_API_KEY_ID/SECRET` e um storage **público** (`STORAGE_DRIVER=vercel-blob` ou `s3`): a API precisa de URL pública para `image_url`.
3. Confira na doc atual do Higgsfield o endpoint/parâmetros do modelo e ajuste `model` em `scenes.json` e, se preciso, `submit()`/`extractVideoUrl()` em `scripts/generate-scenes.ts` (o ID do modelo e a base `HF_API_BASE` no exemplo são **suposições** a validar).
4. Rode:
```bash
npm run scenes -- --dry                 # plano + custo estimado
npm run scenes -- --only hero_blade     # teste com uma cena primeiro
npm run scenes                          # tudo (cache em .cache/scenes, retomável)
npm run scenes -- --only grinding --force
```
Para cada cena/aspecto: gera (com retry/backoff e polling) → baixa → ffmpeg (MP4 e WebM com keyframe em todo frame, poster AVIF/WebP, e 90 frames WebP para `kind: "frames"`) → upload → `public/manifest.json`.
Cenas com `continueFrom` usam o **último frame** da anterior como imagem inicial (gere em ordem). O `styleSuffix` é anexado a todo prompt.
Com storage remoto, publique o `manifest.json` no CDN e defina `NEXT_PUBLIC_MANIFEST_URL` (ou faça novo deploy).

### Custo
Defina `HF_COST_PER_SECOND` (preço atual do modelo no Higgsfield) e o `--dry` calcula. O exemplo tem 12 cenas × 2 aspectos ≈ **114 s** de vídeo; custo ≈ 114 × preço/s. Se a resposta da API trouxer custo, ele é logado por job. Comece pelo `--only`.

## Front
- `ScrollFrames` (hero, canvas) e `ScrollVideo` (scrub por rAF com interpolação). Mobile usa variante 9:16; se o vídeo não ficar pronto em 6 s ou der erro, cai para autoplay em loop.
- `Process`: seção pinned com 5 etapas, legendas entram/saem, preload só da próxima cena.
- `prefers-reduced-motion`: sem Lenis, sem pin, poster/placeholder estático e texto.
- LCP = poster (`fetchPriority=high`); vídeos/frames carregam depois. Meta Lighthouse ≥ 90: valide com dados reais (`npx lighthouse` em build de produção) — não medido ainda.

## Orçamento
`POST /api/quote` valida, bloqueia bots (honeypot) e envia via Resend (anexo até 4 MB; maior que isso, use storage com upload direto). Variáveis: `RESEND_API_KEY`, `QUOTE_TO_EMAIL`, `QUOTE_FROM_EMAIL` (domínio verificado no Resend).

## Pendente (opcional)
`/admin` protegido para editar prompts/regenerar cenas não foi implementado; hoje a edição é via `scenes.json` + CLI.

## Vídeos já incluídos (gerados via MCP do Higgsfield)
As 12 cenas de `scenes.json` foram geradas com `grok_video_v15_lite` (16:9 / 1:1, 480p, 4 s, texto→vídeo, sem fotos de referência) e processadas por `node scripts/ingest-local.mjs` (lê `.cache/dl/<id>.mp4`, grava `public/media/` e `public/manifest.json`).
- Sem variante 9:16: no mobile o mesmo vídeo é recortado ao centro.
- Sem imagem de referência: as lâminas são genéricas, não as peças reais da JH Facas. Para trocar: gere de novo com fotos reais, salve em `.cache/dl/<id>.mp4` e rode o ingest.
- 480p é baixa resolução para telas grandes; o hero é a melhor candidata a regerar em 720p/1080p.
- `public/media` tem ~33 MB (keyframe em todo frame). Em produção, sirva de CDN e use `NEXT_PUBLIC_MANIFEST_URL`.

## Referência atual (faca serrilhada)
As cenas de hero, processo (tratamento térmico, retífica, afiação, inspeção) e produtos foram regeradas com `grok_video_v15_lite` (imagem→vídeo, 480p, 4 s) usando as fotos de `assets/ref/serrated_*.jpg` como primeiro frame. Rode `FFMPEG=... FFPROBE=... TRIM=0.5 node scripts/ingest-local.mjs` (TRIM corta o fundo branco inicial). As cenas `raw_steel` e `app_*` (papel/madeira/plástico) ainda são as antigas, genéricas.
