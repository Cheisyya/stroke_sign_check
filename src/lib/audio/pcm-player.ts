const OUTPUT_SAMPLE_RATE = 24000;

/** Memutar potongan suara Gemini berurutan tanpa jeda, dan bisa dihentikan saat dipotong. */
export class PcmPlayer {
  private context = new AudioContext({ sampleRate: OUTPUT_SAMPLE_RATE });
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();

  enqueue(samples: Float32Array) {
    const buffer = this.context.createBuffer(1, samples.length, OUTPUT_SAMPLE_RATE);
    buffer.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.context.destination);
    source.onended = () => this.sources.delete(source);

    this.nextStartTime = Math.max(this.nextStartTime, this.context.currentTime);
    source.start(this.nextStartTime);
    this.nextStartTime += buffer.duration;
    this.sources.add(source);
  }

  stop() {
    this.sources.forEach((source) => source.stop());
    this.sources.clear();
    this.nextStartTime = 0;
  }

  close() {
    this.stop();
    void this.context.close();
  }
}
