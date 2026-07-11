import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgpu';
import '@tensorflow/tfjs-backend-webgl';

export class DetectionService {
  constructor() {
    this.model = null;
    this.labels = [];
    this.config = null;
    this.isLoadedFlag = false;
  }

  // TODO [Basic] Muat model dan metadata secara bersamaan, lalu simpan ke instance
  // TODO [Advance] Implementasikan strategi Backend Adaptive
  async loadModel() {
    try {
      // Backend Adaptive Strategy
      let isWebGPUSet = false;
      if (navigator.gpu) {
        try {
          await tf.setBackend('webgpu');
          await tf.ready();
          isWebGPUSet = true;
          console.log("Menggunakan backend: WebGPU");
        } catch (e) {
          console.warn("Gagal menggunakan WebGPU, fallback ke WebGL", e);
          await tf.setBackend('webgl');
          await tf.ready();
          console.log("Menggunakan backend: WebGL");
        }
      } else {
        await tf.setBackend('webgl');
        await tf.ready();
        console.log("Menggunakan backend: WebGL");
      }

      // Load model & metadata
      try {
        const [model, metadataResponse] = await Promise.all([
          tf.loadLayersModel('/model/model.json'),
          fetch('/model/metadata.json')
        ]);
        
        const metadata = await metadataResponse.json();
        this.model = model;
        this.labels = metadata.labels;
      } catch (loadError) {
        // Jika gagal saat menggunakan WebGPU (contoh: error 'producer'), fallback ke WebGL lalu coba lagi
        if (isWebGPUSet) {
          console.warn("WebGPU gagal memuat model (kemungkinan error 'producer'), mencoba fallback ke WebGL...", loadError);
          await tf.setBackend('webgl');
          await tf.ready();
          
          const [model, metadataResponse] = await Promise.all([
            tf.loadLayersModel('/model/model.json'),
            fetch('/model/metadata.json')
          ]);
          
          const metadata = await metadataResponse.json();
          this.model = model;
          this.labels = metadata.labels;
        } else {
          throw loadError;
        }
      }
      
      this.isLoadedFlag = true;
      
      // Warmup model to prevent lag on first inference
      tf.tidy(() => {
        this.model.predict(tf.zeros([1, 224, 224, 3]));
      });
      
    } catch (error) {
      console.error("Gagal memuat model TensorFlow:", error);
      throw error;
    }
  }

  // TODO [Basic] Lakukan prediksi pada elemen gambar yang diberikan dan kembalikan hasilnya
  async predict(imageElement) {
    if (!this.isLoadedFlag || !this.model) return null;

    try {
      const result = tf.tidy(() => {
        // Preprocessing TM model: resize to 224x224, float, normalize to [-1, 1], expand dims
        const tensor = tf.browser.fromPixels(imageElement)
          .resizeBilinear([224, 224])
          .toFloat()
          .div(tf.scalar(127.5))
          .sub(tf.scalar(1))
          .expandDims();

        const predictions = this.model.predict(tensor);
        const data = predictions.dataSync();

        // Find best score
        let maxScore = -1;
        let maxIdx = -1;

        for (let i = 0; i < data.length; i++) {
          if (data[i] > maxScore) {
            maxScore = data[i];
            maxIdx = i;
          }
        }

        return {
          className: this.labels[maxIdx],
          score: maxScore,
          isValid: true,
          confidence: maxScore * 100
        };
      });

      return result;
    } catch (error) {
      console.error('Error saat prediksi:', error);
      return null;
    }
  }

  // TODO [Basic] Periksa apakah model sudah dimuat dan siap digunakan
  isLoaded() {
    return this.isLoadedFlag;
  }
}
