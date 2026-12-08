import { useState } from "react";

interface AvatarProps {
  /** Size of the circle: a number of pixels, or any CSS length such as "3.5rem". */
  size: number | string;
  /** Team avatar number (1 to 8). Without it, or if its picture is missing, a grey circle is shown. */
  number?: number | undefined;
}

/** Round avatar. Pictures live in frontend/public/avatars/1.png ... 8.png. */
export default function Avatar({ size, number }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full bg-avatar"
      style={{ width: size, height: size }}
    >
      {number !== undefined && !failed ? (
        <img
          src={`/avatars/${number}.png`}
          alt=""
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  );
}
