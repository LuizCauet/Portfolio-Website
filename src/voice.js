// A short, user-triggered note. Crossfade adjacent selections to avoid clicks.
export function createPlayer(onStop) {
  let context,
    current,
    timer,
    request = 0;
  const fade = 0.018;
  function release() {
    if (!current) return;
    const { source, level } = current;
    const now = context.currentTime;
    if (level.gain.cancelAndHoldAtTime) level.gain.cancelAndHoldAtTime(now);
    else {
      const value = level.gain.value;
      level.gain.cancelScheduledValues(now);
      level.gain.setValueAtTime(value, now);
    }
    level.gain.linearRampToValueAtTime(0, now + fade);
    source.stop(now + fade);
    current = null;
  }
  function stop() {
    request++;
    clearTimeout(timer);
    release();
    onStop();
  }
  function sound(samples) {
    const buffer = context.createBuffer(1, samples.length, context.sampleRate);
    buffer.copyToChannel(samples, 0);
    const source = context.createBufferSource(),
      level = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = (220 * samples.length) / context.sampleRate;
    const now = context.currentTime;
    level.gain.setValueAtTime(0, now);
    level.gain.linearRampToValueAtTime(0.075, now + fade);
    source.connect(level).connect(context.destination);
    source.onended = () => {
      source.disconnect();
      level.disconnect();
    };
    release();
    source.start(now);
    current = { source, level };
  }
  return {
    async play(getSamples) {
      const id = ++request;
      context ??= new AudioContext();
      await context.resume();
      if (id !== request) return;
      sound(getSamples());
      timer = setTimeout(stop, 4000);
    },
    change(samples) {
      if (current) sound(samples);
    },
    stop,
  };
}
