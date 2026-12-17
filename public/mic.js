// Audio worklet: turns microphone audio into 16 kHz 16-bit chunks of about 100 ms.
class Mic extends AudioWorkletProcessor {
  constructor() { super(); this.out = []; this.position = 0; }
  process(inputs) {
    const input = inputs[0][0];
    if (input) {
      const step = sampleRate / 16000;
      for (; this.position < input.length; this.position += step) {
        const s = Math.max(-1, Math.min(1, input[Math.floor(this.position)]));
        this.out.push(s * 0x7fff);
      }
      this.position -= input.length;
      if (this.out.length >= 1600) this.port.postMessage(Int16Array.from(this.out.splice(0, 1600)));
    }
    return true;
  }
}
registerProcessor("sena-mic", Mic);
