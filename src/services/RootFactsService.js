import { TONE_CONFIG } from '../utils/config.js';
import { pipeline, env } from '@huggingface/transformers';

export class RootFactsService {
  constructor() {
    this.generator = null;
    this.isModelLoaded = false;
    this.isGenerating = false;
    this.config = null;
    this.currentBackend = null;
    this.currentTone = TONE_CONFIG.defaultTone;
  }

  // TODO [Basic] Muat model dan inisialisasi pipeline text2text-generation
  // TODO [Advance] Implementasikan strategi Backend Adaptive
  async loadModel() {
    let device = 'wasm';

    if (navigator.gpu) {
      try {
        device = 'webgpu';
        console.log('Transformers.js menggunakan backend: WebGPU');
      } catch (e) {
        console.warn('Gagal menggunakan WebGPU untuk Transformers, fallback ke wasm', e);
        device = 'wasm';
      }
    } else {
      console.log('Transformers.js menggunakan backend: wasm');
    }

    this.currentBackend = device;

    env.allowLocalModels = false;
    env.useBrowserCache = true;

    try {
      this.generator = await pipeline('text2text-generation', 'Xenova/LaMini-Flan-T5-78M', {
        device: device,
        dtype: 'q4'
      });
      this.isModelLoaded = true;
    } catch (error) {
      console.error('Gagal memuat model teks:', error);
      throw error;
    }
  }

  // TODO [Advance] Konfigurasi tone fakta yang dihasilkan
  setTone(tone) {
    this.currentTone = tone;
  }

  // TODO [Basic] Lakukan prediksi pada elemen gambar yang diberikan dan kembalikan hasilnya
  // TODO [Skilled] Konfigurasikan parameter generasi berdasarkan kebutuhan
  // TODO [Advance] Implemenasikan parameter tone untuk mengatur nada fakta yang dihasilkan
  async generateFacts(vegetableName) {
    if (!this.isModelLoaded || this.isGenerating) return null;

    this.isGenerating = true;
    try {
      let tonePrompt = '';
      switch (this.currentTone) {
      case 'funny':
        tonePrompt = 'Tell me a very funny and hilarious fun fact about ';
        break;
      case 'professional':
        tonePrompt = 'Provide a scientific and professional nutritional fact about ';
        break;
      case 'casual':
        tonePrompt = 'Tell me a casual and interesting daily fun fact about ';
        break;
      case 'normal':
      default:
        tonePrompt = 'Tell me an interesting fun fact about ';
        break;
      }

      const prompt = `${tonePrompt}${vegetableName}.`;

      const result = await this.generator(prompt, {
        max_new_tokens: 150,
        temperature: 0.7,
        top_p: 0.9,
        do_sample: true
      });

      this.isGenerating = false;
      return result[0].generated_text;
    } catch (error) {
      console.error('Error generating facts:', error);
      this.isGenerating = false;
      return 'error';
    }
  }

  // TODO [Basic] Periksa apakah model sudah dimuat dan siap digunakan
  isReady() {
    return this.isModelLoaded;
  }
}
