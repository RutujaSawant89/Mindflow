import React, { useState } from "react";
import { Square, Volume2 } from "lucide-react"; // Optional: adding icons for better visual cues

const SOUND_DATA = {
  rain: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
  ocean: "https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3",
  birds: "https://assets.mixkit.co/active_storage/sfx/2438/2438-preview.mp3",
};

export default function Soundscape() {
  const [activeSound, setActiveSound] = useState(null);
  const [audioRef, setAudioRef] = useState(null);
  const [volume, setVolume] = useState(0.5);

  const toggleSound = (id) => {
    if (activeSound === id) {
      stopAll(); // Reuse stop logic if clicking the same sound
    } else {
      if (audioRef) audioRef.pause();
      const newAudio = new Audio(SOUND_DATA[id]);
      newAudio.loop = true;
      newAudio.volume = volume;
      newAudio.play();
      setAudioRef(newAudio);
      setActiveSound(id);
    }
  };

  // Logic to kill all sounds immediately
  const stopAll = () => {
    if (audioRef) {
      audioRef.pause();
      audioRef.currentTime = 0; // Reset track to beginning
    }
    setActiveSound(null);
  };

  const handleVolume = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef) audioRef.volume = val;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {Object.keys(SOUND_DATA).map((id) => (
          <button
            key={id}
            onClick={() => toggleSound(id)}
            className={`p-6 rounded-3xl border-4 transition-all ${
              activeSound === id ? "border-green-500 bg-green-50 shadow-md" : "border-transparent bg-gray-50"
            }`}
          >
            <span className="text-3xl block mb-2">{id === 'rain' ? '🌧️' : id === 'ocean' ? '🌊' : '🐦'}</span>
            <span className="font-bold uppercase text-xs tracking-widest">{id}</span>
          </button>
        ))}
      </div>
      
      {/* Volume Control */}
      <div className="bg-gray-100 p-4 rounded-2xl">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block flex items-center gap-2">
          <Volume2 size={14} /> Volume
        </label>
        <input type="range" min="0" max="1" step="0.1" value={volume} onChange={handleVolume} className="w-full accent-green-600 cursor-pointer" />
      </div>

      {/* NEW: Stop Button - Only shows when sound is playing */}
      {activeSound && (
        <button
          onClick={stopAll}
          className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-red-100"
        >
          <Square size={16} fill="currentColor" /> Stop All Sounds
        </button>
      )}
    </div>
  );
}