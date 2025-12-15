import { useEffect, useState } from "react";
import { Download, FileText } from 'lucide-react';

export default function WatermarkText({ file }) {
  const [content, setContent] = useState("");
  const WATERMARK = "\n\n------------------------\n© YourBrand - Confidential\n------------------------";

  useEffect(() => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setContent(e.target.result);
      reader.readAsText(file);
    }
  }, [file]);

  const downloadText = () => {
    // Combine original content with watermark
    const finalContent = content + WATERMARK;
    const blob = new Blob([finalContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.download = `watermarked_${file.name}`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full">
      <div className="max-h-[60vh] overflow-auto bg-white border border-gray-200 p-6 rounded-lg font-mono text-sm shadow-inner whitespace-pre-wrap">
        {content}
        <span className="text-black select-none block mt-4 font-bold">
          {WATERMARK}
        </span>
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={downloadText}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200"
        >
          <Download className="w-5 h-5" />
          Download Text File
        </button>
      </div>
    </div>
  );
}