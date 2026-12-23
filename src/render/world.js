import { roomPixelDensity } from './camera.js'
import { modelNames as names } from '../game/collectibles.js'
import { contactRadius } from '../game/placement.js'
import { pieceMesh } from './models.js'
import { buildInterior } from './interior.js'
import { roomRenderer } from './software.js'
import * as THREE from 'three'
import { RenderPixelatedPass } from 'three/addons/postprocessing/RenderPixelatedPass.js'
// Keep a single WebGL context across rounds. World (u,v,z) maps to
// (u,-v,z) so that both game axes point down the screen.
let gpu
function gameRenderer(canvas, view, spec, pieces, density, onRestore) {
  // Four world units per pixel keeps the grid fixed across zoom and device
  // pixel ratios. CSS scales the finished room, including its undo snapshots.
  density = Math.min(density, roomPixelDensity)
  if (!gpu) {
    const gl = canvas.getContext('webgl2', { alpha: false })
    if (!gl) return roomRenderer(canvas, view, spec, pieces, density, 1)
    gpu = new THREE.WebGLRenderer({ canvas, context: gl })
    gpu.shadowMap.enabled = true
    gpu.shadowMap.type = THREE.PCFShadowMap
    gpu.setClearColor(0xffedcd)
    canvas.addEventListener('webglcontextrestored', onRestore)
  }
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(
    (view.left - 720) / Math.SQRT2,
    (view.left + view.width - 720) / Math.SQRT2,
    -view.upper / Math.sqrt(1.5),
    -(view.upper + view.height) / Math.sqrt(1.5),
    1,
    16500,
  )
  camera.position.set(5000, -5000, 5000)
  camera.up.set(0, 0, 1)
  camera.lookAt(0, 0, 0)
  const width = Math.ceil(view.width * density),
    height = Math.ceil(view.height * density)
  gpu.setSize(width, height, false)
  const fill = new THREE.HemisphereLight(0xfffaff, 0xffdbcd, 2.1)
  fill.position.set(0, 0, 1)
  const sun = new THREE.DirectionalLight(0xfff3d9, 1.8)
  sun.target.position.set(660, -660, 0)
  sun.position.set(880, -1240, 1550)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -1080,
    right: 1080,
    top: 1080,
    bottom: -1080,
    near: 100,
    far: 3000,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00009
  sun.shadow.normalBias = 1.3
  sun.shadow.radius = 2
  scene.add(fill, sun, sun.target)
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
  // Keep a visible-item mask in the color target's alpha.
  // This respects furniture occlusion and never outlines hidden edges.
  const { faces, lamp } = buildInterior(spec)
  const furnishings = paint.clone()
  if (lamp) furnishings.defines = { ...furnishings.defines, ROOM_LAMP: 1 }
  furnishings.onBeforeCompile = (shader) => {
    // Work in view space like the Lambert normals. Only scenery receives
    // the warm bounce and direct light, before conversion to display RGB.
    if (lamp) {
      shader.uniforms.roomLamp = {
        value: new THREE.Vector4(lamp.u, -lamp.v, lamp.z, lamp.radius),
      }
      shader.fragmentShader = 'uniform vec4 roomLamp;\n' + shader.fragmentShader
    }
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      #ifdef ROOM_LAMP
        vec3 toLamp = (viewMatrix * vec4(roomLamp.xyz, 1.)).xyz + vViewPosition;
        float distance2 = dot(toLamp, toLamp);
        float fade = max(0., 1. - distance2 / (roomLamp.w * roomLamp.w));
        float facing = max(0., dot(normal, toLamp) * inversesqrt(distance2 + 6400.));
        float warmth = fade * fade * (.32 + .68 * facing);
        outgoingLight += warmth * (diffuseColor.rgb + .055) * vec3(3.6, 1.55, .34);
      #endif
      #include <opaque_fragment>
      gl_FragColor.a = 0.0;`,
    )
  }
  // Run both passes on the same low-resolution grid for one-pixel outlines.
  const pixels = new RenderPixelatedPass(1, scene, camera)
  pixels.setSize(width, height)
  const target = new THREE.WebGLRenderTarget(width, height, {
    depthBuffer: false,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    colorSpace: THREE.SRGBColorSpace,
  })
  const overlay = new THREE.Scene()
  const finish = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      picture: { value: target.texture },
      stepSize: { value: new THREE.Vector2(1 / width, 1 / height) },
    },
    vertexShader: `varying vec2 at;
   void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `uniform sampler2D picture;
   uniform vec2 stepSize;
   varying vec2 at;
   void main(){
    vec4 p=texture2D(picture,at);
    // The pixel pass shades alpha along with RGB. Recover the binary mask.
    p.a=step(.5,p.a);
    vec2 h=vec2(stepSize.x,0.),v=vec2(0.,stepSize.y);
    float hi=max(max(texture2D(picture,at+h).a,texture2D(picture,at-h).a),
                 max(texture2D(picture,at+v).a,texture2D(picture,at-v).a));
    float shadow=texture2D(picture,at+v*2.).a;
    vec3 rich=mix(vec3(dot(p.rgb,vec3(.21,.72,.07))),p.rgb,1.06);
    vec3 col=mix(p.rgb,rich*1.04,p.a);
    col*=1.-.24*max(0.,shadow-p.a);
    gl_FragColor=vec4(mix(col,vec3(.088,.032,.018),.82*max(0.,hi-p.a)),1.);
    #include <colorspace_fragment>
   }`,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), finish)
  quad.frustumCulled = false
  overlay.add(quad)
  const cache = new Map(),
    objects = new Map(),
    colors = new Map()
  function geometry(key, faces) {
    if (cache.has(key)) return cache.get(key)
    const positions = [],
      tints = []
    for (const [hex, a, b, c, d] of faces) {
      if (!colors.has(hex)) colors.set(hex, new THREE.Color(hex))
      const col = colors.get(hex)
      for (const p of d ? [a, c, b, a, d, c] : [a, c, b]) {
        positions.push(p[0], -p[1], p[2])
        tints.push(col.r, col.g, col.b)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    cache.set(key, geo)
    return geo
  }
  function add(geo) {
    const mesh = new THREE.Mesh(geo, paint)
    mesh.receiveShadow = mesh.castShadow = true
    scene.add(mesh)
    return mesh
  }
  const interior = add(geometry('room', faces))
  interior.material = furnishings
  let decorations
  let scenery = { faces }
  function decorate(newFaces) {
    if (decorations) {
      scene.remove(decorations)
      decorations.geometry.dispose()
      cache.delete('decorations')
    }
    scenery = { faces: faces.concat(newFaces) }
    decorations = add(geometry('decorations', newFaces))
    decorations.material = furnishings
    render()
  }
  function position(mesh, p) {
    const { u, v, z } = p.position
    if (p.rotation) {
      // Reflect V for Three's world. Axial rotation vectors flip X and Z.
      const [x, y, h, w] = p.rotation
      mesh.quaternion.set(-x, y, -h, w)
    } else mesh.rotation.set(0, 0, (-p.a * Math.PI) / 180)
    const [du, dv, dz] = p.origin ?? [0, 0, 0],
      r = contactRadius(p)
    mesh.position.set(u + r * du, -v - r * dv, z + r * dz)
  }
  function addPiece(p) {
    const mesh = add(geometry(p.k + '-' + p.v + (p.side ? '-side' : ''), pieceMesh(names[p.k], p)))
    mesh.scale.setScalar(contactRadius(p))
    position(mesh, p)
    mesh.userData.piece = p.id
    objects.set(p.id, mesh)
  }
  for (const p of pieces) addPiece(p)
  function render(id) {
    if (objects.has(id)) {
      scene.remove(objects.get(id))
      objects.delete(id)
    }
    pixels.render(gpu, target)
    gpu.setRenderTarget(null)
    gpu.render(overlay, camera)
  }
  render()
  const ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2()
  function pick(x, y) {
    const rect = canvas.getBoundingClientRect()
    ndc.set(((x - rect.left) * 2) / rect.width - 1, 1 - ((y - rect.top) * 2) / rect.height)
    ray.setFromCamera(ndc, camera)
    const target = ray.intersectObjects([...objects.values()], false)[0]
    if (!target) return -1
    ray.far = target.distance - 0.01
    const hidden =
      ray.intersectObject(interior, false).length > 0 ||
      (decorations && ray.intersectObject(decorations, false).length > 0)
    ray.far = Infinity
    return hidden ? -1 : target.object.userData.piece
  }
  function dispose() {
    for (const geo of cache.values()) geo.dispose()
    paint.dispose()
    furnishings.dispose()
    pixels.dispose()
    finish.dispose()
    quad.geometry.dispose()
    target.dispose()
    sun.shadow.dispose()
  }
  // Only on a missed tap, resolve a small depth-tested patch instead of
  // firing hundreds of individual rays or reading back the GPU framebuffer.
  function touchPatch(x, y, radius, nearby) {
    const rect = canvas.getBoundingClientRect(),
      density = rect.width / view.width
    const side = (radius * 2 + 1) / density
    const left = view.left + (x - rect.left - radius) / density
    const upper = view.upper + (y - rect.top - radius) / density
    const ids = roomRenderer(
      null,
      { left, upper, width: side, height: side },
      scenery,
      nearby,
      density,
      1,
    )
    const stride = Math.ceil(side * density)
    return (dx, dy) => ids[(dy + radius) * stride + dx + radius] - 1
  }
  return {
    pick,
    touchPatch,
    decorate,
    render,
    dispose,
    animate(pieces) {
      for (const p of pieces) if (objects.has(p.id)) position(objects.get(p.id), p)
      render()
    },
    restore(p) {
      addPiece(p)
      render()
    },
  }
}

export { gameRenderer, gpu }
