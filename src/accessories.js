// All designs use the same local coordinate system for thumbnails and hit tests.
export const colors = [
  ['莓果红', '#c62c3e'],
  ['松针绿', '#146351'],
  ['冰川蓝', '#4278af'],
  ['蜜桃粉', '#ee88a6'],
  ['暖姜黄', '#e6a032'],
  ['丁香紫', '#8b64b3'],
  ['可可棕', '#955638'],
  ['珊瑚', '#f06b55'],
  ['紫罗兰', '#6a4da8'],
  ['薄荷', '#6bcab4'],
  ['冰白', '#f4e6d5'],
  ['莓紫', '#9e365e'],
  ['孔雀蓝', '#007f91'],
  ['炭黑', '#332f38'],
  ['青柠', '#91b944'],
  ['午夜蓝', '#253457'],
]
export const categories = ['帽子', '围巾', '领结', '其他']
export const designs = [
  ['圣诞帽', 0, 0],
  ['冬青帽', 0, 1],
  ['绒球针织帽', 0, 2],
  ['贝雷帽', 0, 3],
  ['精灵帽', 0, 1],
  ['雪花礼帽', 0, 7],
  ['糖果条纹', 1, 0],
  ['英伦格纹', 1, 1],
  ['暖绒围脖', 1, 3],
  ['雪花围巾', 1, 2],
  ['流苏围巾', 1, 5],
  ['波点围巾', 1, 4],
  ['丝绒领结', 2, 0],
  ['波点领结', 2, 2],
  ['格纹领结', 2, 1],
  ['金边领结', 2, 7],
  ['飘带蝴蝶结', 2, 3],
  ['铃铛领结', 2, 0],
  ['小鹿角', 3, 6],
  ['金星', 3, 4],
  ['圆眼镜', 3, 14],
  ['星光眼镜', 3, 4],
  ['红鼻子', 3, 0],
  ['白胡子', 3, 9],
  ['爱心腮红', 3, 3],
  ['雪花发夹', 3, 2],
]
for (const [suffix, shift] of [
  [' · 星夜', 2],
  [' · 千鸟格', 8],
])
  for (const [name, k, h] of designs.slice(0, 18))
    designs.push([name + suffix, k, (h + shift) % colors.length])
export function artwork(type, hue) {
  const variant = type < 26 ? 0 : type < 44 ? 1 : 2
  if (variant) type = (type - 26) % 18
  const cv = document.createElement('canvas')
  cv.width = cv.height = 640
  const c = cv.getContext('2d', { willReadFrequently: true })
  c.translate(320, 320)
  const snow = '#fff8e9',
    gold = '#ffca5a',
    shade = '#350f293d',
    light = '#ffffff49',
    color = typeof hue === 'string' ? hue : colors[hue][1]
  function fill(d, col) {
    c.fillStyle = col
    c.fill(typeof d === 'string' ? new Path2D(d) : d)
  }
  function stroke(d, col, w) {
    c.strokeStyle = col
    c.lineWidth = w
    c.lineCap = c.lineJoin = 'round'
    c.stroke(new Path2D(d))
  }
  function oval(x, y, w, h, col, r = 0) {
    c.beginPath()
    c.ellipse(x, y, w, h, r, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
  }
  function rect(x, y, w, h, r, col) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = col
    c.fill()
  }
  function both(f) {
    for (const k of [-1, 1]) {
      c.save()
      c.scale(k, 1)
      f()
      c.restore()
    }
  }
  function puff(x, y, r) {
    oval(x, y + 4, r, r, '#c6a790')
    oval(x, y, r, r, snow)
    for (let i = 0; i < 14; i++)
      oval(
        x + Math.cos(i * 0.45) * r * 0.84,
        y + Math.sin(i * 0.45) * r * 0.84,
        r * 0.26,
        r * 0.26,
        snow,
      )
  }
  function flake(x, y, r, col = snow) {
    c.save()
    c.translate(x, y)
    c.scale(r / 20, r / 20)
    for (let j = 0; j < 6; j++) {
      stroke('M0 0V-19 M-5 -14L0 -10L5 -14', col, 3)
      c.rotate(Math.PI / 3)
    }
    c.restore()
  }
  function holly(x, y) {
    oval(x - 34, y - 13, 44, 18, '#1d6b47', 0.51)
    oval(x + 29, y - 23, 39, 17, '#318457', -0.63)
    for (const [a, b] of [
      [-15, 3],
      [12, 4],
      [0, -15],
    ]) {
      oval(x + a, y + b, 14, 14, '#c42c2c')
      oval(x + a - 4, y + b - 5, 4, 4, '#ff9985')
    }
  }
  function pattern(d, style) {
    c.save()
    c.clip(new Path2D(d))
    if (style === '格') {
      for (let i = -340; i < 340; i += 76) {
        c.fillStyle = '#180e284c'
        c.fillRect(i, -320, 31, 640)
        c.fillRect(-320, i, 640, 31)
        c.fillStyle = '#ffdc8cdd'
        c.fillRect(i + 43, -320, 5, 640)
        c.fillRect(-320, i + 43, 640, 5)
      }
    } else if (style === '点') {
      for (let j = -5; j <= 5; j++)
        for (let i = -6; i <= 6; i++) oval(i * 45 + (j % 2) * 22, j * 42, 8, 8, snow)
    } else if (style === '条') {
      c.rotate(-0.35)
      for (let x = -360; x < 360; x += 84) {
        c.fillStyle = snow
        c.fillRect(x, -320, 33, 640)
      }
    }
    c.restore()
  }
  const satin = c.createLinearGradient(0, -135, 0, 160)
  satin.addColorStop(0, color)
  satin.addColorStop(0.5, color)
  satin.addColorStop(1, '#35141d')
  if (type < 2) {
    fill('M-220 84 Q-166 -105 -11 -155 Q125 -206 245 1 L171 57 L90 -15 L188 100Z', color)
    fill('M77 -39 Q150 22 226 -27 L247 4 L168 65Z', shade)
    stroke('M-153 -1 Q-94 -102 15 -125', light, 16)
    puff(224, 22, 56)
    stroke('M-209 95 Q-17 40 197 98', '#d7bfa6', 99)
    stroke('M-209 88 Q-17 35 197 91', snow, 98)
    for (let i = 0; i < 20; i++)
      oval(-206 + i * 21, 90 - 26 * Math.sin((i / 19) * Math.PI), 29, 52, snow)
    if (type === 1) {
      holly(110, 55)
      flake(-71, -39, 39)
    }
  } else if (type === 2) {
    puff(0, -197, 52)
    fill('M-204 70Q-221 -176 0 -171Q213 -172 204 70Z', color)
    for (let i = -3; i <= 3; i++)
      stroke('M' + i * 52 + ' 51 Q' + i * 57 + ' -67 ' + i * 27 + ' -147', shade, 9)
    rect(-222, 5, 444, 119, 30, color)
    rect(-222, 6, 444, 118, 30, light)
    for (let i = -4; i <= 4; i++) flake(i * 46, 63, i % 2 ? 10 : 20)
  } else if (type === 3) {
    c.rotate(-0.17)
    rect(-26, -166, 52, 79, 18, color)
    oval(0, 64, 212, 54, satin)
    oval(0, -8, 254, 126, color)
    stroke('M-193 -43 Q-137 -105 -36 -103', light, 14)
    oval(135, 21, 24, 25, gold)
    oval(135, 21, 18, 18, '#bb7325')
    flake(135, 21, 16)
  } else if (type === 4) {
    const d = 'M-230 98Q-119 -175 69 -164 Q140 -153 205 -174 Q135 -119 206 92Z'
    fill(d, color)
    pattern(d, '条')
    puff(205, -174, 41)
    fill('M-224 65 L-161 -15 L-103 56 L-18 -24 L67 53 L152 -17 L221 60 L216 129 L-224 129Z', color)
    for (let x of [-164, -18, 152]) oval(x, -14, 16, 16, gold)
    stroke('M-218 107H211', gold, 9)
  } else if (type === 5) {
    fill('M-158 60L-192 -170Q0 -202 192 -170L158 60Z', satin)
    oval(0, -171, 192, 27, color)
    oval(0, -171, 173, 18, shade)
    rect(-162, -14, 324, 71, 8, gold)
    oval(0, 74, 244, 50, satin)
    flake(104, 15, 38)
    holly(-106, 32)
  } else if (type < 12) {
    const neck =
      'M-256 -104 Q-259 -157 -203 -135 Q0 -34 203 -135 Q259 -157 256 -104 L249 -24 Q244 6 214 18 Q0 116 -214 18 Q-245 7 -249 -24Z'
    const tail = 'M44 4 L145 -26 L216 180 L115 213Z'
    const pat = ['条', '格', '', '', '', '点'][type - 6]
    if (type !== 8) {
      for (let i = 0; i < 8; i++)
        stroke('M' + (121 + i * 13) + ' ' + (204 - i * 4) + 'l11 34', i % 2 ? color : snow, 10)
      fill(tail, color)
      pattern(tail, pat)
      fill(tail, shade)
    }
    fill(neck, color)
    pattern(neck, pat)
    if (type === 8) {
      for (let j = -5; j <= 5; j++) oval(43 * j, -13 - j * j * 2, 43, 64, color)
      stroke('M-206 -54 Q0 49 206 -54', light, 14)
      holly(142, -18)
    } else if (type === 9) {
      for (let j = -3; j <= 3; j++) flake(j * 68, -4 - j * j * 5, 25)
      flake(152, 126, 26)
    } else if (type === 10) {
      for (let y of [-85, -58]) stroke('M-242 ' + y + ' q239 117 484 0', y === -85 ? gold : snow, 12)
    }
    stroke('M-219 2Q0 102 219 2', shade, 10)
  } else if (type < 18) {
    const wing = 'M0 -30 C74 -56 179 -152 201 -90 Q234 0 201 90 C179 152 74 56 0 30Z'
    both(() => {
      if (type === 16) {
        fill('M8 12Q47 95 164 190L90 175L73 247Q25 184 0 52Z', satin)
      }
      fill(wing, satin)
      if (type === 13) pattern(wing, '点')
      if (type === 14) pattern(wing, '格')
      if (type === 15) stroke(wing, gold, 10)
      fill('M28 -5 Q155 -75 183 -30 Q125 -40 28 11Z', light)
      fill('M23 18Q161 45 181 80 Q107 35 40 40Z', shade)
    })
    rect(-53, -60, 106, 120, 28, color)
    rect(-39, -45, 16, 90, 8, light)
    if (type === 17) {
      oval(0, 30, 56, 56, gold)
      stroke('M-24 41Q0 53 24 41 M0 50V75', '#905019', 9)
      holly(0, -15)
    }
  } else if (type === 18) {
    both(() => {
      stroke('M100 75 Q189 -12 172 -156 M163 -58 L227 -102 M169 -24 L102 -101', color, 34)
      holly(113, 50)
    })
  } else if (type === 20 || type === 21) {
    both(() => {
      oval(125, 0, 91, 87, '#94d3ff3b')
      stroke('M34 0a91 87 0 1 0 182 0a91 87 0 1 0 -182 0M216 0L274 -44', color, 19)
      if (type === 21) flake(166, -63, 28, gold)
    })
    stroke('M-34 0Q0 -29 34 0', color, 16)
  } else if (type === 22) {
    oval(0, 0, 90, 76, color)
    oval(-23, -30, 24, 11, light)
  } else if (type === 23) {
    both(() => {
      oval(76, 0, 105, 49, color, 0.3)
      puff(112, 26, 42)
      puff(45, -9, 54)
    })
  } else if (type === 24) {
    both(() => fill('M164 42 Q72 -21 123 -44 Q148 -54 164 -22 Q197 -77 220 -33 Q238 -6 164 42', color))
  } else if (type === 25) {
    oval(0, 0, 88, 88, color)
    flake(0, 0, 74)
  } else {
    fill('M0 -192 L52 -67 L189 -56 L85 32 L119 169 L0 90 L-119 169 L-85 32 L-189 -56 L-52 -67 Z', color)
    fill('M0 -192 L0 0 L-189 -56 L-52 -67Z', light)
  }
  if (variant) {
    c.globalCompositeOperation = 'source-atop'
    for (let y = -308; y < 320; y += 56)
      for (let x = -320; x < 320; x += 56) {
        if (variant === 1) {
          flake(x + (y % 112 ? 14 : 0), y, 11, '#fff3c9bb')
          oval(x + 22, y + 24, 4, 4, gold)
        } else fill('M' + x + ' ' + y + 'l14 14 14 -14 0 28 14 14 -28 0 -14 14z', '#40152c55')
      }
  }
  return cv
}
