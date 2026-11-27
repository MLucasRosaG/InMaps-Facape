/**
 * icons.js — InMaps FACAPE
 * Biblioteca centralizada de ícones vetoriais SVG (sem emojis).
 * Fornece helpers tanto para HTML (sidebar, busca, cartões) quanto para o SVG do mapa.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Definição dos ícones em viewBox 0 0 24 24.
 * kind: 'stroke' (padrão Lucide) ou 'fill' (ícones sólidos como acessibilidade).
 */
export const ICON_DEFS = {
  acessibilidade: {
    kind: 'fill',
    paths: [
      'M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z',
      'M10.5 7.5a1.5 1.5 0 0 1 1.5-1.5h.2a1.5 1.5 0 0 1 1.46 1.15l.54 2.35h3.55a1 1 0 1 1 0 2h-3.1l.45 1.95 2.4 3.85a1.1 1.1 0 1 1-1.86 1.16l-2.08-3.34H10.5v-1.8h2.6l-.35-1.55H10.5V7.5Z',
      'M9.5 11.2a5.2 5.2 0 1 0 5.5 7.75 1 1 0 1 1 1.72 1.02A7.2 7.2 0 1 1 8.6 9.35a1 1 0 1 1 .9 1.85Z',
    ],
  },
  mapa: {
    kind: 'stroke',
    paths: [
      'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z',
      'M9 3v15',
      'M15 6v15',
    ],
  },
  pin: {
    kind: 'stroke',
    paths: [
      'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z',
      'M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    ],
  },
  banheiro: {
    kind: 'stroke',
    paths: [
      'M7 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
      'M5 9a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5H8v6H6v-6H5V9Z',
      'M17 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
      'M15.5 8h3l1 6h-1.5v6h-2v-6H14.5l1-6Z',
    ],
  },
  laboratorio: {
    kind: 'stroke',
    paths: [
      'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Z',
      'M8 21h8',
      'M12 17v4',
    ],
  },
  entrada: {
    kind: 'stroke',
    paths: [
      'M13 4h3a2 2 0 0 1 2 2v14',
      'M2 20h20',
      'M13 20V4L5 7v13',
      'M10 12h.01',
    ],
  },
  auditorio: {
    kind: 'stroke',
    paths: [
      'm3 11 18-5v12L3 14v-3Z',
      'M11.6 16.8a3 3 0 1 1-5.8-1.6',
    ],
  },
  coordenacao: {
    kind: 'stroke',
    paths: [
      'M22 10v6M2 10l10-5 10 5-10 5z',
      'M6 12v5c3 3 9 3 12 0v-5',
    ],
  },
  administrativo: {
    kind: 'stroke',
    paths: [
      'M3 21h18',
      'M5 21V10',
      'M9 21V10',
      'M15 21V10',
      'M19 21V10',
      'M2 10l10-7 10 7H2Z',
    ],
  },
  servico: {
    kind: 'stroke',
    paths: [
      'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Z',
      'M2 10h20',
      'M6 15h4',
    ],
  },
  apoio: {
    kind: 'stroke',
    paths: [
      'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z',
      'm3.3 7 8.7 5 8.7-5',
      'M12 22V12',
    ],
  },
  sala: {
    kind: 'stroke',
    paths: [
      'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20',
    ],
  },
  bloco: {
    kind: 'stroke',
    paths: [
      'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z',
      'M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2',
      'M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2',
      'M10 6h4',
      'M10 10h4',
      'M10 14h4',
      'M10 18h4',
    ],
  },
  rampa: {
    kind: 'stroke',
    paths: [
      'M3 19h18',
      'M4 19 20 8',
      'M15 8h5v5',
    ],
  },
  pisoTatil: {
    kind: 'fill',
    paths: [
      'M6 5a1.8 1.8 0 1 1 0 3.6A1.8 1.8 0 0 1 6 5Zm6 0a1.8 1.8 0 1 1 0 3.6A1.8 1.8 0 0 1 12 5Zm6 0a1.8 1.8 0 1 1 0 3.6A1.8 1.8 0 0 1 18 5Z',
      'M6 10.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Zm6 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Zm6 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Z',
      'M6 15.4a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Zm6 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Zm6 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Z',
    ],
  },
  rua: {
    kind: 'stroke',
    paths: [
      'M4 20 8 4',
      'M20 20 16 4',
      'M12 6v2',
      'M12 11v2',
      'M12 16v2',
    ],
  },
  caminho: {
    kind: 'stroke',
    paths: [
      'M12 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
      'M9 20l2-6 3 3v3',
      'M7 13l3-3 3 2 3-1',
    ],
  },
  destino: {
    kind: 'stroke',
    paths: [
      'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z',
      'M4 22v-7',
    ],
  },
  check: {
    kind: 'stroke',
    paths: [
      'M20 6 9 17l-5-5',
    ],
  },
  fechar: {
    kind: 'stroke',
    paths: [
      'M18 6 6 18',
      'M6 6l12 12',
    ],
  },
}

/**
 * Retorna string HTML de um <svg> vetorial pronto para inserção no DOM.
 */
export function svgHtml(nome, tamanho = 16, extraClass = '') {
  const def = ICON_DEFS[nome] || ICON_DEFS.pin
  const cls = extraClass ? ` class="ui-icon ${extraClass}"` : ' class="ui-icon"'
  const isFill = def.kind === 'fill'

  const attrs = isFill
    ? 'fill="currentColor" stroke="none"'
    : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'

  const paths = def.paths.map((d) => `<path d="${d}"/>`).join('')
  return `<svg${cls} width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" ${attrs} aria-hidden="true">${paths}</svg>`
}

/**
 * Cria um nó <g> SVG posicionado em (cx, cy) com o ícone escalado para o mapa.
 */
export function criarIconeSvgMapa(nome, cx, cy, tamanho = 13, cor = '#ffffff') {
  const def = ICON_DEFS[nome] || ICON_DEFS.pin
  const isFill = def.kind === 'fill'
  const escala = tamanho / 24
  const ox = cx - tamanho / 2
  const oy = cy - tamanho / 2

  const g = document.createElementNS(SVG_NS, 'g')
  g.setAttribute('transform', `translate(${ox}, ${oy}) scale(${escala})`)
  g.setAttribute('pointer-events', 'none')

  for (const d of def.paths) {
    const path = document.createElementNS(SVG_NS, 'path')
    path.setAttribute('d', d)
    if (isFill) {
      path.setAttribute('fill', cor)
      path.setAttribute('stroke', 'none')
    } else {
      path.setAttribute('fill', 'none')
      path.setAttribute('stroke', cor)
      path.setAttribute('stroke-width', '2.3')
      path.setAttribute('stroke-linecap', 'round')
      path.setAttribute('stroke-linejoin', 'round')
    }
    g.appendChild(path)
  }

  return g
}
