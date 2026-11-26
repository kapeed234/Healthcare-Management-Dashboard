import React, { useState, useEffect } from 'react';
import {
  FileImage,
  RefreshCw,
  Download,
  ExternalLink,
  Sparkles,
  Maximize2
} from 'lucide-react';

export default function StaticReports({ onShowToast }) {
  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchCharts();
  }, []);

  const fetchCharts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/analytics/static-charts');
      const data = await res.json();
      setCharts(data);
    } catch (err) {
      console.error('Failed to load static charts', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      const res = await fetch('/api/analytics/generate-seaborn-charts', { method: 'POST' });
      if (res.ok) {
        fetchCharts();
        onShowToast && onShowToast('Matplotlib & Seaborn plots re-generated successfully!', 'success');
      }
    } catch (err) {
      console.error('Failed to regenerate plots', err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-teal-50 text-teal-600">
              <FileImage className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-800">Python Data Analytics & Visual Reports Gallery</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Publication-grade exploratory data analysis figures produced natively with Pandas, Matplotlib, and Seaborn
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
          <span>{generating ? 'Rendering Figures...' : 'Regenerate Python Figures'}</span>
        </button>
      </div>

      {/* Grid of Static Charts */}
      {loading ? (
        <div className="py-16 text-center text-slate-400">
          <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <span>Loading visual analytics gallery...</span>
        </div>
      ) : charts.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <FileImage className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700">No static plots generated yet</h3>
          <p className="text-xs text-slate-400 mt-1 mb-4">Click below to generate high-res Seaborn visual plots from the dataset</p>
          <button
            onClick={handleGenerate}
            className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold"
          >
            Generate Plots Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {charts.map((chart) => (
            <div
              key={chart.filename}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-800">{chart.title}</h3>
                  <span className="text-[10px] text-slate-400 font-mono">{chart.filename}</span>
                </div>
                <button
                  onClick={() => setSelectedImage(chart)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                  title="Expand Full Screen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3 bg-slate-50/50 flex items-center justify-center min-h-[260px] cursor-pointer" onClick={() => setSelectedImage(chart)}>
                <img
                  src={chart.url}
                  alt={chart.title}
                  className="rounded-xl max-h-72 object-contain shadow-xs border border-slate-200/50 hover:scale-[1.01] transition-transform"
                />
              </div>

              <div className="p-3 bg-white border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="text-[11px]">Saved in <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px]">Screenshots/</code></span>
                <a
                  href={chart.url}
                  download={chart.filename}
                  className="text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 text-[11px]"
                >
                  <Download className="w-3 h-3" />
                  <span>Download PNG</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl border border-slate-700">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-800 text-sm">{selectedImage.title}</h3>
              <button
                onClick={() => setSelectedImage(null)}
                className="px-3 py-1 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs hover:bg-slate-200"
              >
                Close
              </button>
            </div>
            <div className="flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={selectedImage.url}
                alt={selectedImage.title}
                className="max-h-[70vh] w-auto object-contain rounded-xl shadow-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
