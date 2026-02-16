// import { Button } from "@/components/ui/button";
// import { Loader2, Pause, Play, Volume, Volume2, VolumeOff } from "lucide-react";
// import { useEffect, useRef, useState } from "react";

// const SpeakOnly = ({ textToSpeak, disabled }) => {
//   const [audioUrl, setAudioUrl] = useState(null);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [volume, setVolume] = useState(0.8);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSpeaking, setIsSpeaking] = useState(false);
//   const audioRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   useEffect(() => {
//     return () => {
//       if (audioUrl) {
//         URL.revokeObjectURL(audioUrl);
//       }
//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }
//     };
//   }, [audioUrl]);

//   useEffect(() => {
//     setIsSpeaking(false);
//   }, [textToSpeak]);

//   console.log(" textToSpeakonly", textToSpeak);
//   const handleSpeakOrStop = async () => {
//     setIsSpeaking(true);
//     setIsLoading(true);
//     abortControllerRef.current = new AbortController();

//     try {
//       const res = await fetch(
//         "https://apps.istreams-erp.com:7790/api/TextToSpeech/speak",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ text: textToSpeak }),
//           signal: abortControllerRef.current.signal,
//         }
//       );

//       if (!res.ok) throw new Error(`TTS API failed (${res.status})`);

//       const blob = await res.blob();
//       const url = URL.createObjectURL(blob);
//       setAudioUrl(url);

//       if (audioRef.current) {
//         audioRef.current.src = url;
//         audioRef.current.load();

//         audioRef.current.onloadedmetadata = () => {
//           setIsLoading(false);
//         };

//         audioRef.current.onended = () => {
//           setIsPlaying(false);
//           setIsSpeaking(false);
//         };
//       }
//     } catch (err) {
//       if (err.name === "AbortError") {
//         console.log("Fetch aborted");
//       } else {
//         console.error("TTS Error:", err);
//         alert("❌ Error generating audio");
//       }
//       setIsLoading(false);
//       setIsSpeaking(false);
//     }
//   };

//   const togglePlayPause = async () => {
//     if (audioRef.current) {
//       if (isPlaying) {
//         audioRef.current.pause();
//         setIsPlaying(false);
//       } else {
//         if (!isSpeaking) {
//           await handleSpeakOrStop();
//         }
//         audioRef.current.play().catch((err) => {
//           console.error("Play error:", err);
//           alert("Error playing audio");
//         });
//         setIsPlaying(true);
//       }
//     }
//   };

//   const handleVolumeChange = (e) => {
//     const newVolume = parseFloat(e.target.value);
//     setVolume(newVolume);
//     if (audioRef.current) {
//       audioRef.current.volume = newVolume;
//     }
//   };

//   return (
//     <div className="flex flex-col md:flex-row md:w-fit w-full items-center space-x-3 gap-2">
//       <audio ref={audioRef} />
//       {isLoading ? (
//         <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 rounded-lg h-4 w-4">
//           <Loader2 className="h-3 w-3 animate-spin text-blue-500" />

//         </div>
//       ) : (
//         <div className="flex items-center sm:space-x-3 space-x-1">
//           <Button
//             size="icon"
//             onClick={togglePlayPause}

//           className="rounded-full h-4 w-4 text-gray-500 bg-transparent dark:bg-slate-800 hover:bg-transparent bg-none"
//           >
//             {isPlaying ? (
//               <Volume2 className="h-3 w-3" />
//             ) : (
//               <VolumeOff className="h-3 w-3 ml-0.5" />
//             )}
//           </Button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SpeakOnly;

import { Button } from "@/components/ui/button";
import { Loader2, Volume2, VolumeOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const SpeakOnly = ({ textToSpeak, disabled }) => {
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Cleanup on unmount or when textToSpeak changes
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [textToSpeak]);

  // Function to stop audio and clean up
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0; // Reset audio to start
      setIsPlaying(false);
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setIsSpeaking(false);
  };

  const handleSpeakOrStop = async () => {
    // Stop any ongoing audio or request
    stopAudio();

    // Start new speech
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
          setIsLoading(false);
          // Auto-play after metadata is loaded
          audioRef.current.play().catch((err) => {
            console.error("Play error:", err);
            alert("Error playing audio");
          });
          setIsPlaying(true);
        };

        audioRef.current.onended = () => {
          setIsPlaying(false);
          setIsSpeaking(false);
          stopAudio(); // Clean up after audio ends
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

  const togglePlayPause = async () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        if (!audioUrl || !isSpeaking) {
          await handleSpeakOrStop();
        } else {
          audioRef.current.play().catch((err) => {
            console.error("Play error:", err);
            alert("Error playing audio");
          });
          setIsPlaying(true);
        }
      }
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  return (
    <div className="flex flex-col md:flex-row md:w-fit w-full items-center space-x-3 gap-2">
      <audio ref={audioRef} />
      {isLoading ? (
        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 rounded-lg h-4 w-4">
          <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="flex items-center sm:space-x-3 space-x-1">
          <Button
            size="icon"
            onClick={togglePlayPause}
            disabled={disabled}
            className="rounded-full h-4 w-4 text-gray-500 bg-transparent dark:bg-slate-800 hover:bg-transparent bg-none"
          >
            {isPlaying ? (
              <Volume2 className="h-3 w-3" />
            ) : (
              <VolumeOff className="h-3 w-3 ml-0.5" />
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default SpeakOnly;
