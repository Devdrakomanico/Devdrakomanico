# Santuário Digital 2.9 — candidato a lançamento

## Escopo
Revisão da lógica e da estrutura do portfólio, separação de CSS/JS locais, política de segurança de conteúdo (CSP), melhorias de foco e controles de animação. A conquista de API agora exige uma resposta válida.

## Evidências
- 40 verificações reproduzíveis de lógica e estrutura em DOM simulado, mais uma triagem privada dos identificadores conhecidos (41 verificações na sessão de revisão).
- JavaScript compilado e executado em ambiente de teste; sem requisições de API, avaliação dinâmica de comandos, scripts externos ou armazenamento persistente.
- CSP limita recursos aos arquivos locais e às imagens públicas do GitHub utilizadas na galeria. A política precisa ser confirmada em navegador real; não é uma garantia absoluta de segurança.
- GitHub Pages não estava ativado durante a revisão. Nenhuma publicação social foi efetuada.

## Reproduzir localmente (sem dependências de terceiros)
Com Node.js 18 ou superior:
```sh
node tests/sanctuary-smoke.mjs
```

A suíte simula elementos e eventos do navegador; não mede layout, desempenho, contraste, renderização SVG, CSP real, clipboard real ou compatibilidade entre engines.

## Checklist de homologação antes de divulgar
- [ ] Abrir o site em Chromium/Edge, Firefox e Safari quando disponível.
- [ ] Verificar larguras 320, 390, 768, 1024 e 1440 px, zoom 200%, navegação por teclado e ausência de rolagem horizontal não intencional.
- [ ] Conferir console e rede, CSP, imagens, idioma, filtros, simulador, API, cinco conquistas e controles de animação.
- [ ] Verificar redução de movimento, aba oculta, pausa fora da área visível, foco e leitura por tecnologias assistivas.
- [ ] Ativar Settings > Pages > Deploy from a branch > main > /(root), confirmar HTTPS, endereço, capa social e sitemap.
- [ ] Conferir contatos públicos da marca e nenhuma exposição de dados pessoais; preservar os projetos privados.
- [ ] Aprovar textos de divulgação e publicar apenas após confirmar o endereço acessível.

O projeto continua estático e não requer serviço pago adicional. O status RC não representa homologação visual ou lançamento oficial.
