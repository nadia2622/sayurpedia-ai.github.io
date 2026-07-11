export class CameraService {
  constructor() {
    this.stream = null;
    this.video = null;
    this.canvas = null;
    this.config = null;
    this.fps = 30;
    this.devices = [];
    this.currentCameraId = 'default';
  }

  setVideoElement(videoElement) {
    this.video = videoElement;
  }

  setCanvasElement(canvasElement) {
    this.canvas = canvasElement;
  }

  // TODO [Basic] Tambahkan konfigurasi kamera untuk mendapatkan daftar perangkat input video
  // TODO [Basic] Dapatkan constraints kamera berdasarkan konfigurasi dan kamera yang dipilih
  async loadCameras() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      throw new Error('MediaDevices API tidak didukung di browser ini.');
    }

    // Minta izin terlebih dahulu agar label perangkat terlihat
    try {
      const initialStream = await navigator.mediaDevices.getUserMedia({ video: true });
      initialStream.getTracks().forEach((track) => track.stop());
    } catch (e) {
      throw new Error('Izin kamera ditolak atau kamera tidak tersedia.');
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    this.devices = devices.filter((device) => device.kind === 'videoinput');
    return this.devices;
  }

  // TODO [Basic] Memulai kamera dengan perangkat yang dipilih dan menampilkan pada elemen video
  async startCamera(selectedCameraId) {
    this.stopCamera();

    if (selectedCameraId) {
      this.currentCameraId = selectedCameraId;
    }
    const targetCameraId = this.currentCameraId;

    const constraints = {
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: this.fps, max: this.fps }
      }
    };

    if (targetCameraId === 'front') {
      constraints.video.facingMode = 'user';
    } else if (targetCameraId === 'back' || targetCameraId === 'default') {
      constraints.video.facingMode = { ideal: 'environment' };
    } else if (targetCameraId) {
      constraints.video.deviceId = { exact: targetCameraId };
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (this.video) {
        this.video.srcObject = this.stream;
        await new Promise((resolve) => {
          this.video.onloadedmetadata = () => {
            this.video.play();
            resolve();
          };
        });
      }
    } catch (error) {
      console.error('Gagal memulai kamera:', error);
      throw error;
    }
  }

  // TODO [Basic] Menghentikan siaran kamera dan membersihkan sumber daya
  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
  }

  // TODO [Skilled] Implementasikan metode untuk mengatur FPS kamera
  setFPS(fps) {
    this.fps = fps;
    // Jika kamera sedang jalan, restart kamera agar FPS baru diterapkan
    if (this.isActive()) {
      const activeTrack = this.stream.getVideoTracks()[0];
      const settings = activeTrack.getSettings();
      // Restart dengan deviceId / facingMode yang sedang aktif
      let selectedCameraId = 'default';
      if (settings.facingMode === 'user') selectedCameraId = 'front';
      else if (settings.deviceId) selectedCameraId = settings.deviceId;

      this.startCamera(selectedCameraId);
    }
  }

  // TODO [Basic] Periksa apakah kamera sedang aktif
  isActive() {
    return this.stream !== null && this.stream.active;
  }

  // TODO [Basic] Periksa apakah elemen video siap untuk digunakan
  isReady() {
    return this.video !== null && this.video.readyState >= 2; // HAVE_CURRENT_DATA
  }
}