import React, { useState } from 'react';
import { Play, Loader, CheckCircle, AlertCircle } from 'lucide-react';

const VideoGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [script, setScript] = useState('');
  const [audioPath, setAudioPath] = useState('');
  const [videoPath, setVideoPath] = useState('');
  const [videoId, setVideoId] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const generateScript = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }
    
    setError('');
    setIsGeneratingScript(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/generate-script', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate script');
      }
      
      setScript(data.script);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const generateSpeech = async () => {
    if (!script.trim()) {
      setError('Script is required');
      return;
    }
    
    setError('');
    setIsGeneratingSpeech(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/text-to-speech1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: script }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate speech');
      }
      
      setAudioPath(data.audio_path);
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGeneratingSpeech(false);
    }
  };

  const generateVideo = async () => {
    if (!script.trim() || !audioPath) {
      setError('Script and audio are required');
      return;
    }
    
    setError('');
    setIsGeneratingVideo(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ script, audio_path: audioPath }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate video');
      }
      
      setVideoPath(data.video_path);
      setVideoId(data.video_id);
      setStep(4);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-8">
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-8">AI Video Generator</h1>
          
          {/* Progress Indicator */}
          <div className="flex justify-between mb-12">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex flex-col items-center">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    step > s 
                      ? 'bg-green-500 text-white' 
                      : step === s 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step > s ? <CheckCircle size={18} /> : s}
                </div>
                <span className="text-sm mt-2 text-gray-600">
                  {s === 1 && 'Script'}
                  {s === 2 && 'Voice'}
                  {s === 3 && 'Video'}
                  {s === 4 && 'Complete'}
                </span>
              </div>
            ))}
          </div>
          
          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 flex items-start">
              <AlertCircle size={20} className="text-red-500 mr-2 mt-1" />
              <p className="text-red-700">{error}</p>
            </div>
          )}
          
          {/* Step 1: Generate Script */}
          <div className={`transition-opacity duration-300 ${step !== 1 ? 'opacity-50' : ''}`}>
            <h2 className="text-xl font-semibold mb-4">Step 1: Generate Script</h2>
            <div className="mb-4">
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-1">
                Enter your prompt
              </label>
              <textarea
                id="prompt"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter a description for your video content..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={step !== 1}
              />
            </div>
            <button
              onClick={generateScript}
              disabled={isGeneratingScript || !prompt.trim() || step !== 1}
              className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300 flex items-center justify-center"
            >
              {isGeneratingScript ? (
                <>
                  <Loader size={18} className="animate-spin mr-2" />
                  Generating Script...
                </>
              ) : (
                'Generate Script'
              )}
            </button>
          </div>
          
          {/* Step 2: Script to Speech */}
          {step >= 2 && (
            <div className={`mt-8 transition-opacity duration-300 ${step !== 2 ? 'opacity-50' : ''}`}>
              <h2 className="text-xl font-semibold mb-4">Step 2: Generate Voice</h2>
              <div className="mb-4">
                <label htmlFor="script" className="block text-sm font-medium text-gray-700 mb-1">
                  Generated Script (edit if needed)
                </label>
                <textarea
                  id="script"
                  rows={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  disabled={step !== 2}
                />
              </div>
              <button
                onClick={generateSpeech}
                disabled={isGeneratingSpeech || !script.trim() || step !== 2}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300 flex items-center justify-center"
              >
                {isGeneratingSpeech ? (
                  <>
                    <Loader size={18} className="animate-spin mr-2" />
                    Generating Voice...
                  </>
                ) : (
                  'Generate Voice'
                )}
              </button>
            </div>
          )}
          
          {/* Step 3: Generate Video */}
          {step >= 3 && (
            <div className={`mt-8 transition-opacity duration-300 ${step !== 3 ? 'opacity-50' : ''}`}>
              <h2 className="text-xl font-semibold mb-4">Step 3: Generate Video</h2>
              
              {audioPath && (
                <div className="mb-4 p-3 bg-gray-50 rounded-md">
                  <p className="text-sm font-medium text-gray-700 mb-2">Audio Preview</p>
                  <audio controls className="w-full">
                    <source src={`http://localhost:5000/api/get-audio/${audioPath.split('/').pop().split('.')[0]}`} type="audio/mpeg" />
                    Your browser does not support the audio element.
                  </audio>
                </div>
              )}
              
              <button
                onClick={generateVideo}
                disabled={isGeneratingVideo || !audioPath || step !== 3}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300 flex items-center justify-center"
              >
                {isGeneratingVideo ? (
                  <>
                    <Loader size={18} className="animate-spin mr-2" />
                    Generating Video (this may take a few minutes)...
                  </>
                ) : (
                  'Generate Video'
                )}
              </button>
            </div>
          )}
          
          {/* Step 4: Final Video */}
          {step >= 4 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4">Step 4: Your Generated Video</h2>
              
              {videoId && (
                <div className="rounded-lg overflow-hidden">
                  <video controls className="w-full">
                    <source src={`http://localhost:5000/api/get-video/${videoId}`} type="video/mp4" />
                    Your browser does not support the video element.
                  </video>
                </div>
              )}
              
              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => {
                    setPrompt('');
                    setScript('');
                    setAudioPath('');
                    setVideoPath('');
                    setVideoId('');
                    setStep(1);
                    setError('');
                  }}
                  className="bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                >
                  Create Another Video
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoGenerator;