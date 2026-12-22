import {
  T,
  group,
  clear,
  pi,
  TAU,
  canvas,
  bar,
  ball,
  box,
  bright,
  glow,
  shadowLight,
  star,
} from './art.js'
import { buildRoom } from './room.js'
import { animal, furniture } from './models.js'
import { buildTree } from './pine.js'
import { clamp } from './state.js'
export function sceneUI(el, act) {
  const renderer = new T.WebGLRenderer({
    canvas: el,
    antialias: true,
    preserveDrawingBuffer: true,
    alpha: true,
  })
  renderer.setClearColor(0x321c1b)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(46, 1, 0.08, 60),
    ray = new T.Raycaster()
  const room = buildRoom(scene),
    tree = group(scene, -2.5, 0, -4.3)
  const players = new Map(),
    objects = new Map()
  const spots = {
    windowStar: [0.7, 3.2, -6.15],
    giftMail: [-3.76, 1.2, -2.62],
    tree: [-2.5, 3.76, -2.61],
    tv: [5, 2.36, -5.17],
    photo: [5.14, 4.42, -6.32],
  }
  let self,
    state,
    mode = 0,
    heat = 1,
    hover = '',
    watch,
    range = 6
  const look = new T.Vector3(),
    aim = new T.Vector3(),
    eye = new T.Vector3(),
    lit = shadowLight(scene, 0xffb963, 0, 0, 0, 0, 6)
  const marker = new T.Mesh(
    new T.RingGeometry(0.94, 1, 48),
    new T.MeshBasicMaterial({ color: 0x96ffc0, side: T.DoubleSide }),
  )
  marker.rotation.x = -pi / 2
  scene.add(marker)
  const outline = group(scene)
  const mat = marker.material
  for (const sign of [-1, 1]) {
    for (const [x, z, w, d] of [
      [sign, 0, 0.026, 2],
      [0, sign, 2, 0.026],
    ]) {
      const bar = new T.Mesh(new T.BoxGeometry(w, 0.026, d), mat)
      bar.position.set(x, 0, z)
      outline.add(bar)
    }
    for (const b of [-1, 1]) {
      const dot = new T.Mesh(new T.SphereGeometry(0.056, 12, 8), mat)
      dot.position.set(sign, 0, b)
      outline.add(dot)
    }
  }
  scene.background = new T.Color(0x364972)
  const wishes = group(scene)
  function features(g, i) {
    const u = g.userData
    if (i.kind === 'gifts') {
      u.lid = group(g, -0.38, 0.49, 0.19)
      box(u.lid, 0x195340, 0, 0, 0, 0.66, 0.11, 0.58, 0.02)
      box(u.lid, 0xfff1ca, 0, 0.057, 0, 0.09, 0.016, 0.58)
      box(u.lid, 0xfff1ca, 0, 0.057, 0, 0.66, 0.016, 0.09)
      u.prize = star(g, bright(0xffdf7b), -0.38, 0.54, 0.19, 0.18)
      u.prize.visible = false
    }
    if (i.kind === 'lamp') {
      const cord = (u.cord = group(g, 0.48, 2.36, 0.23))
      bar(cord, 0x653014, [0, 0, 0], [0, -0.77, 0], 0.018)
      ball(cord, bright(0xffde84), 0, -0.81, 0, 0.084)
      u.light = glow(g, 0, 2.4, 0.13, 3.3)
      u.bulb = ball(g, bright(0xffe896), 0, 2.36, 0, 0.23)
    }
    if (i.kind === 'candle') {
      u.light = group(g)
      for (let j = 0; j < 3; j++) {
        const h = [0.51, 0.8, 0.62][j]
        ball(u.light, bright(0xffef9c), (j - 1) * 0.244, h, 0, 0.045, 0.11, 0.045)
        glow(u.light, (j - 1) * 0.244, h, 0, 0.63)
      }
    }
    if (i.kind === 'cake') {
      u.smoke = group(g, 0, 0.9, 0)
      for (let j = 0; j < 6; j++) glow(u.smoke, Math.sin(j) * 0.066, j * 0.091, 0, 0.21, 0xcccccc)

      u.light = group(g, 0, 0.87, 0)
      ball(u.light, bright(0xffffac), 0, 0, 0, 0.05, 0.127, 0.05)
      glow(u.light, 0, 0, 0, 0.96)
    }
  }
  function hitbox(key, x, y, z, w, h, d) {
    const target = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false }))
    target.position.set(x, y, z)
    target.userData.target = key
    scene.add(target)
  }
  hitbox('tv', 5, 1.91, -5.98, 3.11, 2.19, 1.39)
  hitbox('photo', 5.14, 4.43, -6.45, 3.85, 1.78, 0.52)
  hitbox('fire', -9.8, 1.4, 0.2, 1.5, 2.82, 3.66)
  tree.userData.target = 'tree'
  const particles = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({
      size: 0.071,
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  const coords = new Float32Array(1800),
    colors = new Float32Array(1800)
  for (let i = 0; i < 600; i++)
    new T.Color(
      [0xffbf36, 0xff596b, 0x77eeee, 0xfff5a9, 0xf2acff, 0xffeeaa][Math.floor(i / 100)],
    ).toArray(colors, i * 3)
  particles.geometry.setAttribute('position', new T.BufferAttribute(coords, 3))
  particles.geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  particles.frustumCulled = false
  scene.add(particles)
  const thumbCache = new Map()
  let burst = 0,
    tick = () => {},
    treeVersion,
    zoom = 1,
    az = 0,
    elev = 0,
    editTarget = null,
    focus = null,
    pressed = null,
    drag = null,
    last = 0,
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const home = () => {
    editTarget = null
    zoom = 1
    az = 0
    elev = 0
    focus = null
    mode = 0
    watch = null
  }
  function resize() {
    camera.aspect = el.clientWidth / el.clientHeight
    renderer.setPixelRatio(Math.min(1.65, devicePixelRatio, 1800 / el.clientWidth))
    renderer.setSize(el.clientWidth, el.clientHeight, false)
  }
  new ResizeObserver(resize).observe(el)
  resize()
  function update(room, people, me) {
    state = room
    self = me
    const hash = JSON.stringify(room.tree)
    if (treeVersion !== hash) {
      treeVersion = hash
      clear(tree)
      tick = buildTree(tree, room.tree)
    }
    const active = room.items.filter((i) => !i.stored)
    const count = active.filter((i) => i.kind === 'light').length
    if (wishes.children.length !== count) {
      clear(wishes)
      for (let i = 0; i < count; i++)
        star(
          wishes,
          bright(0xffe2a1),
          Math.sin(i * 2.4) * 2,
          7.22,
          -1 + Math.cos(i * 2.4) * 2,
          0.14,
        ).rotation.x = pi / 2
    }
    for (const [id, g] of objects)
      if (!active.some((i) => i.id === id)) {
        scene.remove(g)
        clear(g)
        objects.delete(id)
      }
    for (const item of active) {
      let g = objects.get(item.id)
      if (!g) {
        g = group(scene)
        g.add(furniture(item))
        g.userData.target = item.id
        features(g, item)
        objects.set(item.id, g)
      }
      if (g.userData.smoke && item.off && g.userData.light.visible)
        g.userData.extinguished = performance.now()
      g.userData.item = item
      if (item.kind === 'photo') {
        const i = active.filter((j) => j.kind === 'photo').indexOf(item)
        g.position.set(
          3.807 + (i % 4) * 0.89,
          4.272 + Math.abs((i % 4) - 1.5) * 0.135 - Math.floor(i / 4) * 0.979,
          -6.37,
        )
        g.rotation.z = ((i % 2) - 0.5) * 0.23
      } else {
        g.position.set(item.x, item.y || 0, item.z)
        g.rotation.y = item.r
        g.scale.setScalar(item.s)
      }
    }
    for (const [id, g] of players)
      if (!people.some((m) => m.id === id)) {
        scene.remove(g)
        clear(g)
        players.delete(id)
      }
    for (const person of people) {
      let g = players.get(person.id)
      if (!g) {
        g = group(scene, person.x, 0, person.z)
        players.set(person.id, g)
      }
      if (g.userData.kind !== person.animal) {
        clear(g)
        g.add(animal(person.animal))
        g.userData.kind = person.animal
      }
      g.userData.person = person
      g.userData.to = new T.Vector3(person.x, person.seat || 0, person.z)
      g.userData.target = person.id === me ? 'self' : 'friend:' + person.id
    }
  }
  function pick(e, includeDrag = false) {
    ray.setFromCamera(
      { x: (e.clientX / el.clientWidth) * 2 - 1, y: 1 - (e.clientY / el.clientHeight) * 2 },
      camera,
    )
    const dest = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
    let key, point
    for (const hit of ray.intersectObjects(scene.children, true)) {
      let m = hit.object
      if (!m.visible || m.isSprite || m.isPoints || m.material.opacity < 1) continue
      while (m && !m.userData.target) m = m.parent
      if (m && m.visible && (includeDrag || m.userData.target !== drag)) {
        key = m.userData.target
        point = hit.point
        break
      }
    }
    return { key, dest, point }
  }
  const touches = new Map()
  let pinch = 0
  el.onpointerleave = () => {
    hover = ''
  }

  const distance = () =>
    Math.hypot(...[0, 1].map((i) => [...touches.values()][0][i] - [...touches.values()][1][i]))
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size === 2) {
      pressed = null
      pinch = distance()
      return
    }
    const key = pick(e, true).key
    pressed = { x: e.clientX, y: e.clientY, az, elev, key, moved: false }
  }
  el.onpointermove = (e) => {
    if (!touches.has(e.pointerId)) {
      if (!mode || mode === 1) {
        hover = pick(e).key
        el.style.cursor = hover ? 'pointer' : 'grab'
      }
      return
    }
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size === 2) {
      let d = distance()
      zoom = clamp((zoom * d) / (pinch || 1), 0.76, 2.35)
      pinch = d
      return
    }
    if (!pressed) return
    const dx = e.clientX - pressed.x,
      dy = e.clientY - pressed.y
    if (!pressed.moved && Math.hypot(dx, dy) < 6) return
    pressed.moved = true
    if (drag && pressed.key === drag) {
      const { dest, key, point } = pick(e)
      if (dest || point) act('drag', Object.assign(dest || point.clone(), { support: key, hit: point }))
    } else {
      az = pressed.az - dx * 0.006
      elev = clamp(pressed.elev + dy * 0.006, -0.82, 1.25)
    }
  }
  el.onpointerup = (e) => {
    touches.delete(e.pointerId)
    if (pressed && !pressed.moved && pressed.key !== drag) {
      const { key, dest, point } = pick(e)
      mode !== 2 &&
        act(
          key || 'walk',
          key === 'tree' && !drag
            ? point
            : (dest || point) && Object.assign(dest || point.clone(), { support: key, hit: point }),
        )
    }
    if (pressed?.moved && drag === pressed.key) act('drop')
    pressed = null
  }
  el.onpointercancel = (e) => {
    touches.delete(e.pointerId)
    pressed = null
  }
  el.onwheel = (e) => {
    e.preventDefault()
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.0009), 0.76, 2.35)
  }
  let studio
  function capture(width, height, treeOnly) {
    const cam = new T.PerspectiveCamera(45, width / height, 0.06, 70)
    const dist = Math.max(7.65, 5.25 / cam.aspect)
    cam.position.set(-2.5, 3.07, -4.3 + dist)
    cam.lookAt(-2.5, 2.68, -4.3)
    studio = { cam, width, height, treeOnly }
    return () => {
      studio = null
      resize()
    }
  }
  function frame(ms) {
    requestAnimationFrame(frame)
    if (document.hidden || ms - last < 1000 / 42) return
    const dt = Math.min(0.08, (ms - last) / 1000)
    last = ms
    const t = ms / 1000
    const mobile = camera.aspect < 0.91
    const me = players.get(self)
    if (!me) return
    const here = me.position
    // Shorten the orbit as the camera approaches the ceiling.
    const high = T.MathUtils.smoothstep(elev, 0.24, 1.25)
    const ahead = 1.55 - high * 1.25
    aim.set(here.x, 1.45 + here.y, here.z - ahead * Math.cos(az))
    aim.x -= ahead * Math.sin(az)
    let r = mobile ? 7 : 9.6,
      h = 3.12 + elev * (elev < 0 ? 5.8 : 4.5)
    if (focus) {
      aim.set(...focus)
      r = watch === 'treeEditor' ? (mobile ? 9.4 : innerHeight < 600 ? 9.2 : 8.4) : range
      h = 0.85 + elev * (elev < 0 ? 2.5 : 4.2)
    }
    r *= 1 - 0.8 * high
    if (mode) {
      aim.set(0, mode === 1 ? 0 : 4, 2)
      r = mode === 1 ? 9 : 28
      h = mode === 1 ? 22 : 10
    }
    if (editTarget) {
      aim.x = editTarget.x
      aim.z = editTarget.z
    }
    eye.set(aim.x + Math.sin(az) * r, aim.y + h, aim.z + Math.cos(az) * r)
    if (!mode) {
      eye.x = clamp(eye.x, -10.36, 10.36)
      eye.z = clamp(eye.z, -6.34, 10.34)
      eye.y = clamp(eye.y, 0.55, 7.15)
    }
    const ease = reduce || !camera.position.length() ? 1 : 1 - Math.exp(-dt * 7)
    look.lerp(aim, ease)
    camera.position.lerp(eye, ease)
    if (
      !mode &&
      (camera.position.y > 7.2 ||
        Math.abs(camera.position.x) > 10.5 ||
        camera.position.z < -6.5 ||
        camera.position.z > 10.5)
    )
      camera.position.copy(eye)
    camera.lookAt(look)
    camera.fov =
      (2 *
        Math.atan(
          (Math.tan(((mode ? 53 : focus ? 49 : 55) * pi) / 360) *
            Math.max(1, (mode ? 1.25 : 1.13) / camera.aspect) ** 0.68) /
            zoom,
        ) *
        180) /
      pi
    const editing =
      !document.body.classList.contains('arranging') &&
      mobile &&
      !document.getElementById('panel').hidden
    if (!mobile && focus && !document.getElementById('panel').hidden) {
      const w = el.clientWidth,
        h = el.clientHeight
      camera.setViewOffset(w, h, Math.min(182, w * 0.18), 0, w, h)
    } else if (editing) {
      const w = el.clientWidth,
        h = el.clientHeight
      camera.setViewOffset(w, h, 0, h * (focus ? 0.215 : 0.2), w, h)
    } else if (camera.view?.enabled) camera.clearViewOffset()
    camera.updateProjectionMatrix()
    room(reduce ? 0 : t, mode, state.wall, state.floor, heat)
    marker.visible = outline.visible = false
    lit.intensity = 0
    const sight = new T.Line3(
      camera.position,
      focus || editTarget ? look : here.clone().add(new T.Vector3(0, 1, 0)),
    )
    const behind = (v, size) =>
      sight.closestPointToPoint(v, true, new T.Vector3()).distanceTo(v) < size &&
      v.distanceTo(sight.end) > size
    tree.visible = !!mode || !behind(new T.Vector3(-2.5, 2.7, -4.3), 1.85)
    for (const [id, g] of objects) {
      const u = g.userData,
        i = u.item,
        lamp = i.kind === 'lamp',
        on = !i.off
      g.visible =
        mode !== 2 &&
        (!!mode ||
          id === drag ||
          id === watch ||
          !['chair', 'lamp', 'plant'].includes(i.kind) ||
          !behind(g.position.clone().add(new T.Vector3(0, lamp ? 2 : 1, 0)), lamp ? 0.84 : 1.34))
      if (u.lid) {
        const f = Math.sin(pi * clamp((ms - (u.pull || -4000)) / 3200, 0, 1))
        u.lid.position.y = 0.49 + f * 0.91
        u.lid.rotation.z = 0.53 * f
        u.prize.visible = f > 0.18
        u.prize.position.y = 0.46 + 0.47 * f
        u.prize.rotation.y = t * 3
      }
      if (u.cord) u.cord.scale.y = 1 + 0.34 * Math.sin(pi * clamp((ms - (u.pull || -1000)) / 450, 0, 1))
      if (u.smoke) {
        let f = (ms - (u.extinguished || -3000)) / 1600
        u.smoke.visible = !on && f < 1
        u.smoke.position.y = 0.9 + f
        u.smoke.scale.setScalar(Math.max(0, 1 - f))
      }
      if (u.bulb) u.bulb.visible = on
      if (u.light) {
        u.light.visible = on
        u.light.scale.y = (lamp ? 3.3 : 1) + 0.1 * Math.sin(t * 9)
        if (
          on &&
          (!lit.intensity ||
            id === watch ||
            (lamp && lit.intensity === 3 && !watch) ||
            (lamp && u.pull && ms - u.pull < 2000))
        ) {
          lit.position.copy(g.position)
          lit.position.y += (lamp ? 2.2 : 0.97) * i.s
          lit.intensity = lamp ? 10 : 3
        }
      }
      if (id === drag) {
        if (['chair', 'desk', 'books', 'gifts'].includes(i.kind)) {
          outline.visible = true
          outline.position.copy(g.position)
          outline.position.y += 0.055
          outline.rotation.y = i.r
          const [w, d] = {
            chair: [1.73, 0.88],
            desk: [1.88, 0.87],
            books: [0.52, 0.4],
            gifts: [0.81, 0.67],
          }[i.kind]
          outline.scale.set(w * i.s, 1, d * i.s)
        } else marker.visible = true
        marker.position.copy(g.position)
        marker.position.y += 0.036
        marker.scale.setScalar(
          i.s *
            ({ table: 1, stool: 0.56, cup: 0.35, cookie: 0.48, light: 0.28, lamp: 0.57 }[i.kind] ||
              0.66),
        )
      }
      if (!lamp && i.kind !== 'photo')
        g.rotation.z = 0.16 * Math.sin(pi * 4 * clamp((ms - (u.pull || -1000)) / 760, 0, 1))
    }
    const dim = objects.get(watch)?.userData.item
    for (const light of scene.children)
      if (light.isHemisphereLight || light.isDirectionalLight) {
        light.userData.full ??= light.intensity
        light.intensity +=
          ((dim?.kind === 'cake' && !dim.off ? 0.42 : 1) * light.userData.full - light.intensity) * ease
      }

    tick(reduce ? 0 : t)
    for (const [id, g] of players) {
      const d = g.userData.to.clone().sub(g.position),
        walk = d.length() > 0.033
      if (walk) g.position.add(d.clampLength(0, dt * (id === self ? 6 : 3.8)))
      const model = g.children[0].children[0]
      const p = g.userData.person,
        a = p.until > Date.now() ? p.action : '',
        phase = t * 10
      const { limbs, snack, mug } = model.userData
      const together = ['拥抱', '击掌', '牵手'].includes(a)
      const eating = p.snackUntil > Date.now()
      snack.visible = eating && p.snack === 'cookie'
      mug.visible = eating && p.snack === 'cup'
      mug.position.y = snack.position.y = 0.65 + 0.12 * Math.sin(phase * 0.6)
      for (const { arm, eye, k } of limbs) {
        eye.scale.y = a === '许愿' || Math.sin(t * 2.6) > 0.996 ? 0.15 : 1
        arm.rotation.z =
          k *
          (a === '挥手' && k > 0
            ? 2.45 + 0.55 * Math.sin(phase)
            : ['欢呼', '跳舞', '跳跃'].includes(a)
              ? 2.28 + 0.38 * Math.sin(phase)
              : 0.32)
        arm.rotation.x = together
          ? a === '击掌'
            ? -2.16
            : -1.34
          : eating || a === '许愿'
            ? -1.63
            : walk
              ? k * Math.sin(phase) * 0.72
              : 0
        arm.position.x = k * (eating || a === '许愿' ? 0.17 : 0.34)
        arm.position.z = together ? 0.27 : eating || a === '许愿' ? 0.29 : 0.02
      }
      const angle = together
        ? p.face
        : p.seat
          ? p.angle || 0
          : a === '转圈'
            ? t * 5
            : walk
              ? Math.atan2(d.x, d.z)
              : az
      model.rotation.y +=
        Math.atan2(Math.sin(angle - model.rotation.y), Math.cos(angle - model.rotation.y)) * 0.19
      model.position.y = reduce ? 0 : walk ? 0.112 * Math.abs(Math.sin(t * 11)) : 0.014 * Math.sin(t * 3)
      model.rotation.z = walk
        ? 0.081 * Math.sin(t * 11)
        : a === '挥手' || a === '跳舞'
          ? 0.25 * Math.sin(phase)
          : a === '歪头'
            ? 0.28
            : 0
      model.rotation.x = a === '许愿' || a === '鞠躬' || a === '吃饼干' || a === '喝可可' ? 0.31 : 0
      model.scale.y = p.seat ? 0.79 : 1
      if (['欢呼', '跳舞', '跳跃'].includes(a)) model.position.y += 0.56 * Math.abs(Math.sin(t * 5))
      g.visible = mode !== 2
    }
    particles.visible = t < burst && !reduce
    if (particles.visible) {
      for (let i = 0; i < 600; i++) {
        const n = Math.floor(i / 100),
          f = (t * 0.69 + n * 0.31) % 1,
          a = (TAU * i) / 100,
          r = (i % 2 ? 1.53 : 0.936) * Math.sin(f * pi * 0.611)
        coords[i * 3] = -4.39 + n * 1.74 + Math.cos(a) * r
        coords[i * 3 + 1] = 3.93 + Math.sin(a) * r - f * f + (n % 2) * 0.68
        coords[i * 3 + 2] = 0.667 + Math.sin(i * 21) * f
      }
      particles.geometry.attributes.position.needsUpdate = true
    }
    if (studio) {
      const { cam, width, height, treeOnly } = studio
      if (el.width !== width || el.height !== height) {
        renderer.setPixelRatio(1)
        renderer.setSize(width, height, false)
      }
      const lens = treeOnly ? cam : camera.clone()
      lens.clearViewOffset()
      lens.aspect = width / height
      lens.updateProjectionMatrix()
      if (treeOnly) {
        room(reduce ? 0 : t, 0, state.wall, state.floor, heat)
        tree.visible = true
        for (const p of players.values()) p.visible = false
        for (const g of objects.values())
          if (g.position.z > -2 && g.userData.item.kind !== 'light') g.visible = false
      }
      renderer.render(scene, lens)
    } else renderer.render(scene, camera)
    camera.updateMatrixWorld()
    for (const node of document.querySelectorAll('[data-spot]')) {
      const key = node.dataset.spot,
        m = objects.get(key) || players.get(key)
      if (!spots[key] && !m) {
        node.hidden = true
        continue
      }
      const v = m ? m.position.clone() : new T.Vector3(...spots[key])
      if (m) {
        const u = m.userData
        if (u.cord) v.copy(u.cord.localToWorld(new T.Vector3(0, -0.81, 0)))
        else
          v.y += players.has(key)
            ? 2.128
            : ({ cake: 0.89, cup: 0.48, cookie: 0.23, chair: 1, desk: 1, stool: 0.88 }[u.item?.kind] ||
                0.326) * (u.item?.s || 1)
        if (node.classList.contains('hot') && hover !== key && here.distanceTo(v) > 3.4) {
          node.hidden = true
          continue
        }
        if (node.classList.contains('mood')) {
          const p = u.person
          node.textContent =
            p.snackUntil > Date.now()
              ? p.snack === 'cookie'
                ? '🍪'
                : '☕'
              : p.until > Date.now()
                ? p.emoji
                : ''
          if (!node.textContent) {
            node.hidden = true
            continue
          }
        }
      }
      if (node.classList.contains('speech')) v.y += 0.68
      if (node.classList.contains('mood')) v.y += 0.52
      if (node.id === 'floatTools') {
        const item = m.userData.item
        v.copy(m.position)
        v.y +=
          ({
            chair: 1.75,
            lamp: 3.15,
            plant: 2.2,
            snowman: 1.65,
            gifts: 1.22,
            desk: 1.15,
            light: 0.35,
            cup: 0.5,
            cookie: 0.24,
            photo: 0.55,
          }[item.kind] || 1) * item.s
        v.project(camera)
        const w = node.offsetWidth || 210
        const x = v.z > 1 ? innerWidth / 2 : ((v.x + 1) * innerWidth) / 2
        const panel = document.getElementById('panel')
        const edge = panel.hidden ? innerWidth - 42 : panel.getBoundingClientRect().left
        node.style.left = clamp(x, w / 2 + 6, edge - w / 2 - 6) + 'px'
        node.style.top = clamp(((1 - v.y) * innerHeight) / 2 - 55, 65, innerHeight - 70) + 'px'
        node.hidden = false
        continue
      }
      v.project(camera)
      node.style.left = (v.x + 1) * 50 + '%'
      node.style.top = (1 - v.y) * 50 + '%'
      node.hidden =
        mode === 2 ||
        (key === 'tree' && !tree.visible) ||
        (!m?.visible && !!m) ||
        Math.abs(v.x) > 0.912 ||
        Math.abs(v.y) > 0.741 ||
        v.z > 1
    }
  }
  requestAnimationFrame(frame)
  // Reuse one WebGL context to generate thumbnails of actual models on demand.
  function thumbnail(kind) {
    if (thumbCache.has(kind)) return thumbCache.get(kind)
    const temp = new T.Scene()
    const object = typeof kind === 'number' ? animal(kind) : furniture({ kind })
    temp.add(object, new T.HemisphereLight(0xffeee1, 0xffdfc4, 2))
    const key = new T.DirectionalLight(0xfffaf2, 2.1)
    key.position.set(-4, 7, 6)
    temp.add(key)
    const bbox = new T.Box3()
    object.updateMatrixWorld(true)
    object.traverse((o) => {
      if (o.isMesh && !o.material.transparent) bbox.expandByObject(o)
    })
    const s = bbox.getSize(new T.Vector3()),
      a = bbox.getCenter(new T.Vector3())
    const w = Math.max(s.x * 1.08, s.y + 0.12 * s.z, s.z * 0.84) * 0.561
    const cam = new T.OrthographicCamera(-w, w, w, -w, 0.01, 50)
    cam.position.set(a.x + 2, a.y + 2, a.z + 9)
    cam.lookAt(a)
    renderer.setPixelRatio(1)
    renderer.setSize(148, 148, false)
    renderer.setClearColor(0, 0)
    renderer.render(temp, cam)
    const url = el.toDataURL()
    thumbCache.set(kind, url)
    clear(object)
    renderer.setClearColor(0x321c1b, 1)
    resize()
    return url
  }
  return {
    capture,
    thumbnail,
    update,
    home,
    walk: (p) => players.get(p.id)?.userData.to.set(p.x, p.seat || 0, p.z),
    yaw: () => az,
    pan(dx, dz) {
      editTarget ??= aim.clone()
      editTarget.x = clamp(editTarget.x + dx, -10, 10)
      editTarget.z = clamp(editTarget.z + dz, -6, 10)
    },
    mode: (n) => {
      home()
      mode = n
      az = n === 2 ? 0.48 : 0
    },
    pull: (id) => {
      if (objects.has(id)) objects.get(id).userData.pull = performance.now()
    },
    heat: () => (heat = heat ? 0 : 1),
    valid: (b) => marker.material.color.set(b ? 0x96ffc0 : 0xff584a),
    focus: (id, v, d) => {
      home()
      focus = v
      range = d
      watch = id
      if (v[2] > 6) az = pi
    },
    select: (id) => (drag = id),
    fire: (sec = 12) => {
      burst = performance.now() / 1000 + sec
    },
    closeup: (v) => {
      mode = 0
      focus = v
      watch = 'treeEditor'
      zoom = 1
      az = 0
      elev = 0
    },
    zoom: (k) => (zoom = clamp(zoom * k, 0.76, 2.35)),
    reduce: () => (reduce = !reduce),
  }
}
