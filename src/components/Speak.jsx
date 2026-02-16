import { Button } from "@/components/ui/button";
import { Loader2, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const Speak = ({ textToSpeak, disabled }) => {
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false); // New state to track speak/stop
  const audioRef = useRef(null);
  const abortControllerRef = useRef(null); // To abort fetch request

  useEffect(() => {
    // Clean up URL when component unmounts
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    setIsSpeaking(false);
  }, [textToSpeak]);
  // console.log(" textToSpeak", textToSpeak);
  const handleSpeakOrStop = async () => {
    debugger;

    setIsSpeaking(true);
    setIsLoading(true);
    abortControllerRef.current = new AbortController();

    try {
      const res = await fetch(
        "https://apps.istreams-erp.com:7790/api/TextToSpeech/speak",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: textToSpeak }),
          signal: abortControllerRef.current.signal,
        },
      );

      if (!res.ok) throw new Error(`TTS API failed (${res.status})`);

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);

      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.load();

        audioRef.current.onloadedmetadata = () => {
          setDuration(audioRef.current.duration);
          setIsLoading(false);
        };

        audioRef.current.ontimeupdate = () => {
          setCurrentTime(audioRef.current.currentTime);
        };

        audioRef.current.onended = () => {
          setIsPlaying(false);
          setCurrentTime(0);
          setIsSpeaking(false); // Reset to "Speak" when audio ends
        };
      }
    } catch (err) {
      if (err.name === "AbortError") {
        console.log("Fetch aborted");
      } else {
        console.error("TTS Error:", err);
        alert("❌ Error generating audio");
      }
      setIsLoading(false);
      setIsSpeaking(false);
    }
  };

  function cleanText(text) {
    return text
      .replace(/[#*!$%^&\[\]]/g, "") // Remove #, *, !, $, %, ^, &, [, ]
      .trim(); // Trim leading/trailing whitespace
  }

  const stripTextToSpeak = cleanText(textToSpeak); // Use stripTextToSpeak instead of textToSpeak

  const togglePlayPause = async () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        if (!isSpeaking) {
          await handleSpeakOrStop();
        }
        audioRef.current.play().catch((err) => {
          console.error("Play error:", err);
          alert("Error playing audio");
        });
        setIsPlaying(true);
      }
    }
  };

  const handleSeek = (e) => {
    if (audioRef.current) {
      const seekTime = parseFloat(e.target.value);
      audioRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="flex flex-col md:flex-row md:w-fit w-full items-center space-x-3 gap-2">
      <audio ref={audioRef} />
      {isLoading ? (
        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 rounded-lg px-3 py-2">
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
          <span className="text-sm text-slate-600 dark:text-slate-300">
            Generating...
          </span>
        </div>
      ) : (
        <div className="flex items-center sm:space-x-3 space-x-1">
          <Button
            size="icon"
            onClick={togglePlayPause}
            // disabled={!audioUrl}
            className="rounded-full h-8 w-8 bg-blue-500 hover:bg-blue-600 text-white shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 ml-0.5" />
            )}
          </Button>
          <div className="flex items-center space-x-2 w-32">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!audioUrl}
            />
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Speak;
