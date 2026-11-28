import { world, BlockPermutation } from "@minecraft/server";

const GLOW_PREFIX = "glowshards:anfibrilho_";

// Offsets around the placed block to extend illumination (~25 blocks radius)
const LIGHT_OFFSETS = [
  { x: 10, y: 0, z: 0 },
  { x: -10, y: 0, z: 0 },
  { x: 0, y: 0, z: 10 },
  { x: 0, y: 0, z: -10 },
  { x: 10, y: 0, z: 10 },
  { x: 10, y: 0, z: -10 },
  { x: -10, y: 0, z: 10 },
  { x: -10, y: 0, z: -10 },
  { x: 0, y: 10, z: 0 }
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
