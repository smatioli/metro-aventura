const path = window.location.pathname.replace(/\/+$/, "") || "/";

if (path === "/metro-aventura") {
  document.title = "Metrô Aventura | Estação de Jogos";
  void import("./games/metro-aventura/main").then(({ startMetroAdventure }) => startMetroAdventure());
} else if (path === "/metro-no-mapa") {
  document.title = "Metrô no Mapa | Estação de Jogos";
  void import("./games/metro-no-mapa/main");
} else if (path === "/metro-explorador") {
  document.title = "Metrô Explorador | Estação de Jogos";
  void import("./games/metro-explorador/main");
} else if (path === "/quem-e-quem") {
  document.title = "Quem é Quem | Estação de Jogos";
  void import("./games/quem-e-quem/main");
} else if (path === "/silabas") {
  document.title = "Sílabas | Estação de Jogos";
  void import("./games/silabas/main");
} else if (path === "/jogo-da-memoria") {
  document.title = "Jogo da Memória | Estação de Jogos";
  void import("./games/jogo-da-memoria/main");
} else if (path === "/uno-metro") {
  document.title = "Uno do Metrô | Estação de Jogos";
  void import("./games/uno-metro/main");
} else if (path === "/escrever") {
  document.title = "Vamos Escrever | Estação de Jogos";
  void import("./games/escrever/main");
} else if (path === "/painel-do-carro") {
  document.title = "Painel do carro | Estação de Jogos";
  void import("./games/painel-do-carro/main");
} else if (path === "/dirigindo-o-polo") {
  document.title = "Dirigindo o Polo | Estação de Jogos";
  void import("./games/dirigindo-o-polo/main");
} else if (path === "/escalacao") {
  document.title = "Escalação | Estação de Jogos";
  void import("./games/escalacao/main");
} else if (path === "/placar") {
  document.title = "Placar | Estação de Jogos";
  void import("./games/placar/main");
} else {
  document.title = "Estação de Jogos";
  void import("./portal/main");
}
