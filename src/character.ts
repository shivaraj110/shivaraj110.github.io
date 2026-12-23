// The cover character, drawn in an 800 x 900 box. The same drawing is inked twice: once as a
// black and white print with a dot screen, once in full colour for the layer under the cut.
export const BOX = { w: 800, h: 900 }

type Ctx = CanvasRenderingContext2D
type P = [number, number]
type Palette = {
  skin: string
  hair: string
  shine: string
  scarf: string
  scarfLine: string
  coat: string
  coatLine: string
  gear: string
  gearLight: string
  iris: string
  shade: string | CanvasPattern
  shadeDark: string | CanvasPattern
}

const INK = '#000'

// made once: the figure is redrawn whenever the eyes move
const screens = new Map<number, CanvasPattern>()

function dots(ctx: Ctx, colour: string, radius: number) {
  const made = screens.get(radius)
  if (made) return made
  const tile = document.createElement('canvas')
  tile.width = tile.height = 48
  const g = tile.getContext('2d')!
  g.fillStyle = colour
  for (const [x, y] of [[12, 12], [36, 36]]) {
    g.beginPath()
    g.arc(x, y, radius, 0, Math.PI * 2)
    g.fill()
  }
  const p = ctx.createPattern(tile, 'repeat')!
  p.setTransform(new DOMMatrix().scale(0.27))
  screens.set(radius, p)
  return p
}

const palettes = {
  ink: (ctx: Ctx): Palette => ({
    skin: '#fff',
    hair: INK,
    shine: '#fff',
    scarf: '#fff',
    scarfLine: INK,
    coat: INK,
    coatLine: '#fff',
    gear: '#fff',
    gearLight: '#ec2a1c',
    iris: '#ec2a1c',
    shade: dots(ctx, INK, 7),
    shadeDark: dots(ctx, INK, 11),
  }),
  colour: (): Palette => ({
    skin: '#f6c7a1',
    hair: '#1b1d3a',
    shine: '#5f7bd6',
    scarf: '#ec2a1c',
    scarfLine: '#5e0a08',
    coat: '#20264d',
    coatLine: '#7f93e8',
    gear: '#ffd23c',
    gearLight: '#fff',
    iris: '#12a99f',
    shade: 'rgb(120 30 60 / .3)',
    shadeDark: 'rgb(50 0 50 / .38)',
  }),
}

// a run of spikes: valley, tip, valley, tip... each side bowed so the locks look combed
function spikes(c: Ctx, pts: P[], bow = 0.14) {
  c.moveTo(...pts[0])
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]
    const [bx, by] = pts[i]
    const s = i % 2 ? bow : -bow
    c.quadraticCurveTo((ax + bx) / 2 - (by - ay) * s, (ay + by) / 2 + (bx - ax) * s, bx, by)
  }
}

export function drawCharacter(ctx: Ctx, kind: keyof typeof palettes, gaze: P = [0, 0]) {
  const c = palettes[kind](ctx)

  const shape = (fill: string | CanvasPattern | null, line: number, path: (c: Ctx) => void, stroke = INK) => {
    ctx.beginPath()
    path(ctx)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (line) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = line
      ctx.stroke()
    }
  }
  // a pen stroke that swells in the middle and tapers to nothing
  const pen = (colour: string, w: number, [ax, ay]: P, [mx, my]: P, [bx, by]: P) => {
    const l = Math.hypot(bx - ax, by - ay) || 1
    const nx = (-(by - ay) / l) * w
    const ny = ((bx - ax) / l) * w
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.quadraticCurveTo(mx + nx, my + ny, bx, by)
    ctx.quadraticCurveTo(mx - nx, my - ny, ax, ay)
    ctx.fillStyle = colour
    ctx.fill()
  }

  // the head leans into the wind
  const tilt = () => {
    ctx.translate(400, 480)
    ctx.rotate(-0.06)
    ctx.translate(-400, -480)
  }

  const coat = (g: Ctx) => {
    g.moveTo(300, 560)
    g.quadraticCurveTo(190, 610, 96, 650)
    g.quadraticCurveTo(30, 690, -20, 940)
    g.lineTo(-20, 1600)
    g.lineTo(820, 1600)
    g.lineTo(820, 940)
    g.quadraticCurveTo(775, 690, 706, 650)
    g.quadraticCurveTo(610, 610, 500, 560)
    g.closePath()
  }
  const tail = (g: Ctx) => {
    g.moveTo(300, 520)
    g.bezierCurveTo(210, 500, 150, 560, 60, 500)
    g.bezierCurveTo(10, 468, -50, 480, -110, 440)
    g.lineTo(-84, 492)
    g.lineTo(-128, 520)
    g.bezierCurveTo(-50, 560, 0, 556, 60, 600)
    g.bezierCurveTo(140, 652, 230, 610, 320, 610)
    g.closePath()
  }
  const backHair = (g: Ctx) => {
    spikes(g, [
      [250, 430], [170, 452], [214, 384], [122, 372], [196, 312], [92, 262], [200, 236], [118, 142], [240, 166],
      [214, 52], [318, 112], [340, 4], [404, 92], [470, 0], [488, 104], [600, 48], [568, 154], [690, 136], [606, 226],
      [712, 262], [610, 306], [688, 372], [590, 380], [628, 450], [548, 430],
    ])
    g.closePath()
  }
  const face = (g: Ctx) => {
    g.moveTo(276, 230)
    g.quadraticCurveTo(264, 330, 284, 392)
    g.quadraticCurveTo(320, 460, 400, 500)
    g.quadraticCurveTo(480, 460, 516, 392)
    g.quadraticCurveTo(536, 330, 524, 230)
    g.quadraticCurveTo(400, 150, 276, 230)
    g.closePath()
  }
  const fringe = (g: Ctx) => {
    spikes(
      g,
      [
        [262, 250], [236, 404], [286, 300], [290, 346], [312, 262], [338, 292], [352, 250], [396, 350], [424, 244],
        [452, 286], [470, 246], [508, 338], [514, 286], [566, 408], [540, 246],
      ],
      0.1,
    )
    g.bezierCurveTo(560, 120, 480, 90, 400, 92)
    g.bezierCurveTo(310, 90, 240, 130, 262, 250)
    g.closePath()
  }
  const wrap = (g: Ctx) => {
    g.moveTo(262, 402)
    g.quadraticCurveTo(330, 396, 396, 372)
    g.quadraticCurveTo(470, 398, 540, 396)
    g.quadraticCurveTo(580, 440, 562, 500)
    g.quadraticCurveTo(604, 560, 556, 616)
    g.quadraticCurveTo(470, 676, 384, 664)
    g.quadraticCurveTo(280, 660, 236, 606)
    g.quadraticCurveTo(206, 548, 246, 496)
    g.quadraticCurveTo(226, 440, 262, 402)
    g.closePath()
  }
  const sword = (g: Ctx) => {
    g.moveTo(598, 640)
    g.lineTo(742, 262)
    g.lineTo(786, 280)
    g.lineTo(646, 660)
    g.closePath()
  }

  ctx.save()
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  // sticker edge: everything once in black, once in white, then the drawing on top
  if (kind === 'ink')
    for (const [colour, w] of [[INK, 34], ['#fff', 24]] as const) {
      for (const part of [tail, sword, coat]) shape(colour, w, part, colour)
      ctx.save()
      tilt()
      for (const part of [backHair, wrap]) shape(colour, w, part, colour)
      ctx.restore()
    }

  // katana on the back
  shape(c.gear, 7, sword)
  ctx.save()
  ctx.beginPath()
  sword(ctx)
  ctx.clip()
  for (let i = 0; i < 9; i++) {
    const x = 758 - i * 18.5
    const y = 296 + i * 49
    shape(INK, 0, (g) => {
      g.moveTo(x - 34, y - 26)
      g.lineTo(x + 4, y + 8)
      g.lineTo(x + 40, y - 2)
      g.lineTo(x + 30, y + 14)
      g.lineTo(x + 2, y + 26)
      g.lineTo(x - 40, y - 10)
    })
  }
  ctx.restore()
  shape(INK, 6, (g) => {
    g.moveTo(736, 268)
    g.lineTo(748, 236)
    g.lineTo(798, 254)
    g.lineTo(788, 288)
    g.closePath()
  })

  // scarf tail, blown to the left
  shape(c.scarf, 8, tail)
  ctx.save()
  ctx.beginPath()
  tail(ctx)
  ctx.clip()
  shape(c.shadeDark, 0, (g) => {
    g.moveTo(-140, 520)
    g.bezierCurveTo(-30, 520, 10, 530, 70, 570)
    g.bezierCurveTo(150, 610, 230, 570, 330, 570)
    g.lineTo(330, 660)
    g.lineTo(-140, 660)
  })
  ctx.restore()
  pen(c.scarfLine, 5, [-70, 476], [30, 500], [96, 548])
  pen(c.scarfLine, 5, [60, 520], [160, 580], [286, 548])

  // coat
  shape(c.coat, 8, coat)
  for (const s of [1, -1]) {
    const x = (v: number) => 400 + (v - 400) * s
    pen(c.coatLine, 5, [x(196), 628], [x(130), 690], [x(104), 860])
    pen(c.coatLine, 3.5, [x(222), 650], [x(170), 730], [x(156), 900])
    pen(c.coatLine, 4, [x(300), 676], [x(330), 780], [x(396), 900])
    pen(c.coatLine, 3, [x(276), 690], [x(300), 790], [x(352), 900])
    pen(c.coatLine, 4, [x(60), 690], [x(30), 760], [x(22), 860])
  }
  shape(c.gear, 6, (g) => {
    g.moveTo(560, 700)
    g.lineTo(660, 676)
    g.lineTo(676, 742)
    g.lineTo(576, 768)
    g.closePath()
  })
  ctx.save()
  ctx.translate(618, 722)
  ctx.rotate(-0.24)
  ctx.fillStyle = INK
  ctx.font = '400 42px Dela, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(':wq', 0, 1)
  ctx.restore()

  tilt()

  shape(c.hair, 8, backHair)
  for (const [a, m, b, w] of [
    [[224, 74], [262, 110], [288, 150], 6], [[346, 26], [352, 70], [372, 104], 6], [[466, 22], [448, 66], [446, 104], 6],
    [[584, 62], [548, 96], [528, 140], 6], [[668, 146], [620, 170], [580, 214], 6], [[134, 156], [182, 196], [228, 220], 6],
    [[112, 268], [170, 280], [226, 288], 5], [[690, 268], [640, 280], [580, 286], 5], [[142, 370], [190, 360], [232, 340], 5],
    [[668, 370], [620, 356], [574, 340], 5],
  ] as [P, P, P, number][])
    pen(c.shine, w, a, m, b)

  // headband, sitting in the hair
  shape(null, 34, (g) => {
    g.moveTo(236, 318)
    g.bezierCurveTo(208, 30, 592, 30, 564, 318)
  })
  shape(
    null,
    20,
    (g) => {
      g.moveTo(236, 318)
      g.bezierCurveTo(208, 30, 592, 30, 564, 318)
    },
    c.gear,
  )

  shape(c.skin, 7, face)
  ctx.save()
  ctx.beginPath()
  face(ctx)
  ctx.clip()
  // shadow the fringe throws, and the turned-away side of the face
  ctx.save()
  ctx.translate(8, 24)
  shape(c.shade, 0, fringe)
  ctx.restore()
  shape(c.shade, 0, (g) => {
    g.moveTo(524, 240)
    g.quadraticCurveTo(500, 330, 470, 420)
    g.lineTo(560, 440)
    g.lineTo(560, 240)
  })
  ctx.restore()

  for (const s of [1, -1]) {
    const x = (v: number) => 400 + (v - 400) * s
    const eye = (g: Ctx) => {
      g.moveTo(x(372), 330)
      g.quadraticCurveTo(x(344), 298, x(294), 303)
      g.quadraticCurveTo(x(302), 336, x(330), 343)
      g.quadraticCurveTo(x(354), 345, x(372), 330)
      g.closePath()
    }
    shape('#fff', 0, eye)
    ctx.save()
    ctx.beginPath()
    eye(ctx)
    ctx.clip()
    const ix = x(334) + gaze[0] * 11
    const iy = 321 + gaze[1] * 6
    shape(c.iris, 5, (g) => g.ellipse(ix, iy, 19, 23, 0, 0, Math.PI * 2))
    shape(INK, 0, (g) => g.ellipse(ix, iy, 8.5, 13, 0, 0, Math.PI * 2))
    shape('rgb(0 0 0 / .45)', 0, (g) => g.rect(x(334) - 50, 290, 100, 19))
    shape('#fff', 0, (g) => g.ellipse(ix - 7, iy - 7, 5.5, 6.5, 0, 0, Math.PI * 2))
    ctx.restore()
    // upper lid with its flick, crease, lower lid, brow
    shape(INK, 0, (g) => {
      g.moveTo(x(378), 335)
      g.quadraticCurveTo(x(350), 286, x(292), 292)
      g.lineTo(x(272), 282)
      g.quadraticCurveTo(x(280), 304, x(296), 314)
      g.quadraticCurveTo(x(300), 306, x(312), 305)
      g.quadraticCurveTo(x(350), 304, x(378), 335)
      g.closePath()
    })
    pen(INK, 3, [x(366), 304], [x(340), 280], [x(298), 280])
    pen(INK, 4, [x(312), 341], [x(332), 353], [x(358), 345])
    shape(INK, 0, (g) => {
      g.moveTo(x(382), 297)
      g.lineTo(x(372), 280)
      g.quadraticCurveTo(x(326), 254, x(276), 250)
      g.quadraticCurveTo(x(326), 268, x(382), 297)
      g.closePath()
    })
    for (let i = 0; i < 4; i++) pen(INK, 2, [x(302 + i * 11), 364], [x(300 + i * 11), 370], [x(294 + i * 11), 378])
  }
  // nose
  pen(INK, 3.5, [402, 346], [412, 364], [404, 372])

  shape(c.hair, 6, fringe)
  for (const [a, m, b, w] of [
    [[300, 178], [270, 250], [246, 366], 7], [[332, 168], [312, 210], [300, 268], 5], [[372, 160], [372, 230], [392, 318], 7],
    [[410, 160], [408, 200], [404, 250], 4], [[446, 164], [456, 208], [454, 258], 5], [[482, 172], [490, 230], [502, 300], 7],
    [[508, 184], [534, 260], [554, 372], 7],
  ] as [P, P, P, number][])
    pen(c.shine, w, a, m, b)

  // ear cups
  for (const [x, lean] of [[236, 0.1], [564, -0.1]]) {
    shape(INK, 6, (g) => g.ellipse(x, 336, 38, 60, lean, 0, Math.PI * 2))
    shape(c.gear, 5, (g) => g.ellipse(x + (x < 400 ? -8 : 8), 336, 29, 49, lean, 0, Math.PI * 2))
    shape(c.gearLight, 5, (g) => g.ellipse(x + (x < 400 ? -11 : 11), 336, 13, 24, lean, 0, Math.PI * 2))
  }

  // scarf over the mouth
  shape(c.scarf, 8, wrap)
  ctx.save()
  ctx.beginPath()
  wrap(ctx)
  ctx.clip()
  shape(c.shadeDark, 0, (g) => {
    g.moveTo(230, 520)
    g.quadraticCurveTo(400, 590, 570, 500)
    g.lineTo(600, 560)
    g.quadraticCurveTo(410, 640, 216, 566)
  })
  shape(c.shadeDark, 0, (g) => {
    g.moveTo(560, 390)
    g.quadraticCurveTo(516, 440, 520, 520)
    g.lineTo(600, 540)
    g.lineTo(600, 390)
  })
  ctx.restore()
  shape(null, 7, (g) => {
    g.moveTo(246, 496)
    g.quadraticCurveTo(400, 584, 562, 500)
  }, c.scarfLine)
  pen(c.scarfLine, 6, [280, 420], [346, 446], [404, 392])
  pen(c.scarfLine, 6, [270, 450], [390, 508], [528, 420])
  pen(c.scarfLine, 5, [300, 494], [400, 530], [470, 498])
  pen(c.scarfLine, 6, [262, 590], [390, 660], [530, 596])
  pen(c.scarfLine, 5, [320, 640], [400, 656], [470, 636])
  ctx.restore()
}

// the colour layer's backdrop: a summer sky with stacked cloud
export function drawSky(ctx: Ctx, W: number, H: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#1268d8')
  g.addColorStop(0.55, '#3fb2f5')
  g.addColorStop(1, '#c9f1ff')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const u = Math.max(W, H) / 100
  const cloud = (cx: number, base: number, k: number) => {
    const puffs: [number, number, number][] = [
      [-22, 0, 8], [-13, -6, 10], [-3, -13, 12], [8, -9, 11], [18, -3, 9], [27, 1, 6], [2, -1, 13], [-10, 2, 9], [14, 3, 10],
    ]
    for (const [dy, colour] of [[1.6, '#8fd0f7'], [0, '#fff']] as const) {
      ctx.fillStyle = colour
      for (const [x, y, r] of puffs) {
        ctx.beginPath()
        ctx.arc(cx + x * u * k, base + (y + dy) * u * k, r * u * k, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  cloud(W * 0.14, H * 0.8, 0.9)
  cloud(W * 0.9, H * 0.62, 1.1)
  cloud(W * 0.42, H * 0.2, 0.35)
}
