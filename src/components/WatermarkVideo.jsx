import { useEffect, useState, useRef } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { Download, Loader2, Play } from 'lucide-react';

export default function WatermarkVideo({ file }) {
  const [loaded, setLoaded] = useState(false);
  const [videoSrc, setVideoSrc] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const ffmpegRef = useRef(new FFmpeg());
  const messageRef = useRef(null);

  // ১. ইনিশিয়াল ভিডিও লোড
  useEffect(() => {
    if (file) {
      setVideoSrc(URL.createObjectURL(file));
      loadFFmpeg();
    }
  }, [file]);

  // ২. FFmpeg লোড করা
  const loadFFmpeg = async () => {
    const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
    const ffmpeg = ffmpegRef.current;
    
    // ইভেন্ট লিসেনার: প্রগ্রেস বার আপডেট করার জন্য
    ffmpeg.on("progress", ({ progress }) => {
      setProgress(Math.round(progress * 100));
    });

    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
      });
      setLoaded(true);
      console.log("FFmpeg Loaded");
    } catch (error) {
      console.error("FFmpeg Load Error:", error);
    }
  };

  // ৩. ওয়াটারমার্ক ইমেজ তৈরি করা (Canvas থেকে PNG)
  const createWatermarkBlob = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    
    // টেক্সট স্টাইল
    ctx.font = 'bold 40px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.textAlign = 'right';
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 4;
    
    // টেক্সট ড্র করা
    ctx.fillText("© YourBrand", 380, 60);
    
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  };

  // ৪. ভিডিও প্রসেসিং ফাংশন
  const processVideo = async () => {
    if (!loaded) return;
    setProcessing(true);
    const ffmpeg = ffmpegRef.current;
    
    try {
      // ইনপুট ভিডিও মেমোরিতে রাইট করা
      await ffmpeg.writeFile("input.mp4", await fetchFile(file));
      
      // ওয়াটারমার্ক ইমেজ তৈরি করে মেমোরিতে রাইট করা
      const watermarkBlob = await createWatermarkBlob();
      await ffmpeg.writeFile("watermark.png", await fetchFile(watermarkBlob));

      // FFmpeg কমান্ড চালানো (Overlay)
      // overlay=W-w-20:H-h-20 মানে নিচে ডান কোণায় ২০ পিক্সেল গ্যাপ দিয়ে বসবে
      await ffmpeg.exec([
        "-i", "input.mp4",
        "-i", "watermark.png",
        "-filter_complex", "overlay=W-w-20:H-h-20",
        "-preset", "ultrafast", // দ্রুত প্রসেসিংয়ের জন্য
        "output.mp4"
      ]);

      // আউটপুট রিড করা
      const data = await ffmpeg.readFile("output.mp4");
      
      // নতুন ভিডিও URL সেট করা
      const newVideoUrl = URL.createObjectURL(
        new Blob([data.buffer], { type: "video/mp4" })
      );
      setVideoSrc(newVideoUrl);
      
      alert("Watermark added successfully!");
    } catch (error) {
      console.error(error);
      alert("Error processing video.");
    } finally {
      setProcessing(false);
    }
  };

  const downloadVideo = () => {
    const a = document.createElement("a");
    a.href = videoSrc;
    a.download = "watermarked_video.mp4";
    a.click();
  };

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto">
      {/* ভিডিও প্লেয়ার */}
      <div className="relative rounded-xl overflow-hidden shadow-xl bg-black w-full aspect-video mb-6">
        <video 
          src={videoSrc} 
          controls 
          className="w-full h-full object-contain" 
        />
        
        {/* লোডিং ওভারলে */}
        {processing && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
            <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
            <p className="text-white font-medium mb-2">Processing Video...</p>
            <div className="w-64 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-gray-400 text-sm mt-2">{progress}% completed</p>
          </div>
        )}
      </div>

      {/* অ্যাকশন বাটন */}
      <div className="flex gap-4">
        {!processing && progress < 100 ? (
          <button
            onClick={processVideo}
            disabled={!loaded}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loaded ? <Play className="w-5 h-5" /> : <Loader2 className="w-5 h-5 animate-spin" />}
            {loaded ? "Apply Watermark Permanently" : "Loading FFmpeg..."}
          </button>
        ) : (
          <button
            onClick={downloadVideo}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            <Download className="w-5 h-5" />
            Download Watermarked Video
          </button>
        )}
      </div>
      
      <p className="mt-4 text-sm text-gray-500">
        Note: Video processing happens locally in your browser and may take time depending on file size.
      </p>
    </div>
  );
}