# LD Barbearia: site de agendamento (protótipo)

## Estrutura
- `index.html`: página base (só carrega o CSS, o JS e a `div#app`).
- `style.css`: todo o visual (tema escuro e dourado, responsivo, animações).
- `app.js`: toda a lógica e as telas (cliente e painel do barbeiro).
- `imagens/`: logotipos, foto do topo e foto do poste de barbeiro.

## Como abrir
Dê dois cliques em `index.html`. As fontes vêm do Google Fonts, então é preciso internet.
Para testar como site de verdade: `npx serve` dentro da pasta.

## Como publicar (grátis)
Arraste a pasta inteira para o Netlify Drop, ou suba em um repositório do GitHub e ative o GitHub Pages.

## Importante (limites do protótipo)
- Os dados (agendamentos, cortes, avaliações, folgas) ficam no navegador de cada pessoa (localStorage, chave `ld-barbearia-v3`). Cliente e barbeiro **não** compartilham a mesma agenda ainda.
- O acesso do barbeiro usa o PIN `1234` e não é seguro. Troque por login de verdade.
- Os dados do protótipo publicado no Claude não passam para este pacote: ao abrir `index.html` o site começa com os dados iniciais (tabela de preços já cadastrada).
- Vídeos no feed e avisos automáticos por WhatsApp dependem de servidor.

## Próximo passo sugerido
Ligar um backend (Supabase ou Firebase) com login do barbeiro e as tabelas: serviços, seções, agendamentos, folgas, pausas, avaliações e configurações do site.
