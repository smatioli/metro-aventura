import "./style.css";
import { polo } from "../games/painel-do-carro/data";

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = `
  <main class="games-hub">
    <header class="hub-header">
      <span class="hub-mark" aria-hidden="true">JOGOS</span>
      <p class="eyebrow">ESTAÇÃO DE JOGOS</p>
      <h1>Qual aventura<br><em>vamos jogar?</em></h1>
      <p class="intro">Escolha um jogo para começar.</p>
    </header>

    <section class="games-grid" aria-label="Jogos disponíveis">
      <a class="game-card metro-card" href="/metro-aventura/">
        <span class="status available">DISPONÍVEL</span>
        <div class="metro-illustration" aria-hidden="true">
          <span class="rail rail-one"></span><span class="rail rail-two"></span>
          <div class="train"><i></i><i></i><b>1</b></div>
        </div>
        <div class="card-copy">
          <span class="game-number">JOGO 01</span>
          <h2>Metrô<br>Aventura</h2>
          <p>Escolha a linha, conduza o trem e complete sua viagem.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>

      <a class="game-card rail-map-card" href="/metro-no-mapa/">
        <div class="rail-map-illustration" aria-hidden="true"><span></span><span></span><span></span><b>🚇</b></div>
        <div class="card-copy">
          <h2>Metrô<br>no Mapa</h2>
          <p>Conduza o trem por São Paulo e acompanhe as estações no mapa de ruas.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>

      <a class="game-card news-card" href="/quem-e-quem/">
        <span class="status available">DISPONÍVEL</span>
        <div class="news-illustration" aria-hidden="true">
          <div class="press-card"><span>ADIVINHE</span><b>?</b></div>
          <div class="microphone"></div>
          <div class="signal">)))</div>
        </div>
        <div class="card-copy">
          <span class="game-number">JOGO 02</span>
          <h2>Quem é Quem</h2>
          <p>Escute a pergunta e descubra: jornalistas ou jogadores e times.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>

      <a class="game-card syllables-card" href="/silabas/">
        <span class="status available">DISPONÍVEL</span>
        <div class="syllables-illustration" aria-hidden="true">
          <span class="syllable-block">SI</span>
          <span class="plus">+</span>
          <span class="syllable-block second">LA</span>
          <span class="word-result">SÍLABA!</span>
        </div>
        <div class="card-copy">
          <span class="game-number">JOGO 03</span>
          <h2>Sílabas</h2>
          <p>Escolha os sons certos, complete palavras e avance pelos conjuntos.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>

      <a class="game-card explorador-card" href="/metro-explorador/">
        <span class="status available">DISPONÍVEL</span>
        <div class="explorador-illustration" aria-hidden="true">
          <div class="platform-strip-mini"></div>
          <div class="turnstile-mini"><span></span><span></span></div>
          <div class="walker-mini"><i></i><b></b></div>
        </div>
        <div class="card-copy">
          <span class="game-number">JOGO 04</span>
          <h2>Metrô<br>Explorador</h2>
          <p>Ande pela estação, valide o bilhete e embarque no trem até o destino.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>

      <a class="game-card memory-card-tile" href="/jogo-da-memoria/">
        <span class="status available">DISPONÍVEL</span>
        <div class="memory-illustration" aria-hidden="true">
          <div class="mini-card flipped"><span>🚈</span></div>
          <div class="mini-card"><span>?</span></div>
          <div class="mini-card flipped"><span>🚈</span></div>
        </div>
        <div class="card-copy">
          <span class="game-number">JOGO 05</span>
          <h2>Jogo da<br>Memória</h2>
          <p>Vire as cartas e encontre os pares de trens e companhias.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>

      <a class="game-card uno-card-tile" href="/uno-metro/">
        <span class="status available">DISPONÍVEL</span>
        <div class="uno-illustration" aria-hidden="true">
          <div class="mini-uno-card blue">5</div>
          <div class="mini-uno-card green">5</div>
          <div class="mini-uno-card wild">🔀</div>
        </div>
        <div class="card-copy">
          <span class="game-number">JOGO 06</span>
          <h2>Uno do<br>Metrô</h2>
          <p>Jogue as cartas dos trens combinando a linha ou o número até esvaziar a mão.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>
      <a class="game-card writing-card-tile" href="/escrever/">
        <span class="status available">DISPONÍVEL</span>
        <div class="writing-illustration" aria-hidden="true">
          <span class="mini-letter done">T</span>
          <span class="mini-letter done">E</span>
          <span class="mini-letter current">O</span>
        </div>
        <div class="card-copy">
          <span class="game-number">JOGO 07</span>
          <h2>Vamos<br>Escrever</h2>
          <p>Escolha uma foto de jogador, amigo, artista ou time e escreva o nome letra por letra.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>
      <a class="game-card car-card-tile" href="/painel-do-carro/">
        <span class="status available">DISPONÍVEL</span>
        <div class="car-illustration" aria-hidden="true"><span>D6</span><b>${polo.maxSpeed}<small>km/h</small></b></div>
        <div class="card-copy">
          <span class="game-number">JOGO 08</span>
          <h2>Painel do carro</h2>
          <p>Escolha o VW Polo, acelere e veja as marchas mudarem no painel.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>
      <a class="game-card placar-card-tile" href="/placar/">
        <span class="status available">DISPONÍVEL</span>
        <div class="placar-illustration" aria-hidden="true"><span>⚽</span><b>0 <i>×</i> 0</b></div>
        <div class="card-copy">
          <span class="game-number">JOGO 09</span>
          <h2>Placar</h2>
          <p>Escolha dois times, marque os gols e decida quem balança a rede.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>
      <a class="game-card car-card-tile" href="/dirigindo-o-polo/">
        <span class="status available">DISPONÍVEL</span>
        <div class="car-illustration" aria-hidden="true"><span>↶</span><b>VW<small>POLO</small></b></div>
        <div class="card-copy">
          <span class="game-number">JOGO 10</span>
          <h2>Dirigindo o Polo</h2>
          <p>Escolha um passeio, acompanhe o mapa e vire o volante nas curvas.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>
      <a class="game-card placar-card-tile" href="/escalacao/">
        <span class="status available">DISPONÍVEL</span>
        <div class="placar-illustration" aria-hidden="true"><img src="/games/jogo-da-memoria/img/times/sao-paulo.png" alt="" style="width:110px;height:110px;object-fit:contain"></div>
        <div class="card-copy">
          <span class="game-number">JOGO 11</span>
          <h2>Escalação</h2>
          <p>Escolha os jogadores do São Paulo e monte seu time no campinho.</p>
          <strong>JOGAR AGORA <span>→</span></strong>
        </div>
      </a>
    </section>

    <footer>Três mundos, muitas descobertas.</footer>
  </main>
`;
