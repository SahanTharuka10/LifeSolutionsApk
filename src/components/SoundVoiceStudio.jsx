import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Volume2, VolumeX, Sliders, Mic, Music, Play, Square,
  Sparkles, Check, RefreshCw, Radio, Layers, MessageSquare, AudioWaveform
} from 'lucide-react';
import {
  getAudioConfig, setMasterVolume, setMusicVolume, setSfxVolume,
  setMuted, setMusicMuted, setSfxMuted, startMusic, stopMusic, getMood,
  sfxClick, sfxHover, sfxCardSelect, sfxDreamAdd, sfxDreamRemove, sfxPageTransition,
  sfxSparkle, sfxMilestone, sfxTick, sfxSuccess, sfxCrash,
  sfxFlatline, sfxUndo, sfxDread
} from '../utils/audio';
import {
  getSpeechConfig, setSpeechRate, setSpeechPitch, setSpeechVolume,
  setSelectedVoice, getAvailableVoices, voiceName
} from '../utils/speech';
import {
  getVoiceMode, setVoiceMode, isVoiceoverMuted, setVoiceoverMuted,
  speakLine, speakDynamic, stopVoiceover, onVoiceStateChange
} from '../utils/voiceover';
import { t } from '../utils/format';

const SOUNDBOARD = [
  { id: 'click', label: 'Click', fn: sfxClick },
  { id: 'hover', label: 'Hover', fn: sfxHover },
  { id: 'card', label: 'Card Select', fn: sfxCardSelect },
  { id: 'add', label: 'Dream Add', fn: sfxDreamAdd },
  { id: 'remove', label: 'Dream Remove', fn: sfxDreamRemove },
  { id: 'sparkle', label: 'Sparkle', fn: sfxSparkle },
  { id: 'transition', label: 'Page Transition', fn: sfxPageTransition },
  { id: 'tick', label: 'Year Tick', fn: sfxTick },
  { id: 'milestone', label: 'Milestone Bell', fn: sfxMilestone },
  { id: 'success', label: 'Success Chime', fn: sfxSuccess },
  { id: 'undo', label: 'Dream Reversal', fn: sfxUndo },
  { id: 'dread', label: 'Dread Drone', fn: () => sfxDread(3) },
  { id: 'crash', label: 'Accident Crash', fn: sfxCrash },
  { id: 'flatline', label: 'Hospital Flatline', fn: () => sfxFlatline(2) },
];

const MOOD_OPTIONS = [
  { id: 'calm', name: 'Calm Intake', desc: 'A minor warm acoustic synth bed' },
  { id: 'building', name: 'Building Horizon', desc: 'Rhythmic arpeggio that fills over time' },
  { id: 'full', name: 'Full Resolution', desc: 'Bright C major wide celebratory score' },
  { id: 'cinematic', name: 'Cinematic Dream', desc: 'Rich emotional depth with high shimmers' },
  { id: 'ambient', name: 'Ethereal Ambient', desc: 'Soft background pad for focused reading' },
  { id: 'unease', name: 'Unease Tension', desc: 'Detuned minor seconds for accident build' },
  { id: 'fracture', name: 'Fracture', desc: 'Thin cold pad under the reverse and the glass' },
  { id: 'sustained', name: 'Sustained ICU', desc: 'Deep held tone for hospital scene' },
];

const VOICE_TEST_LINES = [
  { id: 'jeni_intro', label: 'Jeni Intro', text: { en: 'Hello, I am Jeni. I will help you plan your life goals.', si: 'ආයුබෝවන්, මම ජෙනී. ඔබේ ජීවිත ඉලක්ක සැලසුම් කිරීමට මම ඔබට උපකාර කරමි.' } },
  { id: 'open_1', label: 'Film Opening', text: { en: 'What you are about to see is not a chart. It is your life.', si: 'ඔබ දැන් දකින්නට යන්නේ ප්‍රස්ථාරයක් නොවේ. එය ඔබේ ජීවිතයයි.' } },
  { id: 'achieved_1', label: 'Dreams Reached', text: { en: 'Ten years. And not one promise broken.', si: 'අවුරුදු 10ක්. එකදු පොරොන්දුවක්වත් කැඩුණේ නැත.' } },
  { id: 'accident_1', label: 'Accident Scene', text: { en: 'And then comes a morning that looks like every other morning.', si: 'ඊට පස්සේ, හැම දවසක්ම වගේ උදෑසනක් එනවා.' } },
];

export default function SoundVoiceStudio({ isOpen, onClose, lang = 'EN' }) {
  const si = lang === 'SI';
  const [activeTab, setActiveTab] = useState('sound'); // 'sound' | 'voice' | 'visualizer'

  // Audio state
  const [audioConfig, setAudioConfigState] = useState(getAudioConfig());
  const [activeMood, setActiveMoodState] = useState(getMood());

  // Voice state
  const [speechConfig, setSpeechConfigState] = useState(getSpeechConfig());
  const [voices, setVoices] = useState([]);
  const [vMode, setVModeState] = useState(getVoiceMode());
  const [vMuted, setVMutedState] = useState(isVoiceoverMuted());
  const [voiceState, setVoiceState] = useState({ speaking: false, text: null });

  // Visualizer canvas
  const canvasRef = useRef(null);

  useEffect(() => {
    setVoices(getAvailableVoices());
    const unsub = onVoiceStateChange((state) => {
      setVoiceState(state);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (isOpen) {
      setAudioConfigState(getAudioConfig());
      setSpeechConfigState(getSpeechConfig());
      setVoices(getAvailableVoices());
      setActiveMoodState(getMood());
      setVModeState(getVoiceMode());
      setVMutedState(isVoiceoverMuted());
    }
  }, [isOpen]);

  // Canvas Waveform Animation
  useEffect(() => {
    if (activeTab !== 'visualizer' || !isOpen) return undefined;
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctxCanvas = canvas.getContext('2d');

    let phase = 0;
    const render = () => {
      ctxCanvas.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;
      const cy = h / 2;

      // Draw background grid
      ctxCanvas.strokeStyle = 'rgba(39, 57, 92, 0.4)';
      ctxCanvas.lineWidth = 1;
      ctxCanvas.beginPath();
      ctxCanvas.moveTo(0, cy); ctxCanvas.lineTo(w, cy);
      ctxCanvas.stroke();

      const isSpeaking = voiceState.speaking;
      const amplitude = isSpeaking ? 35 : 12;
      const speed = isSpeaking ? 0.12 : 0.04;

      phase += speed;

      // Primary wave
      ctxCanvas.beginPath();
      ctxCanvas.strokeStyle = isSpeaking ? '#E8BC4E' : '#5B85F5';
      ctxCanvas.lineWidth = 3;
      for (let x = 0; x < w; x++) {
        const angle = (x / w) * Math.PI * 6 + phase;
        const y = cy + Math.sin(angle) * amplitude * Math.sin((x / w) * Math.PI);
        if (x === 0) ctxCanvas.moveTo(x, y);
        else ctxCanvas.lineTo(x, y);
      }
      ctxCanvas.stroke();

      // Secondary wave
      ctxCanvas.beginPath();
      ctxCanvas.strokeStyle = isSpeaking ? 'rgba(47, 212, 190, 0.7)' : 'rgba(91, 133, 245, 0.4)';
      ctxCanvas.lineWidth = 1.5;
      for (let x = 0; x < w; x++) {
        const angle = (x / w) * Math.PI * 8 - phase * 1.3;
        const y = cy + Math.cos(angle) * (amplitude * 0.6) * Math.sin((x / w) * Math.PI);
        if (x === 0) ctxCanvas.moveTo(x, y);
        else ctxCanvas.lineTo(x, y);
      }
      ctxCanvas.stroke();

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [activeTab, isOpen, voiceState.speaking]);

  if (!isOpen) return null;

  // Handlers for Audio
  const handleMasterVol = (v) => {
    setMasterVolume(v);
    setAudioConfigState(getAudioConfig());
  };
  const handleMusicVol = (v) => {
    setMusicVolume(v);
    setAudioConfigState(getAudioConfig());
  };
  const handleSfxVol = (v) => {
    setSfxVolume(v);
    setAudioConfigState(getAudioConfig());
  };

  const handleToggleMasterMute = () => {
    setMuted(!audioConfig.muted.master);
    setAudioConfigState(getAudioConfig());
  };

  const handleToggleMusicMute = () => {
    setMusicMuted(!audioConfig.muted.music);
    setAudioConfigState(getAudioConfig());
  };

  const handleToggleSfxMute = () => {
    setSfxMuted(!audioConfig.muted.sfx);
    setAudioConfigState(getAudioConfig());
  };

  const handleSelectMood = (moodId) => {
    startMusic(moodId);
    setActiveMoodState(moodId);
  };

  // Handlers for Speech & Voiceover
  const handleRateChange = (r) => {
    setSpeechRate(r);
    setSpeechConfigState(getSpeechConfig());
  };

  const handlePitchChange = (p) => {
    setSpeechPitch(p);
    setSpeechConfigState(getSpeechConfig());
  };

  const handleSpeechVolChange = (v) => {
    setSpeechVolume(v);
    setSpeechConfigState(getSpeechConfig());
  };

  const handleVoiceSelect = (vName) => {
    setSelectedVoice(vName === 'default' ? null : vName);
    setSpeechConfigState(getSpeechConfig());
  };

  const handleVoiceModeChange = (mode) => {
    setVoiceMode(mode);
    setVModeState(mode);
  };

  const handleToggleVoiceMute = () => {
    const next = !vMuted;
    setVoiceoverMuted(next);
    setVMutedState(next);
  };

  const testVoiceLine = (line) => {
    sfxClick();
    if (line.id) {
      speakLine(line.id, lang);
    } else {
      speakDynamic(t(line.text, lang), lang);
    }
  };

  const testDynamicName = () => {
    sfxClick();
    const sample = si ? 'ඔබේ සිහින සැලසුම සූදානම්.' : 'Your dream life plan is ready.';
    speakDynamic(sample, lang);
  };

  return (
    <AnimatePresence>
      <div className="studio-overlay" onClick={onClose}>
        <motion.div
          className="studio-modal"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="studio-head">
            <div className="row gap-12">
              <div className="studio-icon-badge">
                <Sliders size={20} color="var(--gold)" />
              </div>
              <div>
                <h2 className="studio-title">{si ? 'ශ්‍රව්‍ය සහ හඬ පාලන මැදිරිය' : 'Sound & Voice Studio'}</h2>
                <p className="studio-sub">{si ? 'සංගීතය, ශබ්ද බලපෑම් සහ කථන හඬවල් මෙහෙයවන්න' : 'Manage background audio, SFX synthesis, and voice engines'}</p>
              </div>
            </div>
            <button className="studio-close-btn" onClick={onClose} title="Close Studio">
              <X size={18} />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="studio-tabs">
            <button
              className={`studio-tab${activeTab === 'sound' ? ' active' : ''}`}
              onClick={() => { sfxClick(); setActiveTab('sound'); }}
            >
              <Music size={16} /> {si ? 'ශබ්ද පාලනය' : 'Sound Manager'}
            </button>
            <button
              className={`studio-tab${activeTab === 'voice' ? ' active' : ''}`}
              onClick={() => { sfxClick(); setActiveTab('voice'); }}
            >
              <Mic size={16} /> {si ? 'හඬ පාලනය' : 'Voice Manager'}
            </button>
            <button
              className={`studio-tab${activeTab === 'visualizer' ? ' active' : ''}`}
              onClick={() => { sfxClick(); setActiveTab('visualizer'); }}
            >
              <AudioWaveform size={16} /> {si ? 'තරංග සජීවීකරණය' : 'Live Waveform'}
            </button>
          </div>

          {/* Body Content */}
          <div className="studio-body">
            {/* ================= TAB 1: SOUND MANAGER ================= */}
            {activeTab === 'sound' && (
              <div className="studio-tab-pane">
                {/* Volume Sliders Grid */}
                <div className="studio-section">
                  <h3 className="studio-sec-label">{si ? 'ප්‍රධාන ශබ්ද මට්ටම්' : 'Master Volume Channels'}</h3>
                  <div className="studio-sliders-grid">

                    {/* Master */}
                    <div className="slider-card">
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'ප්‍රධාන ශබ්දය' : 'Master Volume'}</span>
                        <button className={`mute-badge${audioConfig.muted.master ? ' muted' : ''}`} onClick={handleToggleMasterMute}>
                          {audioConfig.muted.master ? <VolumeX size={14} /> : <Volume2 size={14} />}
                          {audioConfig.muted.master ? 'Muted' : `${Math.round(audioConfig.volumes.master * 100)}%`}
                        </button>
                      </div>
                      <input
                        type="range" min="0" max="1" step="0.01"
                        value={audioConfig.volumes.master}
                        disabled={audioConfig.muted.master}
                        onChange={(e) => handleMasterVol(parseFloat(e.target.value))}
                        className="studio-range"
                      />
                    </div>

                    {/* Music */}
                    <div className="slider-card">
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'පසුබිම් සංගීතය' : 'Background Music'}</span>
                        <button className={`mute-badge${audioConfig.muted.music ? ' muted' : ''}`} onClick={handleToggleMusicMute}>
                          {audioConfig.muted.music ? <VolumeX size={14} /> : <Music size={14} />}
                          {audioConfig.muted.music ? 'Muted' : `${Math.round(audioConfig.volumes.music * 100)}%`}
                        </button>
                      </div>
                      <input
                        type="range" min="0" max="1" step="0.01"
                        value={audioConfig.volumes.music}
                        disabled={audioConfig.muted.music}
                        onChange={(e) => handleMusicVol(parseFloat(e.target.value))}
                        className="studio-range"
                      />
                    </div>

                    {/* SFX */}
                    <div className="slider-card">
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'ශබ්ද බලපෑම් (SFX)' : 'Sound Effects (SFX)'}</span>
                        <button className={`mute-badge${audioConfig.muted.sfx ? ' muted' : ''}`} onClick={handleToggleSfxMute}>
                          {audioConfig.muted.sfx ? <VolumeX size={14} /> : <Sparkles size={14} />}
                          {audioConfig.muted.sfx ? 'Muted' : `${Math.round(audioConfig.volumes.sfx * 100)}%`}
                        </button>
                      </div>
                      <input
                        type="range" min="0" max="1" step="0.01"
                        value={audioConfig.volumes.sfx}
                        disabled={audioConfig.muted.sfx}
                        onChange={(e) => handleSfxVol(parseFloat(e.target.value))}
                        className="studio-range"
                      />
                    </div>

                  </div>
                </div>

                {/* Music Mood Selector */}
                <div className="studio-section">
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
                    <h3 className="studio-sec-label">{si ? 'සංගීත පසුබිම් මනෝභාවය' : 'Music Mood Ensemble'}</h3>
                    <button className="btn btn-ghost btn-sm" onClick={() => stopMusic(0.5)}>
                      <Square size={13} /> {si ? 'සංගීතය නවතන්න' : 'Stop Music'}
                    </button>
                  </div>

                  <div className="moods-grid">
                    {MOOD_OPTIONS.map((m) => {
                      const isNow = activeMood === m.id;
                      return (
                        <div
                          key={m.id}
                          className={`mood-card${isNow ? ' active' : ''}`}
                          onClick={() => handleSelectMood(m.id)}
                        >
                          <div className="mood-head">
                            <span className="mood-name">{m.name}</span>
                            {isNow && <span className="now-playing-pill"><Radio size={12} /> Playing</span>}
                          </div>
                          <p className="mood-desc">{m.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SFX Soundboard */}
                <div className="studio-section">
                  <h3 className="studio-sec-label">{si ? 'සජීවී SFX ශබ්ද පුවරුව (Soundboard)' : 'Synthesised SFX Soundboard'}</h3>
                  <div className="soundboard-grid">
                    {SOUNDBOARD.map((item) => (
                      <button
                        key={item.id}
                        className="sfx-btn"
                        onClick={() => { item.fn(); }}
                      >
                        <Play size={13} fill="currentColor" /> {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 2: VOICE MANAGER ================= */}
            {activeTab === 'voice' && (
              <div className="studio-tab-pane">
                {/* Voice Mode & Status */}
                <div className="studio-section">
                  <h3 className="studio-sec-label">{si ? 'හඬ නිමැවුම් ක්‍රමය' : 'Voice Route Mode'}</h3>
                  <div className="vmode-grid">
                    {[
                      { id: 'auto', label: 'Auto Mode', sub: 'Pre-recorded MP3 first, TTS fallback' },
                      { id: 'recorded', label: 'Recorded Only', sub: 'High-quality Studio MP3 files only' },
                      { id: 'tts', label: 'Speech Synthesis', sub: 'Native Browser TTS engine' },
                      { id: 'phonetic', label: 'Phonetic Mode', sub: 'English phonetic text rendering' },
                      { id: 'silent', label: 'Silent Mode', sub: 'Captions on screen only' },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        className={`vmode-card${vMode === mode.id ? ' active' : ''}`}
                        onClick={() => handleVoiceModeChange(mode.id)}
                      >
                        <div className="vmode-name">{mode.label}</div>
                        <div className="vmode-sub">{mode.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* TTS Voice Selector & Tuning */}
                <div className="studio-section">
                  <h3 className="studio-sec-label">{si ? 'කථන සංස්ලේෂණ සැකසුම්' : 'Speech Synthesis Engine Tuning'}</h3>
                  <div className="studio-sliders-grid" style={{ marginBottom: 14 }}>

                    {/* System Voice Selection */}
                    <div className="slider-card" style={{ gridColumn: 'span 2' }}>
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'පද්ධති හඬ තේරීම' : 'Installed Speech Voice'}</span>
                        <span className="muted" style={{ fontSize: '.76rem' }}>
                          Active: {voiceName(lang) || 'Default'}
                        </span>
                      </div>
                      <select
                        className="input"
                        value={speechConfig.selectedVoiceName || 'default'}
                        onChange={(e) => handleVoiceSelect(e.target.value)}
                        style={{ marginTop: 6 }}
                      >
                        <option value="default">Auto-Select Best Female Voice</option>
                        {voices.map((v) => (
                          <option key={v.name} value={v.name}>
                            {v.name} ({v.lang})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Voice Mute Toggle */}
                    <div className="slider-card">
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'හඬ අක්‍රිය කරන්න' : 'Voice Master Mute'}</span>
                        <button className={`mute-badge${vMuted ? ' muted' : ''}`} onClick={handleToggleVoiceMute}>
                          {vMuted ? <VolumeX size={14} /> : <Mic size={14} />}
                          {vMuted ? 'Muted' : 'Voice On'}
                        </button>
                      </div>
                      <p className="muted" style={{ fontSize: '.8rem', marginTop: 8 }}>
                        {vMuted ? 'Voiceover narration is muted' : 'Voiceover is enabled across all routes'}
                      </p>
                    </div>

                    {/* Speed / Rate */}
                    <div className="slider-card">
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'කථන වේගය' : 'Speech Speed (Rate)'}</span>
                        <span className="muted" style={{ fontSize: '.8rem' }}>{speechConfig.rate.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range" min="0.5" max="1.5" step="0.05"
                        value={speechConfig.rate}
                        onChange={(e) => handleRateChange(parseFloat(e.target.value))}
                        className="studio-range"
                      />
                    </div>

                    {/* Pitch */}
                    <div className="slider-card">
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'කථන තාරතාව' : 'Speech Tone (Pitch)'}</span>
                        <span className="muted" style={{ fontSize: '.8rem' }}>{speechConfig.pitch.toFixed(2)}</span>
                      </div>
                      <input
                        type="range" min="0.5" max="1.5" step="0.05"
                        value={speechConfig.pitch}
                        onChange={(e) => handlePitchChange(parseFloat(e.target.value))}
                        className="studio-range"
                      />
                    </div>

                    {/* Voice Volume */}
                    <div className="slider-card">
                      <div className="slider-header">
                        <span className="slider-title">{si ? 'හඬ ප්‍රමාණය' : 'Voice Volume'}</span>
                        <span className="muted" style={{ fontSize: '.8rem' }}>{Math.round(speechConfig.volume * 100)}%</span>
                      </div>
                      <input
                        type="range" min="0" max="1" step="0.05"
                        value={speechConfig.volume}
                        onChange={(e) => handleSpeechVolChange(parseFloat(e.target.value))}
                        className="studio-range"
                      />
                    </div>

                  </div>
                </div>

                {/* Voice Line Tester */}
                <div className="studio-section">
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
                    <h3 className="studio-sec-label">{si ? 'හඬ පරීක්ෂණ පුවරුව' : 'Interactive Voice Line Tester'}</h3>
                    <button className="btn btn-ghost btn-sm" onClick={stopVoiceover}>
                      <Square size={13} /> {si ? 'හඬ නවතන්න' : 'Stop Voice'}
                    </button>
                  </div>
                  <div className="voice-tests-grid">
                    {VOICE_TEST_LINES.map((line) => (
                      <button
                        key={line.id}
                        className="voice-test-btn"
                        onClick={() => testVoiceLine(line)}
                      >
                        <Volume2 size={15} /> {line.label}
                      </button>
                    ))}
                    <button className="voice-test-btn highlight" onClick={testDynamicName}>
                      <Sparkles size={15} /> {si ? 'නම සහිත හඬ පරීක්ෂාව' : 'Test Client Name Greeting'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 3: VISUALIZER ================= */}
            {activeTab === 'visualizer' && (
              <div className="studio-tab-pane">
                <div className="studio-section">
                  <h3 className="studio-sec-label">{si ? 'සජීවී ශ්‍රව්‍ය සහ හඬ තරංගය' : 'Real-Time Speech & Sound Waveform'}</h3>
                  <div className="visualizer-container">
                    <canvas ref={canvasRef} width="680" height="220" className="visualizer-canvas" />
                    <div className="visualizer-info">
                      <div className="row gap-8">
                        <span className={`status-dot${voiceState.speaking ? ' active' : ''}`} />
                        <span style={{ fontWeight: 650, fontSize: '.9rem' }}>
                          {voiceState.speaking ? (si ? 'හඬ ක්‍රියාත්මකයි' : 'Speech Synthesizer Active') : (si ? 'ශ්‍රව්‍ය නිෂ්ක්‍රීයයි' : 'Audio Engine Standby')}
                        </span>
                      </div>
                      {voiceState.text && (
                        <p className="visualizer-caption">"{voiceState.text}"</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
