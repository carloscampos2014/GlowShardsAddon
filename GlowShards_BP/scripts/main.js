import { world, BlockPermutation } from "@minecraft/server";

const GLOW_PREFIX = "glowshards:anfibrilho_";

// Offsets around the placed block to extend illumination (~40 blocks radius):
// anéis de luz invisível a 10 e a 25 blocos (cada light_block nível 15
// ilumina até 15 blocos), nas 8 direções horizontais e na vertical.
const LIGHT_OFFSETS = [
  { x: 10, y: 0, z: 0 },
  { x: -10, y: 0, z: 0 },
  { x: 0, y: 0, z: 10 },
  { x: 0, y: 0, z: -10 },
  { x: 10, y: 0, z: 10 },
  { x: 10, y: 0, z: -10 },
  { x: -10, y: 0, z: 10 },
  { x: -10, y: 0, z: -10 },
  { x: 25, y: 0, z: 0 },
  { x: -25, y: 0, z: 0 },
  { x: 0, y: 0, z: 25 },
  { x: 0, y: 0, z: -25 },
  { x: 25, y: 0, z: 25 },
  { x: 25, y: 0, z: -25 },
  { x: -25, y: 0, z: 25 },
  { x: -25, y: 0, z: -25 },
  { x: 0, y: 10, z: 0 },
  { x: 0, y: -10, z: 0 },
  { x: 0, y: 25, z: 0 },
  { x: 0, y: -25, z: 0 }
];

function getLightPermutation() {
  return BlockPermutation.resolve("minecraft:light_block", {
    block_light_level: 15
  });
}

function setAreaLight(dimension, origin, place) {
  const lightPerm = place ? getLightPermutation() : null;

  for (const offset of LIGHT_OFFSETS) {
    try {
      const target = dimension.getBlock({
        x: origin.x + offset.x,
        y: origin.y + offset.y,
        z: origin.z + offset.z
      });
      if (!target) continue;

      if (place && target.typeId === "minecraft:air") {
        target.setPermutation(lightPerm);
      } else if (!place && target.typeId === "minecraft:light_block") {
        target.setType("minecraft:air");
      }
    } catch {
      // Ignore unloaded chunks or out-of-bounds coordinates
    }
  }
}

world.afterEvents.playerPlaceBlock.subscribe((event) => {
  if (event.block.typeId.startsWith(GLOW_PREFIX)) {
    setAreaLight(event.dimension, event.block.location, true);
  }
});

world.afterEvents.playerBreakBlock.subscribe((event) => {
  if (event.brokenBlockPermutation.type.id.startsWith(GLOW_PREFIX)) {
    setAreaLight(event.dimension, event.block.location, false);
  }
});
