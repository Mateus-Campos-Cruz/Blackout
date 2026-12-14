/* Physical collision model. Prepare once, then query independently of artwork. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BlackoutCollision = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LEGACY_SOLID_IDS = Object.freeze([2, 3, 4, 10, 11]);

  function dimensions(width, height) {
    if (!Number.isSafeInteger(width) || width <= 0 ||
        !Number.isSafeInteger(height) || height <= 0)
      throw new TypeError('Invalid collision dimensions');
  }

  function copyMask(mask, width, height) {
    dimensions(width, height);
    if (!Array.isArray(mask) || mask.length !== height)
      throw new TypeError('Invalid collision height');
    return Object.freeze(Array.from(mask, row => {
      if (!Array.isArray(row) || row.length !== width)
        throw new TypeError('Invalid collision width');
      return Object.freeze(Array.from(row, cell => {
        if (cell !== 0 && cell !== 1 && cell !== false && cell !== true)
          throw new TypeError('Invalid collision cell');
        return cell === 1 || cell === true;
      }));
    }));
  }

  // Legacy IDs are used only during conversion, never during a query.
  function fromLegacy(tiles, width, height) {
    dimensions(width, height);
    if (!Array.isArray(tiles) || tiles.length !== height)
      throw new TypeError('Invalid legacy height');
    const mask = Array.from(tiles, row => {
      if (!Array.isArray(row) || row.length !== width)
        throw new TypeError('Invalid legacy width');
      return Array.from(row, id => {
        if (!Number.isSafeInteger(id) || id < 0)
          throw new TypeError('Invalid legacy tile ID');
        return LEGACY_SOLID_IDS.includes(id);
      });
    });
    return copyMask(mask, width, height);
  }

  function create(map) {
    if (!map || typeof map !== 'object') throw new TypeError('Invalid map');
    const {width, height} = map;
    const mask = map.collision === undefined
      ? fromLegacy(map.tiles, width, height)
      : copyMask(map.collision, width, height);

    const gate = map.entities?.find(e => e.type === 'gate');
    const gateX = gate ? Math.floor(gate.x / 32) : 34, gateY = gate ? Math.floor(gate.y / 32) : 18;
    if (gate && (!Number.isFinite(gate.x) || !Number.isFinite(gate.y) || gateX < 0 || gateY < 0 || gateX >= width || gateY >= height || !mask[gateY][gateX])) throw new TypeError('Invalid gate position');

    // Only the laser can cross a temporarily stunned gate; ordinary movement
    // and projectiles still collide until the gate is actually opened.
    function isSolid(x, y, options = {}) {
      if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y))
        throw new TypeError('Invalid tile coordinates');
      if (!options || typeof options !== 'object' ||
          (options.gateOpen !== undefined && typeof options.gateOpen !== 'boolean') ||
          (options.gateStunned !== undefined && typeof options.gateStunned !== 'boolean') ||
          (options.forLaser !== undefined && typeof options.forLaser !== 'boolean'))
        throw new TypeError('Invalid collision options');
      if (x < 0 || y < 0 || x >= width || y >= height) return true;
      if (x === gateX && y === gateY &&
          (options.gateOpen || (options.forLaser && options.gateStunned))) return false;
      return mask[y][x];
    }
    return Object.freeze({width, height, mask, isSolid});
  }

  return Object.freeze({LEGACY_SOLID_IDS, copyMask, fromLegacy, create});
});