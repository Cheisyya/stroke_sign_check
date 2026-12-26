const MAX_HEAD_ANGLE_DEG = 10;
const MIN_STRAIGHT_SHARE = 0.8;

export interface HeadPose {
  yaw: number;
  pitch: number;
  roll: number;
}

const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/**
 * Membaca sudut kepala dari matriks arah wajah MediaPipe (4×4, column-major).
 * yaw = menoleh, pitch = menunduk/mendongak, roll = miring.
 */
export function headPoseFromMatrix(data: ArrayLike<number>): HeadPose {
  const at = (row: number, col: number) => data[col * 4 + row];

  return {
    yaw: toDegrees(Math.asin(Math.max(-1, Math.min(1, -at(2, 0))))),
    pitch: toDegrees(Math.atan2(at(2, 1), at(2, 2))),
    roll: toDegrees(Math.atan2(at(1, 0), at(0, 0))),
  };
}

export function isHeadStraight(pose: HeadPose, limit = MAX_HEAD_ANGLE_DEG) {
  return Math.abs(pose.yaw) <= limit && Math.abs(pose.pitch) <= limit && Math.abs(pose.roll) <= limit;
}

/** Kepala lurus di sebagian besar rekaman. Null berarti wajah tidak terbaca di frame itu. */
export function isMostlyStraight(poses: (HeadPose | null)[]) {
  const straight = poses.filter((pose) => pose !== null && isHeadStraight(pose)).length;
  return poses.length > 0 && straight / poses.length >= MIN_STRAIGHT_SHARE;
}
