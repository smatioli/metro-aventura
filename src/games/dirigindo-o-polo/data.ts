export type Point = readonly [number, number];
export interface Route { id: string; name: string; icon: string; destination: string; points: readonly Point[]; turns?: Record<number, 'left' | 'right'>; streets?: readonly string[] }
export interface RouteDefinition { id: string; name: string; icon: string; destination: string; file: string }
export const routeDefinitions: readonly RouteDefinition[] = [
  {id:'instituto-tea',name:'Vamos ao Instituto TEA',icon:'💙',destination:'Instituto TEA',file:'instituto-tea.geojson'},
  {id:'volta-instituto-tea',name:'Volta para casa do Instituto TEA',icon:'🏠',destination:'Casa',file:'volta-instituto-tea.geojson'},
  {id:'casa-vo-antonia',name:'Casa da vó Antônia',icon:'🏡',destination:'Casa da vó Antônia',file:'casa-vo-antonia.geojson'},
  {id:'casa-vo-fatima',name:'Casa da vó Fátima',icon:'🌷',destination:'Casa da vó Fátima',file:'casa-vo-fatima.geojson'},
  {id:'estadio-morumbi',name:'Estádio Morumbi',icon:'⚽',destination:'Estádio Morumbi',file:'estadio-morumbi.geojson'},
  {id:'escola-augusto-figueiredo',name:'Escola Augusto Figueiredo',icon:'🏫',destination:'Escola Augusto Figueiredo',file:'escola-augusto-figueiredo.geojson'},
  {id:'rota-nova',name:'Rota nova',icon:'🚗',destination:'Rua Professor João de Oliveira Torres',file:'rota-nova.geojson'},
];
