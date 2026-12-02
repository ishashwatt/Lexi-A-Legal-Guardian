"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { generateDeepAnalysisSummary } from "../../lib/aiSummaryGenerator";

export default function VoiceSummary({ analysis }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [speechScript, setSpeechScript] = useState(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const [metadata, setMetadata] = useState(null);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);
  const progressIntervalRef = useRef(null);
  const isReady = Boolean((audioUrl || speechScript) && !isGenerating);

  // Format time as MM:SS
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Seek audio to specific position
  const handleSeek = (e) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Generate AI-powered deep summary (minimum 3 minutes = 450-500 words)
  const generateDetailedSummary = () => {
    return generateDeepAnalysisSummary(analysis);
  };

  // Generate AI voice using Google Cloud Text-to-Speech
  const generateVoice = async () => {
    try {
      setIsGenerating(true);
      setGenerationProgress(0);
      setError(null);
      
      const script = generateDetailedSummary();
      console.log('📝 Generated script:', script.substring(0, 100) + '...');
      
      // Estimate generation time (10-15 seconds minimum for quality processing)
      const wordCount = script.split(/\s+/).length;
      const estimatedSeconds = Math.max(12, Math.ceil(wordCount / 80)); // Slower, more realistic
      setEstimatedTime(estimatedSeconds);
      
      console.log(`⏱️ Estimated generation time: ${estimatedSeconds} seconds`);
      console.log(`📊 Word count: ${wordCount} words`);

      // Simulate progress while waiting for API
      let currentProgress = 0;
      progressIntervalRef.current = setInterval(() => {
        currentProgress += 10;
        if (currentProgress <= 90) {
          setGenerationProgress(currentProgress);
          console.log(`📈 Progress: ${currentProgress}%`);
        }
      }, (estimatedSeconds * 1000) / 9); // Reach 90% by estimated time

      console.log('🌐 Calling voice generation API...');
      const startTime = Date.now();

      const response = await fetch('/api/generate-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: script,
          riskLevel: analysis.riskLevel || 'Medium'
        })
      });

      const data = await response.json();
      const endTime = Date.now();
      const actualTime = ((endTime - startTime) / 1000).toFixed(2);
      
      console.log(`✅ API responded in ${actualTime} seconds`);
      
      // Clear progress interval
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      
      setGenerationProgress(100);

      if (data.error) {
        console.error('❌ API Error:', data.error);
        setError(data.error);
        setIsGenerating(false);
        return;
      }

      if (data.audioUrl) {
  console.log('✅ Audio URL received');
  setAudioUrl(data.audioUrl);
  setMetadata(data.metadata);
  console.log('📊 Metadata:', data.metadata);
  
  // ✅ Store in sessionStorage to prevent regeneration
  sessionStorage.setItem('voiceSummaryUrl', data.audioUrl);
  sessionStorage.setItem('voiceSummaryMetadata', JSON.stringify(data.metadata));
  console.log('💾 Audio stored in sessionStorage');
  
  // Wait a moment to show 100% then hide loading
  setTimeout(() => {
    setIsGenerating(false);
    console.log('🎉 Voice generation complete!');
  }, 800);
} else if (data.fallbackToBrowserTTS && data.script) {
  console.log('✅ Using browser Web Speech API fallback');
  setSpeechScript(data.script);
  setMetadata(data.metadata);
  setDuration(data.metadata?.estimatedDuration || 0);
  sessionStorage.setItem('voiceSummaryScript', data.script);
  sessionStorage.setItem('voiceSummaryMetadata', JSON.stringify(data.metadata));
  setTimeout(() => {
    setIsGenerating(false);
  }, 500);
} else {
        console.error('❌ No audio URL in response');
        setError('No audio generated');
        setIsGenerating(false);
      }
    } catch (error) {
      console.error('❌ Voice generation failed:', error);
      setError(error.message);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      setIsGenerating(false);
    }
  };

  useEffect(() => {
  // ✅ Check if audio or script already exists in sessionStorage
  const storedAudioUrl = sessionStorage.getItem('voiceSummaryUrl');
  const storedScript = sessionStorage.getItem('voiceSummaryScript');
  const storedMetadata = sessionStorage.getItem('voiceSummaryMetadata');
  
  if (storedAudioUrl && storedMetadata) {
    console.log('✅ Audio already exists, loading from sessionStorage');
    setAudioUrl(storedAudioUrl);
    setMetadata(JSON.parse(storedMetadata));
    setIsGenerating(false);
  } else if (storedScript && storedMetadata) {
    console.log('✅ Speech script already exists, loading from sessionStorage');
    const parsedMeta = JSON.parse(storedMetadata);
    setSpeechScript(storedScript);
    setMetadata(parsedMeta);
    setDuration(parsedMeta?.estimatedDuration || 0);
    setIsGenerating(false);
  } else if (analysis && !audioUrl && !speechScript) {
    // ✅ Only generate if analysis exists AND no audio is loaded yet
    console.log('🚀 Starting voice generation...');
    generateVoice();
  }

  // Cleanup on unmount
  return () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };
}, [analysis]); // Keep only analysis as dependency

  const togglePlay = () => {
    if (isGenerating) {
      console.log('⚠️ Cannot play: Audio not ready');
      return;
    }

    if (audioUrl && audioRef.current) {
      if (isPlaying) {
        console.log('⏸️ Pausing audio at', currentTime, 'seconds');
        audioRef.current.pause();
      } else {
        console.log('▶️ Playing audio from', currentTime, 'seconds');
        audioRef.current.play().catch(err => {
          console.error('❌ Play failed:', err);
        });
      }
      setIsPlaying(!isPlaying);
      return;
    }

    if (speechScript && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
      } else {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(speechScript);
        utterance.rate = analysis?.riskLevel === 'High' ? 0.92 : (analysis?.riskLevel === 'Low' ? 1.05 : 1.0);
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mb-10 bg-[#F2E2C9] border border-[#045A38]/15 rounded-3xl p-6 sm:p-8"
    >
      {/* Title */}
      <div className="pb-4 text-center">
        <h3
          className="text-2xl sm:text-3xl text-[#045A38]"
          style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
        >
          The Audio Gist
        </h3>
      </div>

      {/* Waveform */}
      <div className="pb-2">
        <div
          onClick={isReady ? togglePlay : undefined}
          className={`w-full h-28 flex items-end justify-center overflow-visible relative ${
            isReady ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 800 120"
            preserveAspectRatio="none"
            className="w-full h-full relative z-10"
          >
            {Array.from({ length: 80 }).map((_, i) => {
              const centerPoint = 40;
              const distanceFromCenter = Math.abs(i - centerPoint);
              const maxHeight = 100;
              const minHeight = 10;
              const height = maxHeight - (distanceFromCenter * 2);
              const finalHeight = Math.max(minHeight, height);

              return (
                <motion.rect
                  key={i}
                  x={i * 10}
                  y={60 - finalHeight / 2}
                  width="6"
                  height={finalHeight}
                  fill="#045A38"
                  opacity={isGenerating ? 0.25 : 0.85}
                  animate={isPlaying ? {
                    height: [finalHeight, finalHeight * 1.25, finalHeight],
                    y: [60 - finalHeight / 2, 60 - (finalHeight * 1.25) / 2, 60 - finalHeight / 2],
                  } : {}}
                  transition={{
                    duration: 0.6,
                    repeat: isPlaying ? Infinity : 0,
                    delay: i * 0.02,
                    ease: "easeInOut"
                  }}
                />
              );
            })}
          </svg>

          {/* Play/Pause Button */}
          {isReady && !isGenerating && (
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[30%] pointer-events-none z-20">
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                className="w-14 h-14 rounded-full bg-[#045A38] text-[#F9EBD7] flex items-center justify-center shadow-lg pointer-events-auto transition-colors hover:bg-[#E34222]"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                style={{
                  border: isPlaying
                    ? '3px solid #E34222'
                    : '2px solid #F9EBD7',
                }}
              >
                {isPlaying ? (
                  <svg className="w-6 h-6 text-[#F9EBD7]" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" rx="1"/>
                    <rect x="14" y="4" width="4" height="16" rx="1"/>
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-[#F9EBD7] ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                )}
              </motion.button>
            </div>
          )}

          {/* Generating Indicator */}
          {isGenerating && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#F2E2C9]/85 backdrop-blur-sm z-20 rounded-2xl">
              <div className="text-[#045A38] text-center px-6">
                <p className="text-base font-semibold mb-1">Generating Voice Summary... {generationProgress}%</p>
                <p className="text-xs text-[#045A38]/70">
                  Estimated time: ~{estimatedTime} seconds
                </p>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && !isGenerating && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#F2E2C9]/90 backdrop-blur-sm z-20 rounded-2xl">
              <div className="text-center px-6">
                <p className="text-[#E34222] font-semibold mb-1">Voice Summary Unavailable</p>
                <p className="text-xs text-[#045A38]/75">{error}</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    generateVoice();
                  }}
                  className="mt-3 px-4 py-1.5 bg-[#045A38] hover:bg-[#E34222] text-[#F9EBD7] rounded-full text-xs font-semibold transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Audio Controls - When Playing */}
        {isPlaying && metadata && (
          <div className="mt-10 px-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-[#045A38] min-w-[85px]">
                <span className="w-2 h-2 bg-[#E34222] rounded-full animate-pulse" />
                <span className="font-semibold">Playing</span>
              </div>

              <div className="flex-1 flex items-center gap-3">
                <span className="text-xs text-[#045A38]/70 font-mono min-w-[40px]">
                  {formatTime(currentTime)}
                </span>
                <div
                  className="flex-1 h-2 bg-[#045A38]/15 rounded-full cursor-pointer relative overflow-hidden"
                  onClick={handleSeek}
                >
                  <div
                    className="h-full bg-[#045A38] rounded-full"
                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-xs text-[#045A38]/70 font-mono min-w-[40px]">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="text-xs text-[#045A38]/70 min-w-[70px] text-right font-medium">
                {metadata.wordCount} words
              </div>
            </div>
          </div>
        )}

        {/* Info When Not Playing */}
        {(audioUrl || speechScript) && !isGenerating && !isPlaying && metadata && (
          <div className="text-center mt-8">
            <div className="flex items-center justify-center gap-3 text-xs text-[#045A38]/70 font-medium">
              <span>{metadata.wordCount} words</span>
              <span>•</span>
              <span>~{formatTime(metadata.estimatedDuration)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Hidden Audio Element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onLoadedMetadata={(e) => {
            setDuration(e.target.duration);
            console.log('📊 Audio duration:', e.target.duration);
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.target.currentTime);
          }}
          onEnded={() => {
            console.log('🏁 Audio ended');
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          onPlay={() => {
            console.log('▶️ Audio playing');
            setIsPlaying(true);
          }}
          onPause={() => {
            console.log('⏸️ Audio paused');
            setIsPlaying(false);
          }}
          onError={(e) => {
            console.error('❌ Audio error:', e);
            setError('Audio playback failed');
          }}
        />
      )}
    </motion.div>
  );
}