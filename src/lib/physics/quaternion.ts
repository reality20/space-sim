export const quaternion = {
  identity: { w: 1, x: 0, y: 0, z: 0 },

  fromAxisAngle(axis: { x: number; y: number; z: number }, angleRad: number): { w: number; x: number; y: number; z: number } {
    const half = angleRad / 2;
    const s = Math.sin(half);
    const length = Math.sqrt(axis.x * axis.x + axis.y * axis.y + axis.z * axis.z) || 1;
    return {
      w: Math.cos(half),
      x: (axis.x / length) * s,
      y: (axis.y / length) * s,
      z: (axis.z / length) * s,
    };
  },

  multiply(a: { w: number; x: number; y: number; z: number }, b: { w: number; x: number; y: number; z: number }): { w: number; x: number; y: number; z: number } {
    return {
      w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
      x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
      y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
      z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    };
  },

  normalize(q: { w: number; x: number; y: number; z: number }): { w: number; x: number; y: number; z: number } {
    const mag = Math.sqrt(q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z) || 1;
    return { w: q.w / mag, x: q.x / mag, y: q.y / mag, z: q.z / mag };
  },

  toRotationMatrix(q: { w: number; x: number; y: number; z: number }): number[][] {
    const w = q.w, x = q.x, y = q.y, z = q.z;
    return [
      [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
      [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
    ];
  },

  fromEulerZYX(rollZ: number, pitchY: number, yawX: number): { w: number; x: number; y: number; z: number } {
    const cz = Math.cos(rollZ / 2), sz = Math.sin(rollZ / 2);
    const cy = Math.cos(pitchY / 2), sy = Math.sin(pitchY / 2);
    const cx = Math.cos(yawX / 2), sx = Math.sin(yawX / 2);
    return {
      w: cz * cy * cx - sz * sy * sx,
      x: cz * cy * sx + sz * sy * cx,
      y: sz * cy * sx + cz * sy * cx,
      z: sz * cy * cx - cz * sy * sx,
    };
  },

  derivative(
    q: { w: number; x: number; y: number; z: number },
    omega: { x: number; y: number; z: number },
  ): { w: number; x: number; y: number; z: number } {
    return {
      w: -0.5 * (q.x * omega.x + q.y * omega.y + q.z * omega.z),
      x: 0.5 * (q.w * omega.x + q.y * omega.z - q.z * omega.y),
      y: 0.5 * (q.w * omega.y - q.x * omega.z + q.z * omega.x),
      z: 0.5 * (q.w * omega.z + q.x * omega.y - q.y * omega.x),
    };
  },

  conjugate(q: { w: number; x: number; y: number; z: number }): { w: number; x: number; y: number; z: number } {
    return { w: q.w, x: -q.x, y: -q.y, z: -q.z };
  },

  rotateVector(
    q: { w: number; x: number; y: number; z: number },
    v: { x: number; y: number; z: number },
  ): { x: number; y: number; z: number } {
    const vq = { w: 0, x: v.x, y: v.y, z: v.z };
    const r = quaternion.multiply(quaternion.multiply(q, vq), quaternion.conjugate(q));
    return { x: r.x, y: r.y, z: r.z };
  },
};
