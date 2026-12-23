import { names } from '../game/collectibles.js'
import { contactRadius, projectPoint } from '../game/placement.js'
import { addPieceMesh, meshBuilder } from './mesh.js'
import { pieceMesh } from './models.js'

// The top and right extremes of a tilted prop can be different vertices.
// Find the point on the actual mesh furthest along the upper-right diagonal.
export function storyCorner(p) {
  const model = meshBuilder()
  const { u, v, z } = p.position
  addPieceMesh(model, pieceMesh(names[p.k], p), p, u, v, z, contactRadius(p))
  let best = -Infinity
  let corner
  for (const face of model.faces) {
    for (let i = 1; i < face.length; i++) {
      const point = projectPoint(...face[i])
      const score = point[0] - point[1]
      if (score > best) {
        best = score
        corner = point
      }
    }
  }
  return corner
}
