/**
 * main.js — InMaps FACAPE
 * Layout estilo Google Maps (sidebar clean na esquerda, mapa amplo na direita).
 * Sistema de navegação e rotas acessíveis de um local existente para outro.
 * Pronto para homologação e deploy em produção.
 */

import './css/style.css'
import { carregarDados } from './js/data/dataLoader.js'
import { inicializarMapa } from './js/map/mapEngine.js'
import {
  renderizarGrafo,
  destacarRota,
  limparRota,
  atualizarFiltros,
  realcarNo,
  realcarDestino,
} from './js/map/graphRenderer.js'
import { construirGrafo, calcularRota, encontrarNoMaisProximo } from './js/routing/pathfinder.js'
import { inicializarBusca } from './js/search/searchEngine.js'
import { svgHtml } from './js/ui/icons.js'

// ── 1. Injetar Estrutura HTML da Aplicação ───────────────────────────
document.querySelector('#app').innerHTML = `
<div id="app-layout">

  <!-- SIDEBAR (PAINEL ESQUERDO) -->
  <aside id="sidebar">

    <div id="sidebar-header">
      <div class="brand-row">
        <img src="${import.meta.env.BASE_URL}images/Icon_InMaps.png"
             alt="Logo InMaps"
             class="brand-logo" />
        <div class="brand-text">
          <div id="logo">InMaps</div>
          <div id="logo-sub">FACAPE · Navegação do Campus</div>
        </div>
      </div>
    </div>

    <!-- BUSCA RÁPIDA -->
    <div id="search-section">
      <div id="search-box">
        <input id="campo-busca" type="search" autocomplete="off"
               placeholder="Buscar bloco, banheiro, laboratório..." />
        <div id="resultados-busca" hidden></div>
      </div>
    </div>

    <!-- PAINEL DE INFORMAÇÕES DO LOCAL SELECIONADO & DESTINO -->
    <div id="painel-info">
      <button type="button" id="painel-info-toggle" class="painel-info-toggle"
              aria-label="Expandir informações do local"
              aria-expanded="false" aria-controls="painel-info-conteudo">
        <span class="painel-info-seta" aria-hidden="true">⌄</span>
      </button>
      <div id="painel-info-resumo" class="painel-info-resumo">Detalhes do local</div>
      <div id="painel-info-conteudo">
        <div class="painel-info-placeholder">
          <span class="placeholder-icone">${svgHtml('mapa', 28)}</span>
          <h4>Selecione um ponto de partida</h4>
          <p>Clique em qualquer local no mapa ou use a busca acima para ver detalhes e traçar sua rota acessível.</p>
        </div>
      </div>
    </div>

    <!-- FILTROS DE CAMADAS -->
    <div id="painel-filtros">
      <h3>Camadas Visíveis</h3>
      <label><input type="checkbox" id="filtro-pontos"  checked> <span class="filtro-icone cor-azul">${svgHtml('pin', 15)}</span> Pontos de Interesse</label>
      <label><input type="checkbox" id="filtro-tateis"         > <span class="filtro-icone cor-ambar">${svgHtml('pisoTatil', 15)}</span> Piso Tátil (com setas)</label>
      <label><input type="checkbox" id="filtro-rampas"         > <span class="filtro-icone cor-verde">${svgHtml('rampa', 15)}</span> Rampas de Acesso</label>
      <label><input type="checkbox" id="filtro-ruas"           > <span class="filtro-icone cor-cinza">${svgHtml('rua', 15)}</span> Vias / Ruas</label>
      <label><input type="checkbox" id="filtro-arestas"        > <span class="filtro-icone cor-cinza">${svgHtml('caminho', 15)}</span> Caminhos Gerais</label>
      <label><input type="checkbox" id="filtro-blocos"         > <span class="filtro-icone cor-indigo">${svgHtml('bloco', 15)}</span> Blocos do Campus</label>
    </div>

    <!-- LEGENDA DO MAPA -->
    <div id="legenda">
      <h3>Legenda</h3>
      <div class="legenda-item">
        <span class="legenda-pin" style="background:#0284c7">${svgHtml('pin', 12)}</span>
        Pontos de Interesse
      </div>
      <div class="legenda-item">
        <span class="legenda-pin" style="background:#1d4ed8;outline:2px dashed #22c55e;outline-offset:1px">${svgHtml('acessibilidade', 12)}</span>
        Local Adaptado / Acessível
      </div>
      <div class="legenda-item">
        <span class="legenda-cor" style="background:#f59e0b;height:4px"></span>
        Piso Tátil Acessível
      </div>
      <div class="legenda-item">
        <span class="legenda-cor" style="background:#22c55e"></span>
        Rampas de Acesso (R)
      </div>
      <div class="legenda-item">
        <span class="legenda-cor" style="background:#4285F4;height:4px"></span>
        Rota Acessível Calculada
      </div>
    </div>

  </aside>

  <!-- ÁREA DO MAPA (PAINEL DIREITO) -->
  <main id="mapa-area">
    <div id="mapa-container">

      <!-- SELO DE ACESSIBILIDADE NO MAPA -->
      <div id="selo-acessibilidade-mapa" aria-label="Mapa de Acessibilidade do Campus">
        <span class="selo-a11y-icone">${svgHtml('acessibilidade', 22)}</span>
        <div class="selo-a11y-texto">
          <strong>Mapa Acessível</strong>
          <span>Prioriza piso tátil e rampas</span>
        </div>
      </div>

      <!-- CONTROLES DE ZOOM ESTILO MAPS -->
      <div id="mapa-controles">
        <button id="btn-3d" aria-label="Alternar visualização 3D Maquete" title="Modo 3D Maquete">3D</button>
        <button id="zoom-in"  aria-label="Aumentar zoom"></button>
        <button id="zoom-out" aria-label="Diminuir zoom"></button>
        <button id="zoom-reset" aria-label="Redefinir visualização"></button>
      </div>

      <!-- Feedback de carregamento do mapa -->
      <div id="mapa-loading" role="status" aria-live="polite">
        <span class="mapa-loading-spinner" aria-hidden="true"></span>
        <strong>Carregando mapa...</strong>
        <span>Preparando a maquete e os caminhos</span>
      </div>

      <!-- VIEWPORT E CAMADA DE RENDERIZAÇÃO -->
      <div id="mapa-viewport">
        <div id="mapa-camada">
          <img id="mapa-imagem"
               src="${import.meta.env.BASE_URL}images/Mapa_Facape.webp"
               alt="Mapa do Campus da FACAPE"
               loading="eager" fetchpriority="high" decoding="async" />
        </div>
      </div>

    </div>
  </main>

</div>
`

// ── 2. Inicialização da Aplicação ────────────────────────────────────
async function iniciarApp() {
  const painelInfoConteudo = document.querySelector('#painel-info-conteudo')
  const painelInfo = document.querySelector('#painel-info')
  const painelInfoToggle = document.querySelector('#painel-info-toggle')
  const painelInfoResumo = document.querySelector('#painel-info-resumo')

  function recolherPainelInfo(recolhido) {
    if (!painelInfo) return
    painelInfo.classList.toggle('recolhido', recolhido)
    painelInfoToggle?.setAttribute('aria-expanded', String(!recolhido))
    painelInfoToggle?.setAttribute(
      'aria-label',
      recolhido ? 'Expandir informações do local' : 'Recolher informações do local'
    )
  }

  const ehMobile = window.matchMedia('(max-width: 700px)')
  // No celular, a maquete é a prioridade inicial: o cartão começa recolhido.
  if (ehMobile.matches) recolherPainelInfo(true)

  painelInfoToggle?.addEventListener('click', () => {
    recolherPainelInfo(!painelInfo.classList.contains('recolhido'))
  })

  const mapaLoading = document.querySelector('#mapa-loading')
  function finalizarCarregamentoMapa(erro = false) {
    if (!mapaLoading) return
    if (erro) {
      mapaLoading.classList.add('erro')
      mapaLoading.innerHTML = `
        <strong>Não foi possível carregar o mapa</strong>
        <span>Verifique sua conexão e tente novamente.</span>
        <button type="button" id="mapa-tentar-novamente">Tentar novamente</button>
      `
      mapaLoading.querySelector('#mapa-tentar-novamente')
        ?.addEventListener('click', () => window.location.reload())
      return
    }
    mapaLoading.classList.add('concluido')
    window.setTimeout(() => mapaLoading.remove(), 220)
  }

  // ── 3. Carregar todos os dados JSON ──────────────────────────────
  let dados
  try {
    dados = await carregarDados()
  } catch (err) {
    console.error('InMaps: erro ao carregar os dados JSON:', err)
    return
  }

  // ── 4. Inicializar motor de navegação do mapa ────────────────────
  const mapa = inicializarMapa()
  if (!mapa) return

  // ── 5. Renderizar Grafo e Camadas SVG ────────────────────────────
  const imagem = document.querySelector('#mapa-imagem')
  const camada = document.querySelector('#mapa-camada')

  let svgGrafo = null
  let grafo = null
  let localPartida = null
  let dropdownAbort = null

  function montarGrafo() {
    const larg = imagem.naturalWidth
    const alt  = imagem.naturalHeight
    if (!larg || !alt) return

    svgGrafo = renderizarGrafo(dados, camada, larg, alt)
    grafo = construirGrafo(dados.nos, dados.arestas, dados.nosTateis, dados.arestasTateis)
    finalizarCarregamentoMapa()

    // Aplica filtros iniciais (somente Pontos de Interesse visíveis — visual limpo)
    atualizarFiltros(svgGrafo, filtros)

    // ── Rota padrão ao abrir: Hall de Entrada → CAD ───────────────────
    // O professor pediu que essa rota já inicie selecionada ao abrir o mapa
    requestAnimationFrame(() => {
      const hallItem = dados.pontos?.find((p) => p.id === 'ponto-01')
      if (hallItem) {
        definirPontoPartida(hallItem, 'ponto')
        // Aguarda o DOM do cartão renderizar e seleciona CAD automaticamente
        requestAnimationFrame(() => {
          const sel = document.querySelector('#select-destino')
          if (sel) {
            sel.value = 'ponto-09'
            sel.dispatchEvent(new Event('change'))
          }
          // A rota inicial também não deve deixar o cartão aberto no mobile.
          if (ehMobile.matches) recolherPainelInfo(true)
        })
      }
    })

    // Clique direto no mapa: define o item clicado como ponto de partida
    svgGrafo.addEventListener('click', (ev) => {
      const pontoEl = ev.target.closest('.ponto-elemento')
      if (pontoEl) {
        ev.stopPropagation()
        const id = pontoEl.dataset.id
        const item = dados.pontos?.find((p) => p.id === id)
        if (item) definirPontoPartida(item, 'ponto')
        return
      }

      const blocoEl = ev.target.closest('.bloco-elemento')
      if (blocoEl) {
        ev.stopPropagation()
        const id = blocoEl.dataset.id
        const item = dados.blocos?.find((b) => b.id === id)
        if (item) definirPontoPartida(item, 'bloco')
        return
      }

      const rampaEl = ev.target.closest('.rampa-elemento')
      if (rampaEl) {
        ev.stopPropagation()
        const id = rampaEl.dataset.id
        const item = dados.rampas?.find((r) => r.id === id)
        if (item) definirPontoPartida(item, 'rampa')
        return
      }
    })
  }

  if (imagem.complete && imagem.naturalWidth > 0) {
    requestAnimationFrame(montarGrafo)
  } else if (imagem.complete) {
    finalizarCarregamentoMapa(true)
  } else {
    imagem.addEventListener('load', () => requestAnimationFrame(montarGrafo), { once: true })
    imagem.addEventListener('error', () => finalizarCarregamentoMapa(true), { once: true })
  }

  // ── 6. Montar Lista Ordenada de Locais ────────────────────────────
  const pontosOrdenados = [...(dados.pontos ?? [])].sort((a, b) =>
    (a.nome || a.id).localeCompare(b.nome || b.id, 'pt-BR')
  )

  const blocosOrdenados = [...(dados.blocos ?? [])].sort((a, b) =>
    (a.nome || a.id).localeCompare(b.nome || b.id, 'pt-BR')
  )

  function obterIconeDestino(item, categoria) {
    if (categoria === 'bloco') return { icone: 'bloco', cor: '#2563eb' }
    const tipo = item.tipo || 'pin'
    const nomeLower = (item.nome || '').toLowerCase()
    if (nomeLower.includes('acessivel') || nomeLower.includes('acessível')) {
      return { icone: 'acessibilidade', cor: '#1d4ed8' }
    }
    const icone = ['banheiro', 'laboratorio', 'auditorio', 'entrada', 'coordenacao', 'administrativo', 'servico', 'apoio', 'sala'].includes(tipo)
      ? tipo
      : 'pin'
    const cor = tipo === 'laboratorio' ? '#7c3aed' : tipo === 'entrada' ? '#16a34a' : '#0284c7'
    return { icone, cor }
  }

  function gerarOpcoesDestinoCustom(origemId) {
    const pontosFiltrados = pontosOrdenados.filter((p) => p.id !== origemId)
    const blocosFiltrados = blocosOrdenados.filter((b) => b.id !== origemId)

    const renderItem = (item, categoria) => {
      const nome = item.nome || item.id
      const { icone, cor } = obterIconeDestino(item, categoria)
      return `
        <button type="button" class="destino-opcao" role="option" data-value="${item.id}" data-nome="${nome.replace(/"/g, '&quot;')}">
          <span class="destino-opcao-icone" style="background:${cor}15;color:${cor}">${svgHtml(icone, 14)}</span>
          <span class="destino-opcao-nome">${nome}</span>
          <span class="destino-opcao-check">${svgHtml('check', 14)}</span>
        </button>
      `
    }

    const grupoPontos = pontosFiltrados.map((p) => renderItem(p, 'ponto')).join('')
    const grupoBlocos = blocosFiltrados.map((b) => renderItem(b, 'bloco')).join('')

    return `
      <div class="destino-grupo-titulo">Pontos de Interesse & Serviços</div>
      ${grupoPontos}
      <div class="destino-grupo-titulo">Blocos Acadêmicos</div>
      ${grupoBlocos}
    `
  }

  function encontrarLocalPorId(id) {
    if (!id) return null
    return (
      dados.pontos?.find((p) => p.id === id) ||
      dados.blocos?.find((b) => b.id === id) ||
      dados.rampas?.find((r) => r.id === id)
    )
  }

  function resolverNoGrafo(item) {
    if (!item) return null
    if (grafo[item.id]) return item.id
    if (item.posicao && grafo) {
      return encontrarNoMaisProximo(item.posicao, grafo)
    }
    return null
  }

  // ── 7. Definir Ponto de Partida e Exibir Painel ───────────────────
  function definirPontoPartida(item, categoria) {
    if (!item) return
    localPartida = item
    if (painelInfoResumo) painelInfoResumo.textContent = item.nome || item.id
    recolherPainelInfo(false)

    if (svgGrafo) {
      realcarNo(svgGrafo, item.id, true)
      limparRota(svgGrafo)
    }

    const titulo = item.nome || item.id
    const descricao = item.descricao || item.observacao || ''
    let tag = ''
    let iconeNome = 'pin'
    let iconeCor = '#0284c7'
    const ehHallDeEntrada = item.id === 'ponto-01'

    if (categoria === 'bloco') {
      iconeNome = 'bloco'
      iconeCor = '#2563eb'
      tag = `<span class="info-badge bloco">${svgHtml('bloco', 13)} Bloco do Campus</span>`
      if (item.acessivel) tag += ` <span class="info-badge acessivel">${svgHtml('acessibilidade', 13)} Acessível</span>`
    } else if (categoria === 'ponto') {
      const tipo = item.tipo || 'Ponto de Interesse'
      const ehAcessivel = (item.nome || '').toLowerCase().includes('acessivel') || (item.nome || '').toLowerCase().includes('acessível')
      iconeNome = ehAcessivel
        ? 'acessibilidade'
        : ['banheiro', 'laboratorio', 'auditorio', 'entrada', 'coordenacao', 'administrativo', 'servico', 'apoio', 'sala'].includes(tipo)
        ? tipo
        : 'pin'
      iconeCor = ehAcessivel ? '#1d4ed8' : tipo === 'laboratorio' ? '#7c3aed' : tipo === 'entrada' ? '#16a34a' : '#0284c7'
      tag = `<span class="info-badge ponto">${svgHtml(iconeNome, 13)} ${tipo.charAt(0).toUpperCase() + tipo.slice(1)}</span>`
      if (ehAcessivel) {
        tag += ` <span class="info-badge acessivel">${svgHtml('acessibilidade', 13)} Adaptado</span>`
      }
    } else if (categoria === 'rampa') {
      iconeNome = 'rampa'
      iconeCor = '#16a34a'
      tag = `<span class="info-badge rampa">${svgHtml('rampa', 13)} Rampa de Acesso</span>`
    }

    const html = `
      <div class="cartao-ponto${ehHallDeEntrada ? ' hall-destaque' : ''}">
        <div class="cartao-ponto-header">
          <div class="cartao-ponto-titulo-box">
            <span class="cartao-ponto-icone" style="background:${iconeCor}18;color:${iconeCor}">${svgHtml(iconeNome, ehHallDeEntrada ? 24 : 20)}</span>
            <div class="cartao-ponto-textos">
              <span class="ponto-subtitulo">Ponto de Partida</span>
              <h4>${titulo}</h4>
            </div>
          </div>
          <button id="btn-fechar-detalhe" class="btn-fechar-card" aria-label="Fechar detalhes" title="Fechar">${svgHtml('fechar', 14)}</button>
        </div>

        <div class="info-tags">${tag}</div>

        ${descricao ? `<p class="info-descricao">${descricao}</p>` : ''}

        <!-- ESCOLHA DO DESTINO -->
        <div class="secao-definir-destino">
          <label for="btn-destino-trigger">
            <span class="icone-destino">${svgHtml('destino', 14)}</span> Para onde deseja ir?
          </label>
          <div class="select-wrapper" id="destino-dropdown-wrapper">
            <input type="hidden" id="select-destino" value="" />
            <button type="button" id="btn-destino-trigger" class="destino-select-btn" aria-haspopup="listbox" aria-expanded="false">
              <span class="destino-btn-texto placeholder">Selecione para onde deseja ir...</span>
              <span class="destino-btn-seta" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </span>
            </button>
            <div id="destino-dropdown" class="destino-dropdown" role="listbox" hidden>
              <div class="destino-busca-box">
                <input type="search" id="destino-filtro-input" class="destino-filtro-input" placeholder="Filtrar destino..." autocomplete="off" />
              </div>
              <div class="destino-lista" id="destino-lista">
                ${gerarOpcoesDestinoCustom(item.id)}
              </div>
            </div>
          </div>

          <!-- CARD RESULTADO DA ROTA CALCULADA -->
          <div id="card-resultado-rota" hidden>
            <div class="rota-resumo-card">
              <div class="rota-resumo-header">
                <h4>Trajeto Encontrado</h4>
                <span class="badge-acessivel">${svgHtml('acessibilidade', 13)} Rota Acessível</span>
              </div>
              <div class="rota-metricas">
                <div class="metrica-item">
                  <span class="metrica-label">Distância:</span>
                  <strong id="rota-distancia">0 m</strong>
                </div>
                <div class="metrica-item">
                  <span class="metrica-label">Segmentos:</span>
                  <span id="rota-trechos">0</span>
                </div>
              </div>
              <div class="rota-dica-acessibilidade">
                ${svgHtml('check', 14)} <span>Trajeto prioriza piso tátil e rampas acessíveis.</span>
              </div>
              <button id="btn-limpar-rota-ativa" type="button" class="btn-limpar-rota">
                ${svgHtml('fechar', 13)} Limpar rota
              </button>
            </div>
          </div>
        </div>
      </div>
    `

    painelInfoConteudo.innerHTML = html

    // Fechar card
    document.querySelector('#btn-fechar-detalhe')?.addEventListener('click', () => {
      resetarPlaceholderInfo()
    })

    // Seleção de destino customizada
    const selectDestino = document.querySelector('#select-destino')
    const wrapperDestino = document.querySelector('#destino-dropdown-wrapper')
    const btnDestino = document.querySelector('#btn-destino-trigger')
    const btnDestinoTexto = btnDestino?.querySelector('.destino-btn-texto')
    const dropdownDestino = document.querySelector('#destino-dropdown')
    const filtroDestino = document.querySelector('#destino-filtro-input')
    const listaDestino = document.querySelector('#destino-lista')

    // O dropdown sai da árvore do painel (que usa backdrop-filter) e vai para
    // o body. Assim position:fixed usa o viewport real e não o painel como containing block.
    if (dropdownDestino && dropdownDestino.parentElement !== document.body) {
      document.body.appendChild(dropdownDestino)
    }

    function posicionarDropdownDestino() {
      if (!dropdownDestino || dropdownDestino.hidden || !btnDestino) return

      const visualViewport = window.visualViewport
      const viewportTop = visualViewport?.offsetTop ?? 0
      const viewportHeight = visualViewport?.height ?? window.innerHeight
      const viewportBottom = viewportTop + viewportHeight
      const margem = 10
      const espacamento = 8
      const ancora = btnDestino.getBoundingClientRect()
      const largura = Math.min(ancora.width, window.innerWidth - margem * 2)
      const esquerda = Math.max(margem, Math.min(ancora.left, window.innerWidth - largura - margem))
      const espacoAbaixo = viewportBottom - ancora.bottom - espacamento - margem
      const espacoAcima = ancora.top - viewportTop - espacamento - margem
      const ancoraVisivel = ancora.top < viewportBottom && ancora.bottom > viewportTop
      const abrirAbaixo = ancoraVisivel && espacoAbaixo >= 180
      const abrirAcima = ancoraVisivel && !abrirAbaixo && espacoAcima >= 180
      const alturaReal = abrirAbaixo ? espacoAbaixo : abrirAcima ? espacoAcima : viewportHeight - margem * 2
      const alturaDisponivel = Math.max(80, Math.min(420, alturaReal))
      const topo = abrirAbaixo
        ? ancora.bottom + espacamento
        : abrirAcima
          ? ancora.top - alturaDisponivel - espacamento
          : viewportBottom - alturaDisponivel - margem

      dropdownDestino.style.position = 'fixed'
      dropdownDestino.style.left = `${esquerda}px`
      dropdownDestino.style.width = `${largura}px`
      dropdownDestino.style.maxHeight = `${alturaDisponivel}px`
      dropdownDestino.style.top = `${Math.max(viewportTop + margem, Math.min(topo, viewportBottom - alturaDisponivel - margem))}px`
    }

    function fecharDropdownDestino({ devolverFoco = false } = {}) {
      if (!dropdownDestino || dropdownDestino.hidden) return
      dropdownDestino.hidden = true
      document.body.classList.remove('buscando-destino')
      btnDestino?.setAttribute('aria-expanded', 'false')
      wrapperDestino?.classList.remove('aberto')
      if (filtroDestino && document.activeElement === filtroDestino) filtroDestino.blur()
      if (devolverFoco) btnDestino?.focus({ preventScroll: true })
    }

    function abrirDropdownDestino() {
      if (!dropdownDestino) return
      dropdownDestino.hidden = false
      document.body.classList.add('buscando-destino')
      btnDestino?.setAttribute('aria-expanded', 'true')
      wrapperDestino?.classList.add('aberto')
      if (filtroDestino) {
        filtroDestino.value = ''
        filtrarOpcoesDestino('')
        posicionarDropdownDestino()
        requestAnimationFrame(() => {
          filtroDestino.focus({ preventScroll: true })
          // Recalcula após o teclado começar a alterar o viewport visual.
          requestAnimationFrame(posicionarDropdownDestino)
        })
      }
    }

    // O teclado virtual altera VisualViewport (especialmente no iOS). Escutar
    // ambos os eventos mantém a lista acima do teclado durante abrir/fechar/rotacionar.
    const atualizarPosicaoDropdown = () => {
      if (!dropdownDestino?.hidden) posicionarDropdownDestino()
    }
    window.addEventListener('resize', atualizarPosicaoDropdown, { passive: true })
    window.addEventListener('orientationchange', atualizarPosicaoDropdown, { passive: true })
    window.visualViewport?.addEventListener('resize', atualizarPosicaoDropdown, { passive: true })
    window.visualViewport?.addEventListener('scroll', atualizarPosicaoDropdown, { passive: true })

    function filtrarOpcoesDestino(termo) {
      if (!listaDestino) return
      const q = termo.trim().toLowerCase()
      const opcoes = listaDestino.querySelectorAll('.destino-opcao')
      opcoes.forEach((op) => {
        const nome = (op.dataset.nome || '').toLowerCase()
        op.hidden = q ? !nome.includes(q) : false
      })
      // Esconde títulos de grupo sem opções visíveis
      listaDestino.querySelectorAll('.destino-grupo-titulo').forEach((titulo) => {
        let prox = titulo.nextElementSibling
        let temVisivel = false
        while (prox && !prox.classList.contains('destino-grupo-titulo')) {
          if (prox.classList.contains('destino-opcao') && !prox.hidden) {
            temVisivel = true
            break
          }
          prox = prox.nextElementSibling
        }
        titulo.hidden = !temVisivel
      })
    }

    function atualizarVisualSelecao(idDestino) {
      if (!listaDestino || !btnDestinoTexto) return
      listaDestino.querySelectorAll('.destino-opcao').forEach((op) => {
        const ativo = op.dataset.value === idDestino
        op.classList.toggle('selecionada', ativo)
        op.setAttribute('aria-selected', ativo ? 'true' : 'false')
      })
      if (!idDestino) {
        btnDestinoTexto.textContent = 'Selecione para onde deseja ir...'
        btnDestinoTexto.classList.add('placeholder')
      } else {
        const local = encontrarLocalPorId(idDestino)
        btnDestinoTexto.textContent = local?.nome || idDestino
        btnDestinoTexto.classList.remove('placeholder')
      }
    }

    btnDestino?.addEventListener('click', (e) => {
      e.stopPropagation()
      if (dropdownDestino?.hidden) abrirDropdownDestino()
      else fecharDropdownDestino()
    })

    filtroDestino?.addEventListener('input', (e) => {
      filtrarOpcoesDestino(e.target.value)
    })

    filtroDestino?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fecharDropdownDestino()
    })

    listaDestino?.addEventListener('click', (e) => {
      const opcao = e.target.closest('.destino-opcao')
      if (!opcao || !selectDestino) return
      selectDestino.value = opcao.dataset.value
      fecharDropdownDestino()
      selectDestino.dispatchEvent(new Event('change'))
    })

    if (dropdownAbort) dropdownAbort.abort()
    dropdownAbort = new AbortController()

    document.addEventListener('click', (e) => {
      if (wrapperDestino && !wrapperDestino.contains(e.target) && !dropdownDestino?.contains(e.target)) {
        fecharDropdownDestino()
      }
    }, { capture: true, signal: dropdownAbort.signal })

    selectDestino?.addEventListener('change', (e) => {
      const idDestino = e.target.value
      atualizarVisualSelecao(idDestino)
      executarCalculoRota(item.id, idDestino)
    })

    // Limpar rota ativa
    const btnLimpar = document.querySelector('#btn-limpar-rota-ativa')
    btnLimpar?.addEventListener('click', () => {
      if (svgGrafo) limparRota(svgGrafo)
      const cardRes = document.querySelector('#card-resultado-rota')
      if (cardRes) cardRes.hidden = true
      if (selectDestino) {
        selectDestino.value = ''
        atualizarVisualSelecao('')
      }
    })

    if (item.posicao && mapa?.focarEm) {
      mapa.focarEm(item.posicao.x, item.posicao.y, 2.4)
    }
  }

  // ── 8. Execução do Cálculo de Rota Acessível ──────────────────────
  function executarCalculoRota(idOrigem, idDestino) {
    const cardResultadoRota = document.querySelector('#card-resultado-rota')
    const rotaDistancia = document.querySelector('#rota-distancia')
    const rotaTrechos = document.querySelector('#rota-trechos')

    if (!idOrigem || !idDestino || idOrigem === idDestino || !grafo) {
      if (svgGrafo) limparRota(svgGrafo)
      if (cardResultadoRota) cardResultadoRota.hidden = true
      return
    }

    const itemOrigem = encontrarLocalPorId(idOrigem)
    const itemDestino = encontrarLocalPorId(idDestino)

    if (!itemOrigem || !itemDestino) return

    const noOrigemId = resolverNoGrafo(itemOrigem)
    const noDestinoId = resolverNoGrafo(itemDestino)

    if (!noOrigemId || !noDestinoId) {
      alert('Não foi possível conectar os pontos à malha do mapa.')
      return
    }

    const resultado = calcularRota(grafo, noOrigemId, noDestinoId)

    if (!resultado || !resultado.caminho || resultado.caminho.length === 0) {
      if (cardResultadoRota) {
        cardResultadoRota.innerHTML = `
          <div class="rota-aviso-erro">
            <strong>Rota não encontrada</strong>
            <p>Não há conexão acessível direta entre os pontos selecionados.</p>
          </div>`
        cardResultadoRota.hidden = false
      }
      return
    }

    destacarRota(resultado.caminho, grafo, svgGrafo)
    realcarDestino(svgGrafo, idDestino, true)

    const ESCALA_METROS = 0.15
    const metros = Math.round(resultado.distancia * ESCALA_METROS)

    if (rotaDistancia) rotaDistancia.textContent = `~${metros} metros`
    if (rotaTrechos) rotaTrechos.textContent = `${resultado.caminho.length - 1} segmentos`
    if (cardResultadoRota) cardResultadoRota.hidden = false
    // Em telas pequenas, prioriza a visualização do caminho após calcular a rota.
    if (window.matchMedia('(max-width: 700px)').matches) recolherPainelInfo(true)

    // Centraliza a visão na origem do trajeto
    const noInicio = grafo[resultado.caminho[0]]?.no
    if (noInicio && mapa?.focarEm) {
      mapa.focarEm(noInicio.posicao.x, noInicio.posicao.y, 2.2)
    }
  }

  function resetarPlaceholderInfo() {
    localPartida = null
    if (painelInfoResumo) painelInfoResumo.textContent = 'Detalhes do local'
    recolherPainelInfo(false)
    if (svgGrafo) {
      realcarNo(svgGrafo, null, true)
      limparRota(svgGrafo)
    }
    painelInfoConteudo.innerHTML = `
      <div class="painel-info-placeholder">
        <span class="placeholder-icone">${svgHtml('mapa', 28)}</span>
        <h4>Selecione um ponto de partida</h4>
        <p>Clique em qualquer local no mapa ou use a busca acima para ver detalhes e traçar sua rota acessível.</p>
      </div>`
  }

  // ── 9. Busca Unificada Integrada ─────────────────────────────────
  inicializarBusca(dados, mapa, {}, (item) => {
    definirPontoPartida(item, item._categoria || 'ponto')
  })

  // ── 10. Filtros de Camadas ────────────────────────────────────────
  const filtros = {
    blocos:  false,
    pontos:  true,   // Apenas Pontos de Interesse visíveis por padrão — visual limpo
    tateis:  false,
    rampas:  false,
    ruas:    false,
    arestas: false,
  }

  function aplicarFiltros() {
    if (svgGrafo) atualizarFiltros(svgGrafo, filtros)
  }

  document.querySelector('#filtro-blocos').addEventListener('change',  (e) => { filtros.blocos  = e.target.checked; aplicarFiltros() })
  document.querySelector('#filtro-pontos').addEventListener('change',  (e) => { filtros.pontos  = e.target.checked; aplicarFiltros() })
  document.querySelector('#filtro-tateis').addEventListener('change',  (e) => { filtros.tateis  = e.target.checked; aplicarFiltros() })
  document.querySelector('#filtro-rampas').addEventListener('change',  (e) => { filtros.rampas  = e.target.checked; aplicarFiltros() })
  document.querySelector('#filtro-ruas').addEventListener('change',    (e) => { filtros.ruas    = e.target.checked; aplicarFiltros() })
  document.querySelector('#filtro-arestas').addEventListener('change', (e) => { filtros.arestas = e.target.checked; aplicarFiltros() })
}

iniciarApp()
