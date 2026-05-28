import { arrayBufferToBase64, base64ToArrayBuffer, float32ToPcm16, pcm16ToFloat32 } from "./utils";

export class AudioController {
  private audioContext: AudioContext | null = null;
  private microphoneStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private inputSampleRate = 16000;
  private outputSampleRate = 24000;
  private playbackStartTime = 0;

  constructor() {}

  async startMicrophone(onAudioChunk: (base64Data: string) => void) {
    if (!this.audioContext) {
      this.audioContext = new AudioContext({ sampleRate: this.inputSampleRate });
    }

    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }

    this.microphoneStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    const source = this.audioContext.createMediaStreamSource(this.microphoneStream);
    // ScriptProcessor is deprecated but widely supported and easier for this environment
    this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcm16 = float32ToPcm16(inputData);
      const base64 = arrayBufferToBase64(pcm16.buffer);
      onAudioChunk(base64);
    };

    source.connect(this.processor);
    this.processor.connect(this.audioContext.destination);
  }

  stopMicrophone() {
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.microphoneStream) {
      this.microphoneStream.getTracks().forEach((track) => track.stop());
      this.microphoneStream = null;
    }
  }

  async playAudioChunk(base64Data: string) {
    if (!this.audioContext) {
      this.audioContext = new AudioContext({ sampleRate: this.outputSampleRate });
    }

    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }

    const arrayBuffer = base64ToArrayBuffer(base64Data);
    const pcm16 = new Int16Array(arrayBuffer);
    const float32 = pcm16ToFloat32(pcm16);

    const audioBuffer = this.audioContext.createBuffer(1, float32.length, this.outputSampleRate);
    audioBuffer.getChannelData(0).set(float32);

    const source = this.audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.audioContext.destination);

    // Schedule playback to avoid gaps
    const now = this.audioContext.currentTime;
    if (this.playbackStartTime < now) {
      this.playbackStartTime = now + 0.1; // Add small buffer
    }

    source.start(this.playbackStartTime);
    this.playbackStartTime += audioBuffer.duration;
  }

  stopPlayback() {
    this.playbackStartTime = 0;
    // For a real app, we'd keep track of all source nodes and stop them,
    // but clearing startTime is a good start for resetting the queue.
  }

  close() {
    this.stopMicrophone();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
