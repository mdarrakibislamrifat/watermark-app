import { useEffect, useRef, useState } from "react";
import { Download } from 'lucide-react';

const WATERMARK_TEXT = "© YourBrand";

export default function WatermarkCanvas({ file }) {
  const canvasRef = useRef(null);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    // Create image object from file
    const img = new Image();
    img.src = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext("2d");

      // Set canvas dimensions to match image
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw original image on canvas
      ctx.drawImage(img, 0, 0);

      // Configure watermark styling
      ctx.font = "48px Arial";
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)"; // Semi-transparent white
      ctx.textAlign = "right";

      // Draw watermark text at bottom-right corner
      ctx.fillText(
        WATERMARK_TEXT,
        canvas.width - 20,  // 20px from right edge
        canvas.height - 20  // 20px from bottom edge
      );

      // Mark canvas as ready
      setCanvasReady(true);

      // Clean up the object URL
      return () => URL.revokeObjectURL(img.src);
    };
  }, [file]);

  // Function to download the watermarked image
  function downloadImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create download link
    const link = document.createElement("a");
    link.download = "watermarked.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div>
      {/* Canvas Element */}
      <canvas
        ref={canvasRef}
        className="max-w-full h-auto mx-auto rounded-lg shadow-md block"
      />
      
      {/* Download Button */}
      <div className="mt-6 text-center">
        <button
          onClick={downloadImage}
          disabled={!canvasReady}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-5 h-5" />
          Download Image
        </button>
      </div>
    </div>
  );
}