import * as THREE from 'three'

export interface MascotMotionState {
  /** Signed linear speed (positive = pulling forward / scrolling down, negative = reversing) */
  speed: number
  /** Absolute speed magnitude 0..1+ */
  intensity: number
  /** 0..1 pump surge during pallet transition / hydraulic lift */
  pumpPulse: number
  /** Respect user reduced-motion preference */
  reducedMotion: boolean
}

export interface AnimatedMascotRig {
  root: THREE.Group
  /** Lift group that moves forks + pallet upward together */
  forkLiftGroup: THREE.Group
  update: (dt: number, elapsed: number, state: MascotMotionState) => void
  dispose: () => void
}

interface DustPuff {
  mesh: THREE.Mesh
  mat: THREE.MeshBasicMaterial
  age: number
  life: number
  vx: number
  vy: number
  vz: number
  active: boolean
}

export function buildHamscoMascotRig(): AnimatedMascotRig {
  const disposables: Array<{ dispose: () => void }> = []
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item)
    return item
  }

  const root = new THREE.Group()

  // --- Shared Brand Materials (DESIGN.md tokens) ---
  const matAmber = track(
    new THREE.MeshStandardMaterial({
      color: '#FBA904',
      roughness: 0.36,
      metalness: 0.22,
    }),
  )
  const matAmberSoft = track(
    new THREE.MeshStandardMaterial({
      color: '#FCD478',
      roughness: 0.74,
      metalness: 0.02,
    }),
  )
  const matTerracotta = track(
    new THREE.MeshStandardMaterial({
      color: '#B45404',
      roughness: 0.62,
      metalness: 0.06,
    }),
  )
  const matCream = track(
    new THREE.MeshStandardMaterial({
      color: '#FFFDF9',
      roughness: 0.82,
      metalness: 0.01,
    }),
  )
  const matCheek = track(
    new THREE.MeshStandardMaterial({
      color: '#E3B4A8',
      roughness: 0.78,
      metalness: 0.01,
    }),
  )
  const matSlate = track(
    new THREE.MeshStandardMaterial({
      color: '#476B9E',
      roughness: 0.68,
      metalness: 0.06,
    }),
  )
  const matCharcoal = track(
    new THREE.MeshStandardMaterial({
      color: '#2E2B28',
      roughness: 0.48,
      metalness: 0.18,
    }),
  )
  const matSteel = track(
    new THREE.MeshStandardMaterial({
      color: '#B8C0C8',
      roughness: 0.24,
      metalness: 0.78,
    }),
  )
  const matEye = track(
    new THREE.MeshStandardMaterial({
      color: '#1E1C1A',
      roughness: 0.08,
      metalness: 0.1,
    }),
  )
  const matWhiteGloss = track(
    new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
    }),
  )

  // =========================================================
  // 1. HYDRAULIC PALLET JACK (PATÍN HIDRÁULICO HAMSCO)
  // =========================================================
  const jackGroup = new THREE.Group()
  root.add(jackGroup)

  const forkLiftGroup = new THREE.Group()
  jackGroup.add(forkLiftGroup)

  // Two amber steel forks that glide right through the wooden pallet's forklift slots (z = ±0.24)
  const forkGeo = track(new THREE.BoxGeometry(1.32, 0.046, 0.13))
  const forkTipGeo = track(new THREE.BoxGeometry(0.11, 0.032, 0.125))
  const loadRollerGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.095, 16))
  const spinningWheels: THREE.Object3D[] = []

  for (const z of [-0.24, 0.24]) {
    const fork = new THREE.Mesh(forkGeo, matAmber)
    fork.position.set(0.24, 0.056, z)
    fork.castShadow = true
    fork.receiveShadow = true
    forkLiftGroup.add(fork)

    const tip = new THREE.Mesh(forkTipGeo, matAmber)
    tip.position.set(0.94, 0.049, z)
    tip.castShadow = true
    forkLiftGroup.add(tip)

    // Front load roller wheels (stay on floor)
    const roller = new THREE.Mesh(loadRollerGeo, matCharcoal)
    roller.rotation.x = Math.PI / 2
    roller.position.set(0.78, 0.036, z)
    roller.castShadow = true
    jackGroup.add(roller)
    spinningWheels.push(roller)
  }

  // Rear crossbar connecting the forks
  const crossbarGeo = track(new THREE.BoxGeometry(0.13, 0.12, 0.64))
  const crossbar = new THREE.Mesh(crossbarGeo, matAmber)
  crossbar.position.set(-0.46, 0.115, 0)
  crossbar.castShadow = true
  crossbar.receiveShadow = true
  forkLiftGroup.add(crossbar)

  // Hydraulic pump housing (fixed to rear chassis)
  const pumpBaseGeo = track(new THREE.CylinderGeometry(0.105, 0.115, 0.27, 20))
  const pumpBase = new THREE.Mesh(pumpBaseGeo, matAmber)
  pumpBase.position.set(-0.54, 0.22, 0)
  pumpBase.castShadow = true
  jackGroup.add(pumpBase)

  const pumpCollarGeo = track(new THREE.CylinderGeometry(0.068, 0.08, 0.07, 18))
  const pumpCollar = new THREE.Mesh(pumpCollarGeo, matCharcoal)
  pumpCollar.position.set(-0.54, 0.37, 0)
  jackGroup.add(pumpCollar)

  const pistonGeo = track(new THREE.CylinderGeometry(0.034, 0.034, 0.14, 16))
  const piston = new THREE.Mesh(pistonGeo, matSteel)
  piston.position.set(-0.54, 0.44, 0)
  forkLiftGroup.add(piston)

  // Tandem rear steering wheels (matching Hamsco logo: #2E2B28 tire + #FCD478 amber hub!)
  const steerTireGeo = track(new THREE.CylinderGeometry(0.092, 0.092, 0.056, 22))
  const steerHubGeo = track(new THREE.CylinderGeometry(0.044, 0.044, 0.062, 16))
  const axleGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 12))

  const rearAxle = new THREE.Mesh(axleGeo, matCharcoal)
  rearAxle.rotation.x = Math.PI / 2
  rearAxle.position.set(-0.54, 0.092, 0)
  jackGroup.add(rearAxle)

  for (const z of [-0.14, 0.14]) {
    const wheelGroup = new THREE.Group()
    wheelGroup.position.set(-0.54, 0.092, z)

    const tire = new THREE.Mesh(steerTireGeo, matCharcoal)
    tire.rotation.x = Math.PI / 2
    tire.castShadow = true
    wheelGroup.add(tire)

    const hub = new THREE.Mesh(steerHubGeo, matAmberSoft)
    hub.rotation.x = Math.PI / 2
    wheelGroup.add(hub)

    // Bold cross spokes so wheel spinning is unmistakably visible
    const spokeA = new THREE.Mesh(track(new THREE.BoxGeometry(0.082, 0.016, 0.068)), matTerracotta)
    wheelGroup.add(spokeA)
    const spokeB = new THREE.Mesh(track(new THREE.BoxGeometry(0.016, 0.082, 0.068)), matTerracotta)
    wheelGroup.add(spokeB)

    jackGroup.add(wheelGroup)
    spinningWheels.push(wheelGroup)
  }

  // Articulated Tiller Handle (timón hidráulico) sized ergonomically to mascot chest height
  const handlePivot = new THREE.Group()
  handlePivot.position.set(-0.56, 0.32, 0)
  handlePivot.rotation.z = 0.52 // leans back cleanly toward mascot paws
  jackGroup.add(handlePivot)

  const stemGeo = track(new THREE.CylinderGeometry(0.022, 0.028, 0.42, 14))
  const stem = new THREE.Mesh(stemGeo, matCharcoal)
  stem.position.set(0, 0.21, 0)
  stem.castShadow = true
  handlePivot.add(stem)

  // Ergonomic handle fork + terracotta grip crossbar
  const gripSideGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 12))
  for (const z of [-0.13, 0.13]) {
    const side = new THREE.Mesh(gripSideGeo, matCharcoal)
    side.position.set(0, 0.45, z)
    handlePivot.add(side)
  }
  const gripBottomGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 12))
  const gripBottom = new THREE.Mesh(gripBottomGeo, matCharcoal)
  gripBottom.rotation.x = Math.PI / 2
  gripBottom.position.set(0, 0.40, 0)
  handlePivot.add(gripBottom)

  const gripTopGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.30, 16))
  const gripTop = new THREE.Mesh(gripTopGeo, matTerracotta)
  gripTop.rotation.x = Math.PI / 2
  gripTop.position.set(0, 0.50, 0)
  gripTop.castShadow = true
  handlePivot.add(gripTop)

  // Release trigger lever
  const triggerGeo = track(new THREE.BoxGeometry(0.024, 0.018, 0.11))
  const trigger = new THREE.Mesh(triggerGeo, matAmber)
  trigger.position.set(0.025, 0.46, 0)
  handlePivot.add(trigger)

  // =========================================================
  // 2. 3D HAMSCO HAMSTER MASCOT (faithful to hamsco-logo.svg)
  // =========================================================
  const mascotRoot = new THREE.Group()
  mascotRoot.position.set(-1.14, 0, 0)
  mascotRoot.scale.setScalar(1.16)
  root.add(mascotRoot)

  // Ground shadow directly under mascot feet
  const mascotShadowGeo = track(new THREE.CircleGeometry(0.34, 24))
  const mascotShadowMat = track(
    new THREE.MeshBasicMaterial({
      color: '#2E261E',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
  )
  const mascotShadow = new THREE.Mesh(mascotShadowGeo, mascotShadowMat)
  mascotShadow.rotation.x = -Math.PI / 2
  mascotShadow.position.set(0, 0.006, 0)
  mascotRoot.add(mascotShadow)

  // Feet (terracotta warehouse boots with charcoal soles)
  const footGeo = track(new THREE.SphereGeometry(0.088, 18, 14))
  const soleGeo = track(new THREE.CylinderGeometry(0.075, 0.082, 0.028, 16))

  const createFoot = (zPos: number) => {
    const fGroup = new THREE.Group()
    fGroup.position.set(0.02, 0.072, zPos)

    const boot = new THREE.Mesh(footGeo, matTerracotta)
    boot.scale.set(1.32, 0.72, 0.92)
    boot.position.set(0.02, 0.01, 0)
    boot.castShadow = true
    fGroup.add(boot)

    const sole = new THREE.Mesh(soleGeo, matCharcoal)
    sole.scale.set(1.32, 1, 0.92)
    sole.position.set(0.02, -0.052, 0)
    fGroup.add(sole)

    mascotRoot.add(fGroup)
    return fGroup
  }

  const leftFoot = createFoot(0.115)
  const rightFoot = createFoot(-0.115)

  // Upper body group (bounces, leans into pulls/pushes, breathes)
  const bodyGroup = new THREE.Group()
  bodyGroup.position.set(0, 0.42, 0)
  mascotRoot.add(bodyGroup)

  // Plump golden-amber hamster torso
  const torsoGeo = track(new THREE.SphereGeometry(0.275, 28, 22))
  const torso = new THREE.Mesh(torsoGeo, matAmberSoft)
  torso.scale.set(0.96, 1.06, 1.02)
  torso.castShadow = true
  torso.receiveShadow = true
  bodyGroup.add(torso)

  // Warm cream belly patch
  const bellyGeo = track(new THREE.SphereGeometry(0.21, 22, 18))
  const belly = new THREE.Mesh(bellyGeo, matCream)
  belly.scale.set(0.74, 0.92, 0.88)
  belly.position.set(0.105, -0.03, 0)
  bodyGroup.add(belly)

  // Slate-blue Hamsco industrial warehouse vest (#476B9E / #587CB4) with amber safety stripe
  const vestGeo = track(new THREE.CylinderGeometry(0.245, 0.278, 0.30, 26, 1, false, 0.62, Math.PI * 2 - 1.24))
  const vest = new THREE.Mesh(vestGeo, matSlate)
  vest.rotation.y = Math.PI / 2 // leaves front belly neatly open like a real warehouse vest!
  vest.position.set(-0.01, -0.02, 0)
  vest.castShadow = true
  bodyGroup.add(vest)

  const safetyStripeGeo = track(
    new THREE.CylinderGeometry(0.268, 0.274, 0.042, 26, 1, true, 0.64, Math.PI * 2 - 1.28),
  )
  const safetyStripe = new THREE.Mesh(safetyStripeGeo, matAmber)
  safetyStripe.rotation.y = Math.PI / 2
  safetyStripe.position.set(-0.01, -0.075, 0)
  bodyGroup.add(safetyStripe)

  // Fluffy hamster tail in back
  const tailGeo = track(new THREE.SphereGeometry(0.075, 16, 14))
  const tail = new THREE.Mesh(tailGeo, matAmberSoft)
  tail.position.set(-0.275, -0.14, 0)
  tail.castShadow = true
  bodyGroup.add(tail)

  // Articulated arms reaching forward to grip the pallet jack handle
  const armGeo = track(new THREE.CapsuleGeometry(0.056, 0.24, 10, 16))
  const pawGeo = track(new THREE.SphereGeometry(0.068, 16, 14))
  const cuffGeo = track(new THREE.CylinderGeometry(0.062, 0.062, 0.032, 14))

  const createArm = (side: 1 | -1) => {
    const shoulderPivot = new THREE.Group()
    shoulderPivot.position.set(0.06, 0.10, side * 0.235)

    const armMesh = new THREE.Mesh(armGeo, matAmberSoft)
    armMesh.rotation.z = -Math.PI / 2
    armMesh.position.set(0.15, 0, 0)
    armMesh.castShadow = true
    shoulderPivot.add(armMesh)

    const cuff = new THREE.Mesh(cuffGeo, matSlate)
    cuff.rotation.z = Math.PI / 2
    cuff.position.set(0.05, 0, 0)
    shoulderPivot.add(cuff)

    const paw = new THREE.Mesh(pawGeo, matAmberSoft)
    paw.position.set(0.30, 0, 0)
    paw.castShadow = true
    shoulderPivot.add(paw)

    bodyGroup.add(shoulderPivot)
    return shoulderPivot
  }

  const leftArm = createArm(1)
  const rightArm = createArm(-1)

  // --- Expressive Hamster Head (faithful to logo silhouette) ---
  const headGroup = new THREE.Group()
  headGroup.position.set(0.03, 0.36, 0)
  bodyGroup.add(headGroup)

  const headGeo = track(new THREE.SphereGeometry(0.255, 32, 24))
  const headMesh = new THREE.Mesh(headGeo, matAmberSoft)
  headMesh.scale.set(1.02, 0.94, 1.09)
  headMesh.castShadow = true
  headMesh.receiveShadow = true
  headGroup.add(headMesh)

  // Warm cream facial oval
  const muzzleGeo = track(new THREE.SphereGeometry(0.185, 24, 18))
  const muzzle = new THREE.Mesh(muzzleGeo, matCream)
  muzzle.scale.set(0.76, 0.72, 1.02)
  muzzle.position.set(0.12, -0.045, 0)
  headGroup.add(muzzle)

  // Iconic round terracotta + soft amber ears (from hamsco-logo.svg!)
  const outerEarGeo = track(new THREE.SphereGeometry(0.098, 20, 16))
  const innerEarGeo = track(new THREE.SphereGeometry(0.056, 16, 12))

  const createEar = (side: 1 | -1) => {
    const earPivot = new THREE.Group()
    earPivot.position.set(-0.02, 0.215, side * 0.19)

    const outer = new THREE.Mesh(outerEarGeo, matTerracotta)
    outer.scale.set(0.54, 1.0, 1.0)
    outer.castShadow = true
    earPivot.add(outer)

    const inner = new THREE.Mesh(innerEarGeo, matAmberSoft)
    inner.scale.set(0.62, 1.0, 1.0)
    inner.position.set(0.025, 0, 0)
    earPivot.add(inner)

    headGroup.add(earPivot)
    return earPivot
  }

  const leftEar = createEar(1)
  const rightEar = createEar(-1)

  // Chubby rosy cheeks (#E3B4A8 / sand blush)
  const cheekGeo = track(new THREE.SphereGeometry(0.064, 18, 14))
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, matCheek)
    cheek.scale.set(0.72, 0.85, 1.05)
    cheek.position.set(0.205, -0.035, side * 0.152)
    headGroup.add(cheek)
  }

  // Glossy dark eyes with crisp white catchlights inside blink group
  const blinkGroup = new THREE.Group()
  blinkGroup.position.set(0.228, 0.062, 0)
  headGroup.add(blinkGroup)

  const eyeGeo = track(new THREE.SphereGeometry(0.042, 18, 14))
  const catchlightGeo = track(new THREE.SphereGeometry(0.014, 10, 8))
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, matEye)
    eye.position.set(0, 0, side * 0.095)
    blinkGroup.add(eye)

    const glint = new THREE.Mesh(catchlightGeo, matWhiteGloss)
    glint.position.set(0.034, 0.016, side * 0.088)
    blinkGroup.add(glint)
  }

  // Terracotta button nose
  const noseGeo = track(new THREE.SphereGeometry(0.036, 16, 12))
  const nose = new THREE.Mesh(noseGeo, matTerracotta)
  nose.scale.set(0.84, 0.72, 1.18)
  nose.position.set(0.272, -0.008, 0)
  headGroup.add(nose)

  // Cheerful smile arc sitting cleanly proud of the cream muzzle
  const smileGeo = track(new THREE.TorusGeometry(0.044, 0.012, 10, 20, Math.PI * 0.76))
  const smile = new THREE.Mesh(smileGeo, matCharcoal)
  smile.position.set(0.258, -0.044, 0)
  smile.rotation.y = Math.PI / 2
  smile.rotation.z = Math.PI * 1.12
  headGroup.add(smile)

  // =========================================================
  // 3. ANIMATED MOTION DUST PUFFS (visible behind feet & wheels)
  // =========================================================
  const puffGeo = track(new THREE.SphereGeometry(0.072, 10, 8))
  const puffs: DustPuff[] = []
  for (let i = 0; i < 8; i++) {
    const pMat = track(
      new THREE.MeshBasicMaterial({
        color: '#DCCAB8',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    )
    const pMesh = new THREE.Mesh(puffGeo, pMat)
    pMesh.visible = false
    root.add(pMesh)
    puffs.push({
      mesh: pMesh,
      mat: pMat,
      age: 0,
      life: 0.72,
      vx: 0,
      vy: 0,
      vz: 0,
      active: false,
    })
  }

  // Internal animation accumulators
  let walkPhase = 0
  let wheelAngle = 0
  let puffCooldown = 0
  let nextPuffIdx = 0
  let blinkTimer = 2.6

  const gripLocalPos = new THREE.Vector3()
  const leftShoulderWorld = new THREE.Vector3()
  const rightShoulderWorld = new THREE.Vector3()
  const aimTarget = new THREE.Vector3()

  function update(dt: number, elapsed: number, state: MascotMotionState) {
    const { speed, intensity, pumpPulse, reducedMotion } = state
    const motionScale = reducedMotion ? 0.35 : 1.0
    const clampedIntensity = Math.min(intensity, 1.8)

    // 1. Wheel spin & energetic foot stride cycle (clearly visible even before scroll!)
    const activeStride = (7.4 + clampedIntensity * 12.0) * motionScale
    const dir = speed < -0.12 ? -1 : 1
    walkPhase += dt * activeStride * dir
    wheelAngle -= dt * (4.2 + speed * 11.5) * motionScale

    spinningWheels.forEach((w) => {
      w.rotation.z = wheelAngle
    })

    // 2. Expressive foot stepping animation
    const strideAmp = (0.125 + clampedIntensity * 0.085) * motionScale
    const liftAmp = (0.072 + clampedIntensity * 0.048) * motionScale
    const lSin = Math.sin(walkPhase)
    const rSin = Math.sin(walkPhase + Math.PI)

    leftFoot.position.x = 0.02 + lSin * strideAmp
    leftFoot.position.y = 0.072 + Math.max(0, Math.cos(walkPhase)) * liftAmp
    leftFoot.rotation.z = -lSin * (0.28 + clampedIntensity * 0.24) * motionScale

    rightFoot.position.x = 0.02 + rSin * strideAmp
    rightFoot.position.y = 0.072 + Math.max(0, Math.cos(walkPhase + Math.PI)) * liftAmp
    rightFoot.rotation.z = -rSin * (0.28 + clampedIntensity * 0.24) * motionScale

    // 3. Body bounce, pushing lean & squash-and-stretch
    const stepBounce = Math.abs(Math.sin(walkPhase)) * (0.052 + clampedIntensity * 0.036) * motionScale
    bodyGroup.position.y = 0.42 + stepBounce

    // Energetic forward pushing lean (negative Z tilts +Y torso toward +X pallet!)
    const leanTarget =
      Math.max(-0.22, Math.min(0.32, 0.14 + speed * 0.24 + pumpPulse * 0.14)) * motionScale
    bodyGroup.rotation.z = -leanTarget
    bodyGroup.rotation.x = Math.sin(walkPhase) * (0.055 + clampedIntensity * 0.045) * motionScale
    const stretch = Math.sin(walkPhase * 2) * (0.032 + clampedIntensity * 0.024) * motionScale
    bodyGroup.scale.set(1 - stretch * 0.4, 1 + stretch, 1 - stretch * 0.4)

    // 4. Head looks warmly toward the +Z viewer (NEGATIVE Y rotation turns +X face toward +Z!)
    headGroup.rotation.y =
      -0.52 + Math.sin(elapsed * 1.5 * motionScale) * 0.18 + Math.min(0.24, clampedIntensity * 0.14)
    headGroup.rotation.z = leanTarget * 0.55 + Math.sin(walkPhase) * 0.06 * motionScale
    headGroup.rotation.x = Math.cos(walkPhase) * 0.05 * motionScale

    // Bouncy Hamsco ears reacting to every step
    const earBounce = Math.sin(walkPhase * 2) * (0.14 + clampedIntensity * 0.08) * motionScale
    leftEar.rotation.x = earBounce
    rightEar.rotation.x = -earBounce * 0.9

    // Natural eye blink every ~3.2 seconds
    blinkTimer -= dt
    if (blinkTimer <= 0) {
      blinkTimer = 3.0 + Math.sin(elapsed * 1.7) * 0.8
    }
    blinkGroup.scale.y = blinkTimer < 0.12 ? 0.1 : 1.0

    // 5. Rhythmic hydraulic tiller pumping + noticeable fork suspension lift
    const pumpOsc =
      (Math.sin(walkPhase * 0.5) * (0.11 + clampedIntensity * 0.07) +
        Math.sin(pumpPulse * Math.PI * 2) * 0.24) *
      motionScale
    handlePivot.rotation.z = 0.52 + pumpOsc
    handlePivot.rotation.y = Math.sin(walkPhase * 0.5) * 0.07 * motionScale + speed * 0.08

    // Fork hydraulic lift visibly bobs pallet with each push & lifts higher on pallet swap
    const forkY =
      0.032 +
      (Math.abs(Math.sin(walkPhase)) * (0.022 + clampedIntensity * 0.016) + pumpPulse * 0.08) *
        motionScale
    forkLiftGroup.position.y = forkY

    // 6. Keep mascot paws locked accurately onto the terracotta tiller grip!
    handlePivot.updateMatrixWorld(true)
    bodyGroup.updateMatrixWorld(true)

    const aimArm = (arm: THREE.Group, shoulderLocalZ: number, gripZ: number) => {
      gripLocalPos.set(0, 0.50, gripZ)
      handlePivot.localToWorld(gripLocalPos)
      bodyGroup.worldToLocal(gripLocalPos)

      const sPos = shoulderLocalZ > 0 ? leftShoulderWorld : rightShoulderWorld
      sPos.copy(arm.position)
      aimTarget.subVectors(gripLocalPos, sPos)

      const totalDist = Math.max(0.18, aimTarget.length())
      const horizDist = Math.max(0.001, Math.hypot(aimTarget.x, aimTarget.z))
      const yaw = Math.atan2(-aimTarget.z, aimTarget.x)
      const pitch = Math.atan2(aimTarget.y, horizDist)
      arm.rotation.set(0, yaw, pitch)
      arm.scale.set(Math.min(1.35, Math.max(0.7, totalDist / 0.305)), 1, 1)
    }

    aimArm(leftArm, 1, 0.115)
    aimArm(rightArm, -1, -0.115)

    // 7. Continuous playful warehouse dust puffs behind feet & wheels (faster on scroll!)
    puffCooldown -= dt
    const spawnInterval = 0.28 / (1 + clampedIntensity * 2.2)
    if (!reducedMotion && puffCooldown <= 0) {
      const puff = puffs[nextPuffIdx]
      nextPuffIdx = (nextPuffIdx + 1) % puffs.length
      puff.active = true
      puff.age = 0
      puff.life = 0.62 + Math.random() * 0.18
      const fromFoot = nextPuffIdx % 2 === 0
      puff.mesh.position.set(
        fromFoot ? -1.32 : -0.66,
        0.07,
        (Math.random() - 0.5) * 0.28,
      )
      puff.vx = (speed < -0.15 ? 1 : -1) * (0.65 + clampedIntensity * 0.65 + Math.random() * 0.25)
      puff.vy = 0.28 + Math.random() * 0.18
      puff.vz = (Math.random() - 0.5) * 0.18
      puff.mesh.scale.setScalar(0.55)
      puff.mesh.visible = true
      puffCooldown = spawnInterval
    }

    puffs.forEach((p) => {
      if (!p.active) return
      p.age += dt
      if (p.age >= p.life) {
        p.active = false
        p.mesh.visible = false
        p.mat.opacity = 0
        return
      }
      const t = p.age / p.life
      p.mesh.position.x += p.vx * dt
      p.mesh.position.y += p.vy * dt
      p.mesh.position.z += p.vz * dt
      p.mesh.scale.setScalar(0.55 + t * 1.25)
      p.mat.opacity = (1 - t) * (0.42 + Math.min(0.2, clampedIntensity * 0.14))
    })
  }

  return {
    root,
    forkLiftGroup,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose())
    },
  }
}
