# ÉLORA Odontologia — site institucional (demonstrativo)

Site estático em HTML, CSS e JavaScript puros, criado como projeto de portfólio para uma clínica odontológica **fictícia** em Salvador, BA. Não usa frameworks nem etapa de build.

## Estrutura

```
/
├── index.html              Homepage com as 11 seções + modais
├── 404.html                Página de erro (servida automaticamente pela Netlify)
├── privacidade.html        Política de privacidade (texto demonstrativo)
├── netlify.toml            Configuração de deploy e cabeçalhos de segurança
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── images/             Coloque aqui as fotografias reais (veja "Fotografias")
│   ├── icons/favicon.svg
│   └── logo/elora-mark.svg
├── css/
│   ├── style.css           Tokens, base, componentes e seções
│   ├── responsive.css      Ajustes para 1366, 1024, 900, 768, 600, 390 e 360 px
│   └── animations.css      Movimento e prefers-reduced-motion
└── js/
    ├── config.js           Configurações centrais (WhatsApp, endereço, horários, redes)
    ├── main.js             Header, menu móvel, animações de entrada, modal de tratamentos
    └── booking.js          Modal de agendamento, validação e envio ao WhatsApp
```

## Como executar localmente

Não há dependências. Duas opções:

1. Abra `index.html` direto no navegador; ou
2. Sirva a pasta com qualquer servidor estático, por exemplo `python3 -m http.server 8080` e acesse `http://localhost:8080`.

## Checklist antes de publicar

| O quê | Onde | Observação |
|---|---|---|
| Número de WhatsApp | `js/config.js` → `WHATSAPP_NUMBER` | O valor `5571999999999` é **demonstrativo**. Use DDI + DDD + número, só dígitos. |
| Endereço e horários | `js/config.js` → `address`, `hours` | Hoje são demonstrativos. |
| Mapa incorporado | `js/config.js` → `mapsEmbedUrl` | Cole a URL do iframe do Google Maps **somente com endereço real validado**. Ajuste também `mapsQuery`. |
| Redes sociais | `js/config.js` → `social` | Hoje apontam para a página inicial de cada rede. |
| Domínio | `index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt`, `sitemap.xml` | Hoje usam `https://clinica-erola.netlify.app/`. |
| Equipe | `index.html`, seção `#equipe` | Nomes e textos são fictícios. Preencha o **CRO** somente após validação. |
| Depoimentos | `index.html`, seção `#depoimentos` | São fictícios e identificados como tais. Troque por avaliações autorizadas por escrito. |
| Política de privacidade | `privacidade.html` | Texto demonstrativo: requer revisão jurídica (LGPD). |
| Schema.org | `index.html`, bloco `application/ld+json` | Só traz dados demonstrativos. Acrescente endereço, telefone e horários reais quando validados. |

## Fotografias

As imagens da homepage vêm do Pexels (licença gratuita para uso comercial, sem atribuição obrigatória) e são carregadas por URL. Três pontos exigem atenção:

- **Espaços reservados:** a foto da recepção (galeria) e as fotos da equipe são espaços reservados, porque não foi encontrada foto adequada com URL confirmada. Para preencher, adicione o arquivo em `assets/images/` e troque o bloco `.slot` por `<img src="assets/images/arquivo.jpg" alt="descrição">`.
- **Hospedagem própria:** para independência de terceiros e melhor desempenho, baixe as imagens, grave em `assets/images/` e troque as URLs em `index.html`.
- **Revisão visual:** confira o enquadramento de cada foto no navegador. Se uma imagem não carregar, o bloco mostra um fundo neutro no lugar.

## Agendamento (como funciona)

O formulário valida os campos e monta uma mensagem formatada. O visitante revisa os dados e toca em **Enviar pelo WhatsApp**, que abre uma conversa com a clínica. **Não há integração com agenda**: nenhum horário é confirmado pelo site, e a interface informa isso. Para integrar a uma agenda real no futuro, o ponto de extensão é a função `showReview()` em `js/booking.js`.

## Publicação na Netlify

Site estático, sem build. Em *Add new site → Import from Git*, selecione este repositório e deixe o comando de build vazio. O `netlify.toml` define a pasta de publicação (`.`) e os cabeçalhos de segurança. Alternativa: arraste a pasta do projeto em *Deploys*.

## Acessibilidade e desempenho

HTML semântico, hierarquia de títulos, labels em todos os campos, foco visível, navegação por teclado, modais nativos `<dialog>` (foco preso e Esc fecham), menu móvel com `aria-expanded`, contraste conferido e `prefers-reduced-motion` respeitado. Fontes via Google Fonts com `display=swap`; imagens abaixo da dobra com `loading="lazy"`.
