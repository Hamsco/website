import * as THREE from 'three'

import { buildHamscoMascotRig, type AnimatedMascotRig } from './buildHamscoMascot'

export interface PalletOriginPreset {
  id: 'costco' | 'amazon' | 'walmart'
  name: string
  cargoLabel: string
  summary: string
  catalogHref: string
  fallbackImage: string
  accentHex: string
  strapHex: string
  badgeCode: string
}

export const PALLET_PRESETS: PalletOriginPreset[] = [
  {
    id: 'costco',
    name: 'Costco',
    cargoLabel: 'Hogar y electrodomésticos',
    summary: 'Tarima emplayada de saldos y retornos seleccionados para mayoreo.',
    catalogHref: '/catalogo?origen=costco',
    fallbackImage: '/images/pallets/pallet-costco.jpg',
    accentHex: '#B45404',
    strapHex: '#FBA904',
    badgeCode: 'CST-MX',
  },
  {
    id: 'amazon',
    name: 'Amazon',
    cargoLabel: 'Electrónica y paquetería',
    summary: 'Cajas variadas de devolución revisada y excedentes de almacén.',
    catalogHref: '/catalogo?origen=amazon',
    fallbackImage: '/images/pallets/pallet-amazon.jpg',
    accentHex: '#FBA904',
    strapHex: '#2E2B28',
    badgeCode: 'AMZ-MX',
  },
  {
    id: 'walmart',
    name: 'Walmart',
    cargoLabel: 'Saldos mixtos mayoreo',
    summary: 'Lotes comerciales de alta rotación con origen y condición declarados.',
    catalogHref: '/catalogo?origen=walmart',
    fallbackImage: '/images/pallets/pallet-walmart.jpg',
    accentHex: '#3E5F94',
    strapHex: '#587CB4',
    badgeCode: 'WMT-MX',
  },
]

interface CartonSpec {
  w: number
  h: number
  d: number
  x: number
  y: number
  z: number
  rotY?: number
  tier: number
  tone: 'kraft' | 'kraftDark' | 'kraftLight' | 'retailWhite' | 'retailSlate'
  hasLabel?: boolean
}

export interface AnimatedPalletRig {
  root: THREE.Group
  cargoGroup: THREE.Group
  cartons: Array<{ mesh: THREE.Mesh; restY: number; tier: number }>
  wrapGroup: THREE.Group
  preset: PalletOriginPreset
}

export interface PalletSceneBundle {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  stagePivot: THREE.Group
  haulerGroup: THREE.Group
  mascotRig: AnimatedMascotRig
  rigs: AnimatedPalletRig[]
  floorTex: THREE.CanvasTexture
  bayWallGroup: THREE.Group
  dispose: () => void
}

function createWoodTexture(stamped: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  // Warm pine wood base
  const grad = ctx.createLinearGradient(0, 0, 512, 0)
  grad.addColorStop(0, stamped ? '#BC8C52' : '#CFA168')
  grad.addColorStop(0.5, stamped ? '#C8975C' : '#D9AE76')
  grad.addColorStop(1, stamped ? '#B58349' : '#C7975D')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 256)

  // Wood grain fibers
  for (let i = 0; i < 110; i++) {
    const y = (i / 110) * 256
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(112, 68, 28, 0.16)' : 'rgba(255, 240, 214, 0.14)'
    ctx.lineWidth = 1 + (i % 3) * 0.65
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin(x * 0.015 + i * 0.7) * 2.5
      ctx.lineTo(x, y + wave)
    }
    ctx.stroke()
  }

  // Subtle plank edge bevel shading
  ctx.fillStyle = 'rgba(72, 42, 16, 0.18)'
  ctx.fillRect(0, 0, 512, 6)
  ctx.fillRect(0, 250, 512, 6)

  // Industrial pallet stencil on stringer faces
  if (stamped) {
    ctx.save()
    ctx.fillStyle = 'rgba(46, 35, 24, 0.72)'
    ctx.strokeStyle = 'rgba(46, 35, 24, 0.72)'
    ctx.lineWidth = 3
    ctx.strokeRect(42, 74, 152, 108)
    ctx.font = '900 28px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('HAMSCO', 118, 122)
    ctx.font = '700 18px system-ui, sans-serif'
    ctx.fillText('MX · HT', 118, 156)

    ctx.font = '800 24px system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('TARIMA CERTIFICADA', 226, 124)
    ctx.font = '600 16px system-ui, sans-serif'
    ctx.fillText('120 × 100 CM · MAYOREO', 226, 154)
    ctx.restore()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function createCartonSideTexture(
  tone: CartonSpec['tone'],
  accentHex: string,
  badgeCode: string,
  hasLabel: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const palettes: Record<CartonSpec['tone'], [string, string, string]> = {
    kraft: ['#CFA574', '#C49663', '#B0824F'],
    kraftDark: ['#BC8E5B', '#AF814D', '#986C3C'],
    kraftLight: ['#DAB689', '#CFA778', '#BA9163'],
    retailWhite: ['#F5F0E6', '#ECE4D6', '#DCD2C1'],
    retailSlate: ['#E7ECF2', '#D8E0EA', '#C2CEDD'],
  }

  const [c1, c2, border] = palettes[tone]
  const bg = ctx.createLinearGradient(0, 0, 512, 512)
  bg.addColorStop(0, c1)
  bg.addColorStop(1, c2)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 512)

  // Subtle corrugated fiber texture
  for (let i = 0; i < 65; i++) {
    const y = (i / 65) * 512
    ctx.fillStyle = i % 2 === 0 ? 'rgba(62, 42, 22, 0.03)' : 'rgba(255, 255, 255, 0.035)'
    ctx.fillRect(0, y, 512, 3)
  }

  // Edge crease frame so stacked boxes remain crisp and legible
  ctx.strokeStyle = border
  ctx.lineWidth = 10
  ctx.strokeRect(5, 5, 502, 502)

  // Retail box subtle color band
  if (tone === 'retailWhite' || tone === 'retailSlate') {
    ctx.fillStyle = accentHex
    ctx.fillRect(10, 10, 492, 46)
    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    ctx.font = '800 22px system-ui, sans-serif'
    ctx.fillText(`LOTE ${badgeCode}`, 28, 41)
  }

  // Packing tape flap on top center
  ctx.fillStyle = tone === 'kraftDark' ? 'rgba(46, 43, 40, 0.62)' : 'rgba(232, 206, 168, 0.55)'
  ctx.fillRect(216, 0, 80, 62)

  // Crisp thermal shipping label
  if (hasLabel) {
    ctx.save()
    ctx.fillStyle = '#FCFBF8'
    ctx.strokeStyle = 'rgba(46, 43, 40, 0.25)'
    ctx.lineWidth = 3
    ctx.fillRect(36, 92, 214, 152)
    ctx.strokeRect(36, 92, 214, 152)

    // Accent strip on label
    ctx.fillStyle = accentHex
    ctx.fillRect(36, 92, 214, 24)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = '800 14px system-ui, sans-serif'
    ctx.fillText(`HAMSCO · ${badgeCode}`, 46, 109)

    ctx.fillStyle = '#2E2B28'
    ctx.font = '700 15px system-ui, sans-serif'
    ctx.fillText('VERIFICADO ALMACÉN', 46, 140)
    ctx.font = '600 12px monospace'
    ctx.fillStyle = '#5F5A54'
    ctx.fillText('SKU-MX-2026 · LOTE', 46, 160)

    // Vector barcode
    ctx.fillStyle = '#2E2B28'
    const barPattern = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 2, 4, 1, 2, 3, 1, 2]
    let bx = 48
    for (let i = 0; i < barPattern.length; i++) {
      const bw = barPattern[i] * 2.2
      if (i % 2 === 0) {
        ctx.fillRect(bx, 176, bw, 46)
      }
      bx += bw + 2.5
    }
    ctx.restore()
  }

  // Handling icons (bottom-right)
  ctx.save()
  ctx.strokeStyle = 'rgba(62, 46, 30, 0.52)'
  ctx.fillStyle = 'rgba(62, 46, 30, 0.52)'
  ctx.lineWidth = 4
  // Two upward arrows ("Este lado arriba")
  const ax = 414
  const ay = 428
  for (const offset of [0, 26]) {
    ctx.beginPath()
    ctx.moveTo(ax + offset, ay + 28)
    ctx.lineTo(ax + offset, ay)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(ax + offset - 8, ay + 10)
    ctx.lineTo(ax + offset, ay - 2)
    ctx.lineTo(ax + offset + 8, ay + 10)
    ctx.fill()
  }
  ctx.fillRect(ax - 12, ay + 36, 52, 5)
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function createCartonTopTexture(
  tone: CartonSpec['tone'],
  tapeColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const baseColors: Record<CartonSpec['tone'], string> = {
    kraft: '#D3AB7B',
    kraftDark: '#C29461',
    kraftLight: '#DFBC91',
    retailWhite: '#F5F0E6',
    retailSlate: '#E6ECF3',
  }

  ctx.fillStyle = baseColors[tone]
  ctx.fillRect(0, 0, 512, 512)

  // Box flap seam line
  ctx.strokeStyle = 'rgba(72, 48, 24, 0.32)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, 256)
  ctx.lineTo(512, 256)
  ctx.stroke()

  // Center packing tape strip
  ctx.fillStyle = tapeColor
  ctx.fillRect(0, 224, 512, 64)

  // Subtle edge outline
  ctx.strokeStyle = 'rgba(92, 64, 34, 0.28)'
  ctx.lineWidth = 10
  ctx.strokeRect(5, 5, 502, 502)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const grad = ctx.createRadialGradient(128, 128, 24, 128, 128, 122)
  grad.addColorStop(0, 'rgba(46, 38, 30, 0.36)')
  grad.addColorStop(0.55, 'rgba(46, 38, 30, 0.18)')
  grad.addColorStop(1, 'rgba(46, 38, 30, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)

  const tex = new THREE.CanvasTexture(canvas)
  return tex
}

function createLoadingBayFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  ctx.fillStyle = '#F3EDE3'
  ctx.fillRect(0, 0, 1024, 512)

  // Crisp warehouse concrete slab joints so floor rolling motion reads immediately
  ctx.strokeStyle = 'rgba(138, 118, 98, 0.38)'
  ctx.lineWidth = 3
  for (let x = 0; x <= 1024; x += 128) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 512)
    ctx.stroke()
  }

  // Warm amber loading-bay lane stripes
  ctx.fillStyle = 'rgba(251, 169, 4, 0.52)'
  ctx.fillRect(0, 108, 1024, 12)
  ctx.fillRect(0, 392, 1024, 12)

  // Subtle dashed inner lane markers
  ctx.fillStyle = 'rgba(180, 84, 4, 0.24)'
  for (let x = 20; x < 1024; x += 128) {
    ctx.fillRect(x, 134, 56, 5)
    ctx.fillRect(x, 373, 56, 5)
  }

  // Forward directional warehouse chevrons (>>>) making rolling motion unmistakable
  ctx.strokeStyle = 'rgba(180, 84, 4, 0.28)'
  ctx.lineWidth = 8
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let x = 64; x < 1024; x += 128) {
    ctx.beginPath()
    ctx.moveTo(x - 16, 224)
    ctx.lineTo(x + 12, 256)
    ctx.lineTo(x - 16, 288)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.repeat.set(3, 1)
  tex.anisotropy = 4
  return tex
}

function getCartonLayout(presetId: PalletOriginPreset['id']): CartonSpec[] {
  const deckTop = 0.165

  if (presetId === 'costco') {
    // Bold home & appliance cartons (Costco wholesale profile)
    return [
      // Tier 0
      { w: 0.64, h: 0.44, d: 0.54, x: -0.33, y: deckTop + 0.22, z: -0.27, tier: 0, tone: 'retailWhite', hasLabel: true },
      { w: 0.62, h: 0.44, d: 0.54, x: 0.33, y: deckTop + 0.22, z: -0.27, tier: 0, tone: 'kraft', hasLabel: true },
      { w: 0.64, h: 0.44, d: 0.52, x: -0.33, y: deckTop + 0.22, z: 0.28, tier: 0, tone: 'kraftDark', hasLabel: true },
      { w: 0.62, h: 0.44, d: 0.52, x: 0.33, y: deckTop + 0.22, z: 0.28, tier: 0, tone: 'retailWhite', hasLabel: true },
      // Tier 1
      { w: 0.74, h: 0.40, d: 0.52, x: -0.28, y: deckTop + 0.64, z: -0.27, rotY: 0.015, tier: 1, tone: 'kraftLight', hasLabel: true },
      { w: 0.52, h: 0.40, d: 0.52, x: 0.38, y: deckTop + 0.64, z: -0.27, tier: 1, tone: 'kraft', hasLabel: false },
      { w: 0.56, h: 0.40, d: 0.52, x: -0.36, y: deckTop + 0.64, z: 0.27, tier: 1, tone: 'retailWhite', hasLabel: true },
      { w: 0.70, h: 0.40, d: 0.52, x: 0.29, y: deckTop + 0.64, z: 0.27, rotY: -0.012, tier: 1, tone: 'kraftDark', hasLabel: true },
      // Tier 2
      { w: 0.64, h: 0.34, d: 0.50, x: -0.32, y: deckTop + 1.01, z: 0.0, rotY: 0.01, tier: 2, tone: 'kraft', hasLabel: true },
      { w: 0.58, h: 0.30, d: 0.48, x: 0.32, y: deckTop + 0.99, z: -0.24, tier: 2, tone: 'retailWhite', hasLabel: true },
      { w: 0.56, h: 0.36, d: 0.46, x: 0.33, y: deckTop + 1.02, z: 0.26, rotY: -0.02, tier: 2, tone: 'kraftLight', hasLabel: true },
    ]
  }

  if (presetId === 'amazon') {
    // High-density mixed parcel cartons (Amazon fulfillment profile)
    return [
      // Tier 0
      { w: 0.44, h: 0.34, d: 0.50, x: -0.44, y: deckTop + 0.17, z: -0.28, tier: 0, tone: 'kraft', hasLabel: true },
      { w: 0.42, h: 0.34, d: 0.50, x: 0.01, y: deckTop + 0.17, z: -0.28, tier: 0, tone: 'kraftDark', hasLabel: true },
      { w: 0.42, h: 0.34, d: 0.50, x: 0.45, y: deckTop + 0.17, z: -0.28, tier: 0, tone: 'kraftLight', hasLabel: false },
      { w: 0.56, h: 0.34, d: 0.52, x: -0.37, y: deckTop + 0.17, z: 0.26, tier: 0, tone: 'kraftDark', hasLabel: true },
      { w: 0.68, h: 0.34, d: 0.52, x: 0.28, y: deckTop + 0.17, z: 0.26, tier: 0, tone: 'kraft', hasLabel: true },
      // Tier 1
      { w: 0.62, h: 0.32, d: 0.48, x: -0.34, y: deckTop + 0.50, z: -0.27, rotY: 0.018, tier: 1, tone: 'kraftLight', hasLabel: true },
      { w: 0.60, h: 0.32, d: 0.48, x: 0.32, y: deckTop + 0.50, z: -0.27, tier: 1, tone: 'kraft', hasLabel: true },
      { w: 0.42, h: 0.32, d: 0.50, x: -0.43, y: deckTop + 0.50, z: 0.26, tier: 1, tone: 'kraft', hasLabel: true },
      { w: 0.44, h: 0.32, d: 0.50, x: 0.02, y: deckTop + 0.50, z: 0.26, rotY: -0.015, tier: 1, tone: 'kraftDark', hasLabel: true },
      { w: 0.38, h: 0.32, d: 0.50, x: 0.45, y: deckTop + 0.50, z: 0.26, tier: 1, tone: 'kraftLight', hasLabel: true },
      // Tier 2
      { w: 0.48, h: 0.30, d: 0.46, x: -0.40, y: deckTop + 0.81, z: -0.25, tier: 2, tone: 'kraftDark', hasLabel: true },
      { w: 0.72, h: 0.30, d: 0.46, x: 0.24, y: deckTop + 0.81, z: -0.25, rotY: -0.01, tier: 2, tone: 'kraft', hasLabel: true },
      { w: 0.62, h: 0.30, d: 0.48, x: -0.32, y: deckTop + 0.81, z: 0.25, tier: 2, tone: 'kraftLight', hasLabel: true },
      { w: 0.56, h: 0.30, d: 0.48, x: 0.32, y: deckTop + 0.81, z: 0.25, rotY: 0.02, tier: 2, tone: 'kraft', hasLabel: true },
      // Tier 3 (parcel cap)
      { w: 0.52, h: 0.24, d: 0.42, x: -0.31, y: deckTop + 1.08, z: -0.14, rotY: 0.03, tier: 3, tone: 'kraft', hasLabel: true },
      { w: 0.46, h: 0.28, d: 0.40, x: 0.26, y: deckTop + 1.10, z: 0.16, rotY: -0.025, tier: 3, tone: 'kraftDark', hasLabel: true },
      { w: 0.36, h: 0.20, d: 0.34, x: 0.28, y: deckTop + 1.06, z: -0.26, rotY: 0.02, tier: 3, tone: 'kraftLight', hasLabel: false },
    ]
  }

  // Walmart (mixed wholesale retail master cartons)
  return [
    // Tier 0
    { w: 0.64, h: 0.40, d: 0.52, x: -0.33, y: deckTop + 0.20, z: -0.27, tier: 0, tone: 'retailSlate', hasLabel: true },
    { w: 0.62, h: 0.40, d: 0.52, x: 0.33, y: deckTop + 0.20, z: -0.27, tier: 0, tone: 'kraft', hasLabel: true },
    { w: 0.54, h: 0.40, d: 0.52, x: -0.38, y: deckTop + 0.20, z: 0.27, tier: 0, tone: 'kraftLight', hasLabel: true },
    { w: 0.72, h: 0.40, d: 0.52, x: 0.28, y: deckTop + 0.20, z: 0.27, tier: 0, tone: 'retailSlate', hasLabel: true },
    // Tier 1
    { w: 0.52, h: 0.38, d: 0.50, x: -0.38, y: deckTop + 0.59, z: -0.26, tier: 1, tone: 'kraftDark', hasLabel: true },
    { w: 0.72, h: 0.38, d: 0.50, x: 0.27, y: deckTop + 0.59, z: -0.26, rotY: -0.012, tier: 1, tone: 'retailSlate', hasLabel: true },
    { w: 0.68, h: 0.38, d: 0.50, x: -0.30, y: deckTop + 0.59, z: 0.26, rotY: 0.014, tier: 1, tone: 'kraft', hasLabel: true },
    { w: 0.54, h: 0.38, d: 0.50, x: 0.35, y: deckTop + 0.59, z: 0.26, tier: 1, tone: 'kraftLight', hasLabel: false },
    // Tier 2
    { w: 0.60, h: 0.34, d: 0.48, x: -0.33, y: deckTop + 0.95, z: -0.23, tier: 2, tone: 'retailSlate', hasLabel: true },
    { w: 0.58, h: 0.34, d: 0.48, x: 0.31, y: deckTop + 0.95, z: -0.23, rotY: 0.015, tier: 2, tone: 'kraft', hasLabel: true },
    { w: 0.64, h: 0.34, d: 0.48, x: -0.30, y: deckTop + 0.95, z: 0.25, tier: 2, tone: 'kraftDark', hasLabel: true },
    { w: 0.52, h: 0.30, d: 0.46, x: 0.33, y: deckTop + 0.93, z: 0.25, rotY: -0.018, tier: 2, tone: 'retailWhite', hasLabel: true },
  ]
}

export function buildPalletScene(): PalletSceneBundle {
  const disposables: Array<{ dispose: () => void }> = []
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item)
    return item
  }

  const scene = new THREE.Scene()
  const bgColor = new THREE.Color('#F6F2EA')
  scene.background = bgColor
  scene.fog = new THREE.Fog('#F6F2EA', 6.4, 13.5)

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40)
  camera.position.set(0, 1.68, 4.65)
  camera.lookAt(0, 0.68, 0)

  // Warm industrial studio lighting
  const hemiLight = new THREE.HemisphereLight('#FFFBF2', '#D9C2BC', 1.25)
  scene.add(hemiLight)

  const keyLight = new THREE.DirectionalLight('#FFF3DC', 1.85)
  keyLight.position.set(3.8, 6.2, 4.4)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(1024, 1024)
  keyLight.shadow.camera.near = 1
  keyLight.shadow.camera.far = 16
  keyLight.shadow.camera.left = -4.2
  keyLight.shadow.camera.right = 4.2
  keyLight.shadow.camera.top = 3.5
  keyLight.shadow.camera.bottom = -3.5
  keyLight.shadow.bias = -0.0005
  keyLight.shadow.radius = 3
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight('#84A7DA', 0.72)
  rimLight.position.set(-4.5, 3.2, -3.5)
  scene.add(rimLight)

  const fillLight = new THREE.DirectionalLight('#FCD478', 0.42)
  fillLight.position.set(2.5, 1.2, -2.8)
  scene.add(fillLight)

  // Loading bay studio floor
  const floorTex = track(createLoadingBayFloorTexture())
  const floorGeo = track(new THREE.PlaneGeometry(24, 10))
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.94,
      metalness: 0.02,
    }),
  )
  const floor = new THREE.Mesh(floorGeo, floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0
  floor.receiveShadow = true
  scene.add(floor)

  // Shared wood pallet materials & geometries
  const woodDeckTex = track(createWoodTexture(false))
  const woodStringerTex = track(createWoodTexture(true))
  const woodDeckMat = track(
    new THREE.MeshStandardMaterial({
      map: woodDeckTex,
      roughness: 0.84,
      metalness: 0.02,
    }),
  )
  const woodStringerMat = track(
    new THREE.MeshStandardMaterial({
      map: woodStringerTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
  )
  const shadowTex = track(createContactShadowTexture())
  const shadowGeo = track(new THREE.PlaneGeometry(2.1, 1.85))
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    }),
  )

  const topSlatGeo = track(new THREE.BoxGeometry(1.42, 0.026, 0.135))
  const bottomBoardGeo = track(new THREE.BoxGeometry(1.42, 0.024, 0.145))
  const stringerBeamGeo = track(new THREE.BoxGeometry(0.14, 0.024, 1.14))
  const blockGeo = track(new THREE.BoxGeometry(0.145, 0.095, 0.145))
  const cornerGuardGeo = track(new THREE.BoxGeometry(0.055, 1.06, 0.055))
  const strapHGeo = track(new THREE.BoxGeometry(1.375, 0.024, 1.135))

  // Subtle architectural container-bay corrugated rear wall (softly faded into fog)
  const bayWallGroup = new THREE.Group()
  bayWallGroup.position.set(0, 1.65, -3.9)
  const ribGeo = track(new THREE.BoxGeometry(0.22, 3.6, 0.12))
  const ribMat = track(
    new THREE.MeshStandardMaterial({
      color: '#E5D9C8',
      roughness: 0.9,
      metalness: 0.04,
    }),
  )
  for (let i = -18; i <= 18; i++) {
    const rib = new THREE.Mesh(ribGeo, ribMat)
    rib.position.set(i * 0.42, 0, i % 2 === 0 ? 0 : -0.06)
    bayWallGroup.add(rib)
  }
  scene.add(bayWallGroup)

  const wrapMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.14,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: false,
    }),
  )
  const wrapBandMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#FFFDF8',
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0.06,
      clearcoat: 1.0,
      depthWrite: false,
    }),
  )

  // Central stage turntable containing the Hamsco mascot, hydraulic pallet jack & active pallet
  const stagePivot = new THREE.Group()
  scene.add(stagePivot)

  // Offset slightly so [Mascot (-1.08) ... Pallet (+0.28)] is visually centered in the viewport
  const haulerGroup = new THREE.Group()
  haulerGroup.position.set(0.24, 0, 0)
  stagePivot.add(haulerGroup)

  const mascotRig = buildHamscoMascotRig()
  haulerGroup.add(mascotRig.root)

  // Grounded ambient occlusion shadow plane directly under the active pallet
  const aoShadow = new THREE.Mesh(shadowGeo, shadowMat)
  aoShadow.rotation.x = -Math.PI / 2
  aoShadow.position.set(0.28, 0.004, 0)
  haulerGroup.add(aoShadow)

  // Pallet slot rides directly on the hydraulic pallet jack forks
  const palletSlotGroup = new THREE.Group()
  palletSlotGroup.position.set(0.28, 0.014, 0)
  mascotRig.forkLiftGroup.add(palletSlotGroup)

  const rigs: AnimatedPalletRig[] = []

  PALLET_PRESETS.forEach((preset, idx) => {
    const root = new THREE.Group()
    root.visible = idx === 0
    palletSlotGroup.add(root)

    const cargoGroup = new THREE.Group()
    root.add(cargoGroup)

    // --- 1. Authentic wooden GMA/Euro pallet base ---
    const palletBase = new THREE.Group()
    root.add(palletBase)

    // 3 bottom deck runners
    for (const z of [-0.48, 0, 0.48]) {
      const board = new THREE.Mesh(bottomBoardGeo, woodDeckMat)
      board.position.set(0, 0.012, z)
      board.castShadow = true
      board.receiveShadow = true
      palletBase.add(board)
    }

    // 9 support blocks (creates real 4-way forklift openings)
    for (const x of [-0.62, 0, 0.62]) {
      for (const z of [-0.48, 0, 0.48]) {
        const block = new THREE.Mesh(blockGeo, woodStringerMat)
        block.position.set(x, 0.071, z)
        block.castShadow = true
        block.receiveShadow = true
        palletBase.add(block)
      }
      // Upper longitudinal stringer connecting blocks
      const beam = new THREE.Mesh(stringerBeamGeo, woodStringerMat)
      beam.position.set(x, 0.13, 0)
      beam.castShadow = true
      beam.receiveShadow = true
      palletBase.add(beam)
    }

    // 7 top deck slats with realistic spacing
    const slatCount = 7
    const totalDepth = 1.02
    for (let s = 0; s < slatCount; s++) {
      const z = -totalDepth / 2 + (s / (slatCount - 1)) * totalDepth
      const slat = new THREE.Mesh(topSlatGeo, woodDeckMat)
      slat.position.set(0, 0.154, z)
      slat.castShadow = true
      slat.receiveShadow = true
      palletBase.add(slat)
    }

    // --- 2. Cargo stack of corrugated liquidation cartons ---
    const specs = getCartonLayout(preset.id)
    const materialCache = new Map<string, THREE.Material[]>()
    const tapeColor =
      preset.id === 'amazon'
        ? 'rgba(46, 43, 40, 0.72)'
        : preset.id === 'walmart'
          ? 'rgba(62, 95, 148, 0.55)'
          : 'rgba(218, 178, 118, 0.65)'

    const getBoxMaterials = (tone: CartonSpec['tone'], hasLabel: boolean): THREE.Material[] => {
      const key = `${tone}-${hasLabel ? 'lbl' : 'plain'}`
      const cached = materialCache.get(key)
      if (cached) return cached

      const sideTex = track(createCartonSideTexture(tone, preset.accentHex, preset.badgeCode, hasLabel))
      const plainSideTex = hasLabel
        ? track(createCartonSideTexture(tone, preset.accentHex, preset.badgeCode, false))
        : sideTex
      const topTex = track(createCartonTopTexture(tone, tapeColor))

      const labeledMat = track(
        new THREE.MeshStandardMaterial({
          map: sideTex,
          roughness: tone === 'retailWhite' || tone === 'retailSlate' ? 0.62 : 0.86,
          metalness: 0.02,
        }),
      )
      const plainMat =
        plainSideTex === sideTex
          ? labeledMat
          : track(
              new THREE.MeshStandardMaterial({
                map: plainSideTex,
                roughness: tone === 'retailWhite' || tone === 'retailSlate' ? 0.62 : 0.86,
                metalness: 0.02,
              }),
            )
      const topMat = track(
        new THREE.MeshStandardMaterial({
          map: topTex,
          roughness: 0.82,
          metalness: 0.02,
        }),
      )

      const mats = [plainMat, labeledMat, topMat, topMat, labeledMat, plainMat]
      materialCache.set(key, mats)
      return mats
    }

    const cartons: AnimatedPalletRig['cartons'] = []
    specs.forEach((spec) => {
      const geo = track(new THREE.BoxGeometry(spec.w, spec.h, spec.d))
      const mats = getBoxMaterials(spec.tone, Boolean(spec.hasLabel))
      const mesh = new THREE.Mesh(geo, mats)
      mesh.position.set(spec.x, spec.y, spec.z)
      if (spec.rotY) mesh.rotation.y = spec.rotY
      mesh.castShadow = true
      mesh.receiveShadow = true
      cargoGroup.add(mesh)
      cartons.push({ mesh, restY: spec.y, tier: spec.tier })
    })

    // --- 3. Straps, corner guards & glossy translucent stretch-wrap (emplaye) ---
    const wrapGroup = new THREE.Group()
    cargoGroup.add(wrapGroup)

    const strapMat = track(
      new THREE.MeshStandardMaterial({
        color: preset.strapHex,
        roughness: 0.42,
        metalness: 0.14,
      }),
    )

    // Horizontal tension straps
    for (const sy of [0.46, 0.88]) {
      const strap = new THREE.Mesh(strapHGeo, strapMat)
      strap.position.set(0, sy, 0)
      wrapGroup.add(strap)
    }

    // Corner protectors on Costco & Walmart pallets
    if (preset.id === 'costco' || preset.id === 'walmart') {
      const cornerMat = track(
        new THREE.MeshStandardMaterial({
          color: preset.id === 'costco' ? '#C77A28' : '#3E5F94',
          roughness: 0.72,
          metalness: 0.05,
        }),
      )
      for (const cx of [-0.66, 0.66]) {
        for (const cz of [-0.54, 0.54]) {
          const guard = new THREE.Mesh(cornerGuardGeo, cornerMat)
          guard.position.set(cx, 0.70, cz)
          wrapGroup.add(guard)
        }
      }
    }

    // Translucent glossy stretch-wrap shell (emplaye) wrapping cleanly outside straps & corners
    const wrapHeight = preset.id === 'amazon' ? 1.06 : 1.02
    const wrapShellGeo = track(new THREE.BoxGeometry(1.40, wrapHeight, 1.16))
    const wrapShell = new THREE.Mesh(wrapShellGeo, wrapMat)
    wrapShell.position.set(0, 0.17 + wrapHeight / 2, 0)
    wrapGroup.add(wrapShell)

    // Two subtle wrap-overlap specular rings
    const wrapBandGeo = track(new THREE.BoxGeometry(1.408, 0.13, 1.168))
    for (const by of [0.36, 0.78]) {
      const band = new THREE.Mesh(wrapBandGeo, wrapBandMat)
      band.position.set(0, by, 0)
      wrapGroup.add(band)
    }

    rigs.push({
      root,
      cargoGroup,
      cartons,
      wrapGroup,
      preset,
    })
  })

  return {
    scene,
    camera,
    stagePivot,
    haulerGroup,
    mascotRig,
    rigs,
    floorTex,
    bayWallGroup,
    dispose: () => {
      mascotRig.dispose()
      disposables.forEach((d) => d.dispose())
    },
  }
}
