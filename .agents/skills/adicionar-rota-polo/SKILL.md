---
name: adicionar-rota-polo
description: Adicione um passeio ao Dirigindo o Polo, desde a exportação do GeoJSON no OpenStreetMap até o preparo dos nomes de ruas, cadastro e teste. Use também quando o usuário já trouxer o GeoJSON exportado.
---

# Adicionar uma rota ao Dirigindo o Polo

## Obter o percurso

1. Use o GeoJSON fornecido pelo usuário quando ele já tiver exportado a rota do OpenStreetMap. Se ainda precisar gerar o arquivo, abra a tela de rotas, selecione **Carro** e informe a origem e o destino. Confira no mapa o sentido e o trajeto escolhido. Use **Baixar rota como GeoJSON**, abaixo do itinerário. [Rotas no OpenStreetMap](https://www.openstreetmap.org/directions)
2. Confira se o arquivo é uma `Feature` com geometria `LineString` e pelo menos dois pontos distintos em ordem de partida a chegada. As coordenadas seguem a ordem `[longitude, latitude]`. Se o arquivo contiver uma `FeatureCollection`, salve a `Feature` correspondente ao percurso escolhido, preservando a geometria. Se já estiver no formato esperado, preserve todo o conteúdo do arquivo.
3. Escolha um identificador único com letras minúsculas ASCII, números e hífens. Salve o percurso em `public/routes/<id>.geojson`. [Leitor do percurso](../../../src/games/dirigindo-o-polo/navigation.ts)

## Preparar o mapa e cadastrar o passeio

1. Siga os comandos de preparo do repositório com o novo identificador e arquivo. `prepare-polo-queries.py` produz a consulta para obter as vias da Overpass API. `prepare-polo-route.py` usa a resposta com geometrias para gerar `public/routes/<id>-streets.json` e `public/routes/<id>-navigation.json`. Se a consulta exceder o limite do serviço, divida a área em recortes com sobreposição e combine as vias por ID antes do preparo. Registre a fonte e a data efetivas dos dados. [Comandos de preparo](../../../docs/dirigindo-o-polo.md#passeios-fixos)
2. Confira os trechos em `unmatchedSegments` e investigue os nomes nas proximidades de cruzamentos e vias paralelas. Os testes exigem mapa com vias e um nome de rua preenchido para cada trecho, após a remoção de pontos repetidos. Complete trechos pendentes com dados da via correspondente e mantenha os índices pendentes explícitos quando a fonte for insuficiente. [Testes de passeios](../../../src/games/dirigindo-o-polo/routes.test.ts)
3. Adicione uma entrada a `routeDefinitions` com `id`, `name`, `icon`, `destination` e `file`. Use nomes em pt-BR e o mesmo identificador para os arquivos auxiliares. Atualize a tabela de passeios com a cobertura dos nomes de ruas. [Cadastro](../../../src/games/dirigindo-o-polo/data.ts), [documentação dos passeios](../../../docs/dirigindo-o-polo.md#passeios-fixos)

## Verificar

- Rode `npm test` e `npm run build`. Os testes de passeios incluem automaticamente a nova entrada e simulam as conversões até a chegada. Confira os três arquivos em `dist/routes/`.
- Abra `/dirigindo-o-polo/` no servidor local. Selecione o novo passeio, passe pela tela de código e confira o mapa, o nome da rua e a primeira instrução. Teste uma conversão quando houver. Informe o que foi verificado e qualquer trecho ou associação pendente.
