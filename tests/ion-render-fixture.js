'use strict';
const vm = require('node:vm');

// The renderer fixtures run drawWorld in isolation. Load the same Íon helpers
// as the campaign with an empty image cache to exercise the sprite fallback.
module.exports = function ionRenderFixture(source) {
  const start = source.indexOf('const ionDirections=');
  const end = source.indexOf('for(let ch of', start);
  if (start < 0 || end < 0) throw Error('Íon renderer setup missing');
  return vm.runInNewContext(
    source.slice(start, end) + '\n;({ionAtlas, ionFrame, ionDirection, ionDirections, ionLaserAnchors, ionClips, assets: {}})',
    {allSpritePaths: []}
  );
};
