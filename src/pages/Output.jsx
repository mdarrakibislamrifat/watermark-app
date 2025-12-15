import { useLocation, useNavigate } from "react-router-dom";
import { Check } from 'lucide-react';
import WatermarkCanvas from "../components/WatermarkCanvas";
import WatermarkVideo from "../components/WatermarkVideo";
import WatermarkText from "../components/WatermarkText";

export default function Output() {
  const location = useLocation();
  const navigate = useNavigate();
  const { file, fileType } = location.state || {};

  if (!file) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-6">No file uploaded</p>
          <button
            onClick={() => navigate('/upload')}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-shadow"
          >
            Upload a File
          </button>
        </div>
      </div>
    );
  }

  // Component Switcher
  const renderWatermarkComponent = () => {
    switch (fileType) {
      case 'image':
        return <WatermarkCanvas file={file} />;
      case 'video':
        return <WatermarkVideo file={file} />;
      case 'text':
        return <WatermarkText file={file} />;
      default:
        return <p>Unsupported format</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate('/upload')}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            ← Upload Another
          </button>
          <h2 className="text-4xl font-bold text-gray-900 mb-3">Your Content</h2>
          <p className="text-lg text-gray-600">Preview and download your {fileType}</p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
          <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Check className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Watermark Applied</h3>
                <p className="text-sm text-gray-600">Your content is now protected</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4">
            {renderWatermarkComponent()}
          </div>
        </div>
      </div>
    </div>
  );
}