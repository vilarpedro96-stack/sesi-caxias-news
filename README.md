# SESI CAXIAS NEWS — Portal Escolar

Cópia funcional e responsiva do jornal escolar, feita em **HTML + CSS + JavaScript puro** (sem dependências ou build).

## Como abrir

- Abra `index.html` no navegador, **ou**
-Execute `python -m http.server 8000` dentro desta pasta e acesse `http://localhost:8000`
-Para publicar na Vercel: arraste esta pasta para um novo projeto (ou `vercel`), sem precisar de configuração extra — as rotas usam `#` (hash).

## Onde editar os dados iniciais

Arquivo **`js/data.js`**:
- `CONFIG`: e-mail, link do Portal do Aluno, Instagram (`https://www.instagram.com/sesicaxiasnews/`) e acesso inicial do admin
- `CATEGORIES`: categorias de notícias
- `SEED_NEWS`: notícias (por enquanto apenas a matéria do Interclasse 2026)
- `SEED_EVENTS`: agenda escolar (vazia até o início do ano letivo)
- `SEED_VIDEOS`: vídeos e transmissões (vazio)

Depois de editar, recarregue a página. As alterações feitas no Painel Admin ficam salvas no `localStorage` do navegador e têm prioridade sobre os dados iniciais. Para voltar aos dados de `js/data.js`, use **Configurações → Restaurar dados originais**.

## Como adicionar uma notícia nova (Painel Admin)

1. Clique em **Área Admin** no menu e entre com:
   - E-mail: `admin@sesi.org.br`
   - Senha: `sesi2026`
   (podem ser alterados em **Configurações**)
2. Clique em **Nova Notícia**.
3. Preencha título, categoria, data, resumo e texto completo.
4. **Foto de capa (obrigatória):** clique na área "Foto de Capa" e escolha o arquivo de imagem do computador (ou arraste a imagem para a área). O site não permite publicar sem ela.
5. **Fotos dentro do texto (opcionais):** clique na área "Fotos dentro do texto" e selecione uma ou mais imagens. Você pode:
   - clicar em **Inserir no texto** na miniatura para colocar a foto no ponto exato do texto (marcador `[[foto:1]]`), ou
   - não inserir nada: as fotos aparecem automaticamente no final da matéria, ou
   - não enviar nenhuma foto interna e publicar só com texto.
6. Clique em **Publicar notícia**.

## Organização dos arquivos

```
index.html          -> estrutura (cabeçalho, rodapé, modal)
css/style.css       -> variáveis de cores/tema, base e cabeçalho
css/sections.css    -> capa, notícias, agenda, acesso rápido, vídeos, rodapé
css/views.css       -> páginas internas, formulários e painel admin
css/responsive.css  -> tablet e celular
js/data.js          -> TODOS os textos, notícias, agenda e vídeos editáveis
js/app.js           -> rotas, filtros, busca, carrossel e lógica do painel
```

## Backup

No painel: **Configurações → Exportar backup (.json)** salva todas as notícias (incluindo imagens enviadas por arquivo). Use **Importar backup** para restaurar em outro navegador/computador.
