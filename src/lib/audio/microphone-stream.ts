const INPUT_SAMPLE_RATE = 16000;
const CHUNK_SIZE = 2048;

/** AudioWorklet kecil yang mengumpulkan sampel mikrofon lalu mengirimnya per potongan. */
const WORKLET_SOURCE = `
class CaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Float32Array(${CHUNK_SIZE});
    this.length = 0;
  }
  process(inputs) {
    const channel = inputs[0][0];
    if (!channel) return true;
    for (let i = 0; i < channel.length; i++) {
      this.buffer[this.length++] = channel[i];
      if (this.length === this.buffer.length) {
        this.port.postMessage(this.buffer.slice(0));
        this.length = 0;
      }
    }
    return true;
  }
}
registerProcessor("capture-processor", CaptureProcessor);
`;

/**
 * Mengambil suara mikrofon pada 16 kHz untuk Live API. Peredam gema
 * dinyalakan supaya mikrofon laptop tidak menangkap suara Gemini sendiri.
 */
export async function startMicrophoneStream(onChunk: (samples: Float32Array) => void) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
  });
  const context = new AudioContext({ sampleRate: INPUT_SAMPLE_RATE });
  const moduleUrl = URL.createObjectURL(new Blob([WORKLET_SOURCE], { type: "text/javascript" }));

  try {
    await context.audioWorklet.addModule(moduleUrl);
  } finally {
    URL.revokeObjectURL(moduleUrl);
  }

  const node = new AudioWorkletNode(context, "capture-processor");
  node.port.onmessage = (event: MessageEvent<Float32Array>) => onChunk(event.data);
  context.createMediaStreamSource(stream).connect(node);

  return () => {
    node.port.onmessage = null;
    node.disconnect();
    stream.getTracks().forEach((track) => track.stop());
    void context.close();
  };
}
