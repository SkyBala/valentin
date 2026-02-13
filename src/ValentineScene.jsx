import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

function ValentineScene() {
  const mountRef = useRef(null)

  useEffect(() => {
    const messageEl = document.getElementById('message')
    const heartRainContainer = document.getElementById('heart-rain')

    // ----- базовая 3D‑сцена -----
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0xf4b7ff, 0.03)

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    )
    camera.position.set(0, 2.2, 8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio || 1.5)
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const mount = mountRef.current
    if (!mount) return
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = 4
    controls.maxDistance = 10
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.25

    // ----- свет -----
    const ambientLight = new THREE.AmbientLight(0xffe4fa, 0.9)
    scene.add(ambientLight)

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2)
    dirLight.position.set(6, 10, 5)
    scene.add(dirLight)

    const rimLight = new THREE.DirectionalLight(0xff80d5, 0.6)
    rimLight.position.set(-4, 6, -6)
    scene.add(rimLight)

    // ----- геометрия сердца -----
    function createHeartGeometry(scale = 1) {
      const heartShape = new THREE.Shape()
      const x = 0
      const y = 0

      heartShape.moveTo(x, y + 0.8)
      heartShape.bezierCurveTo(x, y + 1.2, x - 0.8, y + 1.4, x - 1.4, y + 0.7)
      heartShape.bezierCurveTo(x - 2.1, y - 0.3, x - 0.8, y - 1.4, x, y - 2)
      heartShape.bezierCurveTo(x + 0.8, y - 1.4, x + 2.1, y - 0.3, x + 1.4, y + 0.7)
      heartShape.bezierCurveTo(x + 0.8, y + 1.4, x, y + 1.2, x, y + 0.8)

      const extrudeSettings = {
        steps: 12,
        depth: 0.5 * scale,
        bevelEnabled: true,
        bevelThickness: 0.18 * scale,
        bevelSize: 0.2 * scale,
        bevelSegments: 10,
      }

      const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings)
      geometry.center()
      geometry.scale(scale, scale, scale)

      return geometry
    }

    const baseHeartGeometry = createHeartGeometry(0.6)
    const baseHeartMaterial = new THREE.MeshStandardMaterial({
      color: 0xff2f6f,
      metalness: 0.25,
      roughness: 0.2,
      emissive: 0xff2f6f,
      emissiveIntensity: 0.35,
    })

    // ----- коробка с крышкой -----
    const boxGroup = new THREE.Group()
    scene.add(boxGroup)

    const boxMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.08,
    })

    const accentMaterial = new THREE.MeshStandardMaterial({
      color: 0xff8ac9,
      roughness: 0.25,
      metalness: 0.2,
    })

    // дно коробки
    const boxBaseGeom = new THREE.BoxGeometry(4, 1.6, 4)
    const boxBase = new THREE.Mesh(boxBaseGeom, boxMaterial)
    boxBase.position.y = 0.8
    boxGroup.add(boxBase)

    // "лента" вокруг
    const stripeGeom = new THREE.BoxGeometry(4.05, 0.3, 0.4)
    const stripeFront = new THREE.Mesh(stripeGeom, accentMaterial)
    stripeFront.position.set(0, 0.95, 2.02)
    const stripeBack = stripeFront.clone()
    stripeBack.position.z = -2.02
    stripeBack.rotation.y = Math.PI
    const stripeSideGeom = new THREE.BoxGeometry(0.4, 0.3, 4.05)
    const stripeLeft = new THREE.Mesh(stripeSideGeom, accentMaterial)
    stripeLeft.position.set(-2.02, 0.95, 0)
    const stripeRight = stripeLeft.clone()
    stripeRight.position.x = 2.02
    boxGroup.add(stripeFront, stripeBack, stripeLeft, stripeRight)

    // крышка коробки (отдельная группа для анимации открытия)
    const lidPivot = new THREE.Group()
    boxGroup.add(lidPivot)

    const lidGeom = new THREE.BoxGeometry(4.2, 0.4, 4.2)
    const lid = new THREE.Mesh(lidGeom, boxMaterial)

    // смещаем шарнир к заднему краю коробки
    lidPivot.position.set(0, 1.6, -2.1)
    lid.position.set(0, 0, 2.1)
    lidPivot.add(lid)

    // акцент на крышке
    const lidStripeGeom = new THREE.BoxGeometry(4.25, 0.12, 0.5)
    const lidStripe = new THREE.Mesh(lidStripeGeom, accentMaterial)
    lidStripe.position.set(0, 0.15, 0)
    lid.add(lidStripe)

    // слегка наклоняем всю коробку в начале
    boxGroup.rotation.y = 0.4
    boxGroup.position.y = 0.2

    // ----- сердечки внутри коробки -----
    const burstHeartsGroup = new THREE.Group()
    boxGroup.add(burstHeartsGroup)

    const burstHearts = []

    function createBurstHeart() {
      const mesh = new THREE.Mesh(baseHeartGeometry, baseHeartMaterial.clone())

      const px = (Math.random() - 0.5) * 1.4
      const pz = (Math.random() - 0.5) * 1.4
      const py = 1.1 + Math.random() * 0.2

      mesh.position.set(px, py, pz)
      mesh.rotation.y = Math.random() * Math.PI * 2

      const speed = 1.6 + Math.random() * 1.2
      const angle = (Math.random() - 0.5) * 0.6
      const spread = (Math.random() - 0.5) * 0.8

      mesh.userData.velocity = new THREE.Vector3(
        Math.sin(angle) * 0.5,
        speed,
        spread,
      )

      mesh.userData.spin = new THREE.Vector3(
        (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 1.5,
      )

      mesh.material.transparent = true
      mesh.material.opacity = 1

      burstHeartsGroup.add(mesh)
      burstHearts.push(mesh)
    }

    const BURST_HEARTS_COUNT = 55
    for (let i = 0; i < BURST_HEARTS_COUNT; i++) {
      createBurstHeart()
    }

    // ----- тайминг анимации -----
    const LID_OPEN_START = 1.5
    const LID_OPEN_END = 3.5
    const HEART_BURST_START = 2.4
    const SHOW_MESSAGE_TIME = 6.5
    const BOX_FADE_START = 10.0
    const BOX_FADE_END = 12.5

    let textShown = false
    let rainStarted = false

    function startHeartRain() {
      if (!heartRainContainer || rainStarted) return
      rainStarted = true

      const HEART_RAIN_COUNT = 70

      for (let i = 0; i < HEART_RAIN_COUNT; i++) {
        const span = document.createElement('span')
        span.className = 'heart'
        span.textContent = '❤'

        span.style.left = `${Math.random() * 100}vw`
        span.style.fontSize = `${18 + Math.random() * 18}px`
        span.style.animationDelay = `${Math.random() * 4}s`
        span.style.animationDuration = `${4.5 + Math.random() * 3}s`

        heartRainContainer.appendChild(span)
      }
    }

    function showMessage() {
      if (!messageEl || textShown) return
      textShown = true
      messageEl.classList.add('visible')
    }

    // ----- ресайз -----
    function handleResize() {
      const { innerWidth, innerHeight } = window
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(innerWidth, innerHeight)
    }
    window.addEventListener('resize', handleResize)

    // ----- основной цикл анимации -----
    const clock = new THREE.Clock()
    let elapsedTotal = 0
    let frameId

    function animate() {
      frameId = requestAnimationFrame(animate)

      const delta = clock.getDelta()
      elapsedTotal += delta

      // анимация открытия крышки
      if (elapsedTotal > LID_OPEN_START) {
        const t = Math.min(
          (elapsedTotal - LID_OPEN_START) / (LID_OPEN_END - LID_OPEN_START),
          1,
        )
        const openAngle = -Math.PI * 0.8
        lidPivot.rotation.x = openAngle * t
      }

      // полёт сердечек из коробки
      if (elapsedTotal > HEART_BURST_START) {
        const gravity = -2.4

        burstHearts.forEach((heart) => {
          const v = heart.userData.velocity
          const spin = heart.userData.spin

          v.y += gravity * delta * 0.5

          heart.position.x += v.x * delta
          heart.position.y += v.y * delta
          heart.position.z += v.z * delta

          heart.rotation.x += spin.x * delta
          heart.rotation.y += spin.y * delta
          heart.rotation.z += spin.z * delta

          if (heart.position.y > 7 || heart.position.y < -1) {
            heart.material.opacity = Math.max(
              0,
              heart.material.opacity - delta * 0.6,
            )
          }
        })
      }

      // текст
      if (elapsedTotal > SHOW_MESSAGE_TIME) {
        showMessage()
      }

      // исчезание коробки
      if (elapsedTotal > BOX_FADE_START) {
        const t = Math.min(
          (elapsedTotal - BOX_FADE_START) / (BOX_FADE_END - BOX_FADE_START),
          1,
        )

        const opacity = 1 - t

        boxGroup.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            if (!obj.material.transparent) obj.material.transparent = true
            obj.material.opacity = opacity
            if (opacity <= 0.02) obj.visible = false
          }
        })

        if (t > 0.4) {
          startHeartRain()
        }
      }

      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
      controls.dispose()
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className="three-root" />
}

export default ValentineScene

