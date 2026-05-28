import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges tailwind classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Converts Float32Array to Int16Array (PCM16)
 */
export function float32ToPcm16(float32Array: Float32Array): Int16Array {
  const pcm16Array = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    pcm16Array[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return pcm16Array;
}

/**
 * Converts Int16Array (PCM16) to Float32Array
 */
export function pcm16ToFloat32(pcm16Array: Int16Array): Float32Array {
  const float32Array = new Float32Array(pcm16Array.length);
  for (let i = 0; i < pcm16Array.length; i++) {
    float32Array[i] = pcm16Array[i] / 0x8000;
  }
  return float32Array;
}

/**
 * Encodes Int16Array to Base64
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  // Safely handle environments where btoa resides on window (browser)
  if (typeof window !== "undefined") {
    return window.btoa(binary);
  }
  return Buffer.from(binary, "binary").toString("base64");
}

/**
 * Decodes Base64 to ArrayBuffer
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  if (typeof window !== "undefined") {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }
  const buffer = Buffer.from(base64, "base64");
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
}
