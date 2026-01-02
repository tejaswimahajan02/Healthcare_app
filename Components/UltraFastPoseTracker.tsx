import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Camera, CameraView } from 'expo-camera';

interface PoseResult {
  reps: number;
  stage: string;
  score: number;
  status: string;
}

const UltraFastPoseTracker: React.FC = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [poseResult, setPoseResult] = useState<PoseResult>({
    reps: 0,
    stage: 'ready',
    score: 0,
    status: 'waiting'
  });
  const [isTracking, setIsTracking] = useState(false);
  
  const cameraRef = useRef<CameraView>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    getCameraPermissions();
    return () => {
      cleanup();
    };
  }, []);

  const getCameraPermissions = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const cleanup = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const startTracking = async () => {
    if (!cameraRef.current) return;

    setIsTracking(true);
    
    // Connect to WebSocket for real-time streaming
    const ws = new WebSocket('ws://10.118.161.169:8001/ws/pose');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      startFrameCapture();
    };

    ws.onmessage = (event) => {
      try {
        const result: PoseResult = JSON.parse(event.data);
        setPoseResult(result);
      } catch (error) {
        console.error('Error parsing pose result:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      // Fallback to HTTP requests
      startHttpTracking();
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };
  };

  const startFrameCapture = () => {
    // Capture frames at high frequency for real-time processing
    intervalRef.current = setInterval(async () => {
      if (cameraRef.current && wsRef.current?.readyState === WebSocket.OPEN) {
        try {
          // Take picture with minimal quality for speed
          const photo = await cameraRef.current.takePictureAsync({
            quality: 0.1, // Very low quality for speed
            base64: true,
            skipProcessing: true, // Skip any processing
          });

          if (photo.base64) {
            // Send frame via WebSocket
            wsRef.current.send(JSON.stringify({
              frame: photo.base64
            }));
          }
        } catch (error) {
          console.error('Error capturing frame:', error);
        }
      }
    }, 100); // 10 FPS for real-time feel
  };

  const startHttpTracking = () => {
    // Fallback HTTP method
    intervalRef.current = setInterval(async () => {
      if (cameraRef.current) {
        try {
          const photo = await cameraRef.current.takePictureAsync({
            quality: 0.1,
            base64: true,
            skipProcessing: true,
          });

          if (photo.base64) {
            const response = await fetch('http://10.118.161.169:8001/api/ultra-fast-pose', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                frame: photo.base64
              }),
            });

            const result: PoseResult = await response.json();
            setPoseResult(result);
          }
        } catch (error) {
          console.error('Error in HTTP tracking:', error);
        }
      }
    }, 150); // Slightly slower for HTTP
  };

  const stopTracking = () => {
    setIsTracking(false);
    cleanup();
  };

  const resetCounter = async () => {
    try {
      await fetch('http://10.118.161.169:8001/api/reset-counter', {
        method: 'POST',
      });
      setPoseResult(prev => ({ ...prev, reps: 0 }));
    } catch (error) {
      console.error('Error resetting counter:', error);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text>No access to camera</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="front"
      >
        {/* Minimal UI - Only 3 essential elements */}
        <View style={styles.overlay}>
          {/* 1. Rep Counter */}
          <View style={styles.repCounter}>
            <Text style={styles.repText}>{poseResult.reps}</Text>
            <Text style={styles.repLabel}>REPS</Text>
          </View>

          {/* 2. Current Stage */}
          <View style={styles.stageIndicator}>
            <Text style={[
              styles.stageText,
              { color: poseResult.stage === 'down' ? '#00FF00' : '#FFFFFF' }
            ]}>
              {poseResult.stage.toUpperCase()}
            </Text>
          </View>

          {/* 3. Control Buttons */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.button, isTracking ? styles.stopButton : styles.startButton]}
              onPress={isTracking ? stopTracking : startTracking}
            >
              <Text style={styles.buttonText}>
                {isTracking ? 'STOP' : 'START'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resetButton}
              onPress={resetCounter}
            >
              <Text style={styles.buttonText}>RESET</Text>
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  repCounter: {
    position: 'absolute',
    top: 50,
    left: 30,
    alignItems: 'center',
  },
  repText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00FF00',
    textShadowColor: 'black',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  repLabel: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
    textShadowColor: 'black',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  stageIndicator: {
    position: 'absolute',
    top: 50,
    right: 30,
  },
  stageText: {
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: 'black',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  controls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 100,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#00FF00',
  },
  stopButton: {
    backgroundColor: '#FF0000',
  },
  resetButton: {
    backgroundColor: '#FFA500',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default UltraFastPoseTracker;