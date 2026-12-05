// One period, without a duplicate endpoint at the loop boundary.
export function makeWave(mix) {
  return Float32Array.from({ length: 200 }, (_, i) => {
    const t = (2 * Math.PI * i) / 200;
    return (
      1.48 * Math.sin(t - 0.9 + 1.8 * mix) +
      0.95 * mix * Math.sin(2 * t + 4.1 * mix) +
      0.65 * (1 - mix) * Math.sin(3 * t - 3.4 * mix)
    );
  });
}
