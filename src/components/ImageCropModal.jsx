import React, { useState, useCallback, useEffect } from 'react';
import Cropper from 'react-easy-crop';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        reject(new Error('Could not load image'));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => reject(new Error('Could not load image'));
    img.src = src;
  });
}

async function getCroppedImage(imageSrc, pixelCrop) {
  const image = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  const targetSize = 360;
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');

  const sx = pixelCrop ? pixelCrop.x : 0;
  const sy = pixelCrop ? pixelCrop.y : 0;
  const sw = pixelCrop ? pixelCrop.width : image.naturalWidth;
  const sh = pixelCrop ? pixelCrop.height : image.naturalHeight;

  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, targetSize, targetSize);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  const blobUrl = URL.createObjectURL(blob);
  return { blob, blobUrl, dataUrl };
}

export default function ImageCropModal({ file, onCancel, onConfirm }) {
  const [imageUrl, setImageUrl] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setError('');
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const onCropComplete = useCallback((_croppedArea, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleConfirm = async () => {
    if (!imageUrl) {
      setError('Could not load image');
      return;
    }
    setProcessing(true);
    setError('');
    try {
      const result = await getCroppedImage(imageUrl, croppedAreaPixels);
      onConfirm(result);
    } catch {
      setError('Could not load image');
    } finally {
      setProcessing(false);
    }
  };

  if (!file) return null;

  return (
    <div className="modal-backdrop">
      <div className="crop-modal" role="dialog" aria-modal="true" aria-label="Crop profile picture">
        <div className="cluster-between">
          <h3 className="h3">Crop Profile Picture</h3>
          <button type="button" className="btn sm" onClick={onCancel} aria-label="Close crop dialog">
            ×
          </button>
        </div>

        <div className="crop-area-wrap">
          {imageUrl && (
            <Cropper
              image={imageUrl}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              mediaProps={{
                onError: () => setError('Could not load image')
              }}
            />
          )}
        </div>

        <div className="field">
          <label>Zoom</label>
          <input
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
        </div>

        {error && <div style={{ color: 'crimson', fontWeight: 600 }}>{error}</div>}

        <div className="cluster" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={handleConfirm}
            disabled={processing}
          >
            {processing ? 'Cropping...' : 'Use this crop'}
          </button>
        </div>
      </div>
    </div>
  );
}
