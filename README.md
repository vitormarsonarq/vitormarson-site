# vitormarson.com

Site pessoal de Vitor Marson Silva: trajetória e portfólio, em inglês (`/`) e português (`/pt/`), no design system "Vitor Marson".

## Como funciona
- `src/content.mjs`: **todos os textos** (EN + PT), projetos, trajetória e formação. Para editar um texto, mude-o aqui.
- `src/styles.css`: estilos. Os tokens são os mesmos de `~/Carreira/Modelos/vm.css`.
- `public/`: imagens (`img/`) e logos (`logo/`, Horizonte 2026).
- `build.mjs`: gera o site em `dist/` (sem dependências).

## Ver no computador
```
node build.mjs
python3 -m http.server 8765 -d dist   # abrir http://localhost:8765
```

## Publicar
Cada push na branch `main` publica o site automaticamente no GitHub Pages (`.github/workflows/deploy.yml`).

## Adicionar um projeto
Copie um item da lista `projects` em `src/content.mjs`, mude `id`, `slug`, textos e imagens (coloque-as em `public/img/`). Blocos disponíveis: `text`, `img`, `pair`, `quote` e `note`.

## Regras de conteúdo
- Sem imagens da eduki (não autorizadas para uso público).
- Cplus: só apresentar como conceito dele Horiba, Bruker, Photonics, Parker, Osystem e Medsteril. ddchem, Polyworks e outros foram apenas detalhamento.
- Sem telefone nem contato de referências no site.
