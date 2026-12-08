import { useState } from "react";
import { MAP_WIDTH } from "./PathNode";

interface MascotSpotProps {
  mapHeight: number;
}

/**
 * The mascot area on the right of the map. Shows frontend/public/mascot.png when it exists,
 * otherwise the dashed "Mascot" placeholder box from the Figma design.
 */
export default function MascotSpot({ mapHeight }: MascotSpotProps) {
  const [missing, setMissing] = useState(false);

  return (
    <>
      {/* soft shadow under the mascot */}
      <div
        className="absolute rounded-full bg-black/10"
        style={{
          left: `${(255 / MAP_WIDTH) * 100}%`,
          top: `${(160 / mapHeight) * 100}%`,
          width: `${(82 / MAP_WIDTH) * 100}%`,
          aspectRatio: "82 / 22",
        }}
      />
      <div
        className="absolute"
        style={{
          left: `${(257 / MAP_WIDTH) * 100}%`,
          top: `${(91 / mapHeight) * 100}%`,
          width: `${(78 / MAP_WIDTH) * 100}%`,
          aspectRatio: "78 / 85",
        }}
      >
        {missing ? (
          <div className="flex size-full items-center justify-center rounded-mascot border-2 border-dashed border-locked bg-surface">
            <span className="text-micro font-extrabold text-trail">Mascot</span>
          </div>
        ) : (
          <img
            src="/mascot.png"
            alt="Mascot"
            className="size-full object-contain"
            onError={() => setMissing(true)}
          />
        )}
      </div>
    </>
  );
}
