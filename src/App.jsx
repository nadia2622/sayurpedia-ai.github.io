import { useRef, useState, useEffect } from 'react';
import Header from './components/Header';
import CameraSection from './components/CameraSection';
import InfoPanel from './components/InfoPanel';
import { useAppState } from './hooks/useAppState';
import { CameraService } from './services/CameraService';
import { DetectionService } from './services/DetectionService';
import { RootFactsService } from './services/RootFactsService';
import { isValidDetection, APP_CONFIG } from './utils/config';

function App() {
  const { state, actions } = useAppState();
  const detectionCleanupRef = useRef(null);
  const isRunningRef = useRef(false);
  const [currentTone, setCurrentTone] = useState('normal');

  // TODO [Basic] Inisialisasi layanan deteksi, kamera, dan generator fakta saat aplikasi dimuat
  useEffect(() => {
    let isMounted = true;
    const initializeServices = async () => {
      try {
        const cameraService = new CameraService();
        const detectionService = new DetectionService();
        const factsService = new RootFactsService();

        actions.setServices({
          camera: cameraService,
          detector: detectionService,
          generator: factsService
        });

        // Initialize Camera
        await cameraService.loadCameras();

        // Load models with progress updates
        actions.setModelStatus('Memuat Model AI... 0%');

        await Promise.all([
          detectionService.loadModel(),
          factsService.loadModel()
        ]);

        if (isMounted) {
          actions.setModelStatus('Model AI Siap');
        }
      } catch (error) {
        console.error('Inisialisasi gagal:', error);
        if (isMounted) {
          actions.setError(error.message || 'Gagal memuat model. Periksa koneksi atau console log.');
          actions.setModelStatus('Gagal Memuat');
        }
      }
    };

    initializeServices();

    // TODO [Basic] Bersihkan sumber daya saat komponen ditinggalkan
    return () => {
      isMounted = false;
      if (state.services.camera) {
        state.services.camera.stopCamera();
      }
      cancelAnimationFrame(detectionCleanupRef.current);
    };
  }, []); // Run only on mount

  // TODO [Basic] Fungsi untuk memulai loop deteksi
  const analyzeFrame = async () => {
    if (!isRunningRef.current) return;

    const { detector, camera, generator } = state.services;

    if (detector && detector.isLoaded() && camera && camera.isReady()) {
      actions.setAppState('analyzing');
      const result = await detector.predict(camera.video);

      if (isValidDetection(result)) {
        actions.setDetectionResult(result);
        actions.setAppState('result');

        // Stop scanning temporally while generating facts
        toggleScanning(false, true); // true indicates we are showing a result

        actions.setFunFactData(null); // Set to loading state

        try {
          const fact = await generator.generateFacts(result.className);
          actions.setFunFactData(fact);
        } catch (e) {
          actions.setFunFactData('error');
        }

        return; // Pause analysis while showing result
      }
    }

    if (isRunningRef.current) {
      setTimeout(() => {
        detectionCleanupRef.current = requestAnimationFrame(analyzeFrame);
      }, APP_CONFIG.detectionRetryInterval);
    }
  };

  // TODO [Basic] Fungsi untuk memulai dan menghentikan kamera
  const toggleScanning = async (forceState, isResult = false) => {
    const nextState = forceState !== undefined ? forceState : !state.isRunning;
    isRunningRef.current = nextState;
    actions.setRunning(nextState);

    const { camera } = state.services;
    if (!camera) return;

    if (nextState) {
      try {
        await camera.startCamera();
        actions.resetResults();
        
        // Beri jeda 1 detik agar kamera siap (exposure & white balance stabil) sebelum mendeteksi, mencegah prediksi palsu pada frame hitam
        setTimeout(() => {
          if (isRunningRef.current) {
            detectionCleanupRef.current = requestAnimationFrame(analyzeFrame);
          }
        }, 1000);
      } catch (error) {
        actions.setError(`Gagal memulai kamera: ${  error.message}`);
        actions.setRunning(false);
        isRunningRef.current = false;
      }
    } else {
      camera.stopCamera();
      cancelAnimationFrame(detectionCleanupRef.current);
      if (!isResult) {
        actions.resetResults();
      }
    }
  };

  // TODO [Advance] Fungsi untuk mengubah nada fakta yang dihasilkan
  const handleToneChange = (newTone) => {
    setCurrentTone(newTone);
    if (state.services.generator) {
      state.services.generator.setTone(newTone);
    }
  };

  // TODO [Skilled] Fungsi untuk menyalin fakta ke clipboard
  const handleCopyFact = async () => {
    if (state.funFactData && state.funFactData !== 'error') {
      try {
        await navigator.clipboard.writeText(state.funFactData);
        alert('Fakta disalin ke clipboard!');
      } catch (err) {
        console.error('Gagal menyalin:', err);
      }
    }
  };

  return (
    <div className="app-container">
      <Header modelStatus={state.modelStatus} />

      <main className="main-content">
        <CameraSection
          isRunning={state.isRunning}
          onToggleCamera={() => toggleScanning()}
          onToneChange={handleToneChange}
          services={state.services}
          modelStatus={state.modelStatus}
          error={state.error}
          currentTone={currentTone}
        />

        <InfoPanel
          appState={state.appState}
          detectionResult={state.detectionResult}
          funFactData={state.funFactData}
          error={state.error}
          onCopyFact={handleCopyFact}
        />
      </main>

      <footer className="footer">
        <p>Powered by TensorFlow.js & Transformers.js</p>
      </footer>

      {state.error && (
        <div style={{
          position: 'fixed',
          bottom: '1rem',
          left: '50%',
          transform: 'translateX(-50%)',
          maxWidth: '380px',
          padding: '0.875rem 1rem',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: 'var(--radius-md)',
          color: '#991b1b',
          fontSize: '0.8125rem',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          zIndex: 1000
        }}>
          <strong>Error:</strong> {state.error}
          <button
            onClick={() => actions.setError(null)}
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: 'none',
              fontSize: '1.25rem',
              cursor: 'pointer',
              color: '#991b1b',
              padding: 0,
              lineHeight: 1
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
