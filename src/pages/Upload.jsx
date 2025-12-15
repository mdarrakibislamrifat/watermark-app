import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Image, Video, FileText, Check } from 'lucide-react';

export default function Upload() {
  const navigate = useNavigate();
  const [dragActive, setDragActive] = useState(false);

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle drop event
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // Handle file input change
  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Process the selected file
  const handleFile = (file) => {
    // Determine type
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    // Text can be tricky (e.g. .md, .js), so we check type OR extension
    const isText = file.type.startsWith('text/') || 
                   file.name.match(/\.(txt|md|csv|json|js|css|html)$/i);
    
    if (isImage || isVideo || isText) {
      let fileType = 'image';
      if (isVideo) fileType = 'video';
      if (isText) fileType = 'text';
      
      navigate("/output", { state: { file, fileType } });
    } else {
      alert('Please upload an image, video, or text file');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-6">
      <div className="max-w-3xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            ← Back to Home
          </button>
          <h2 className="text-4xl font-bold text-gray-900 mb-3">Upload Your Content</h2>
          <p className="text-lg text-gray-600">Select a photo, video, or text file to apply your watermark</p>
        </div>

        {/* Upload Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`bg-white rounded-3xl p-12 border-2 border-dashed transition-all duration-200 ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50 scale-105'
              : 'border-gray-300 hover:border-indigo-400'
          }`}
        >
          <input
            type="file"
            id="file-upload"
            accept="image/*,video/*,text/*,.md,.csv,.json"
            onChange={handleChange}
            className="hidden"
          />
          
          <label htmlFor="file-upload" className="cursor-pointer block text-center">
            {/* Icons */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center">
                <Image className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center">
                <Video className="w-8 h-8 text-purple-600" />
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-pink-100 to-indigo-100 rounded-xl flex items-center justify-center">
                <FileText className="w-8 h-8 text-pink-600" />
              </div>
            </div>
            
            {/* Text */}
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              Drop your file here
            </h3>
            <p className="text-gray-600 mb-6">or click to browse your files</p>
            
            {/* Button */}
            <div className="inline-block bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-shadow">
              Choose File
            </div>
          </label>
        </div>

        {/* Supported Formats Info */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Check className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold text-gray-900">Images</h4>
            </div>
            <p className="text-sm text-gray-600">JPG, PNG, GIF, WebP</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Check className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold text-gray-900">Videos</h4>
            </div>
            <p className="text-sm text-gray-600">MP4, WebM, MOV</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Check className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold text-gray-900">Text</h4>
            </div>
            <p className="text-sm text-gray-600">TXT, MD, HTML, CSS</p>
          </div>
        </div>
      </div>
    </div>
  );
}