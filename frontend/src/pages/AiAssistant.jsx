import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function AiAssistant() {
  const { user } = useAuth();
  
  // Navigation tabs: 'chat', 'recommend', 'disease'
  const [activeTab, setActiveTab] = useState('chat');

  // 1. Chatbot states
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: 'Hello! I am your AI Agriculture Advisor. Speak or type in Tamil, Hindi, English, Kannada, Telugu, or Malayalam, and I will reply to you!' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Voice Assistant states
  const [selectedLang, setSelectedLang] = useState('en-US'); // en-US, ta-IN, hi-IN, te-IN, kn-IN, ml-IN
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');

  // 2. Crop Recommendation states
  const [soilType, setSoilType] = useState('Clay');
  const [location, setLocation] = useState('Coimbatore, Tamil Nadu');
  const [season, setSeason] = useState('Kharif (Monsoon)');
  const [water, setWater] = useState('Canal Irrigation');
  const [recommendationResult, setRecommendationResult] = useState(null);
  const [recLoading, setRecLoading] = useState(false);

  // 3. Crop Disease Detection states
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [diseaseReport, setDiseaseReport] = useState(null);
  const [diseaseLoading, setDiseaseLoading] = useState(false);

  // Initialize Speech Recognition API
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
  }

  const speakText = (text, langCode) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Clear playing audios
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      
      // Attempt to load correct voice
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find(v => v.lang.startsWith(langCode.substring(0, 2)));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleVoiceInput = () => {
    if (!recognition) {
      setSpeechError("Web Speech API is not supported in this browser. Please use Chrome/Edge.");
      return;
    }

    setSpeechError('');
    setIsListening(true);
    recognition.lang = selectedLang;
    
    recognition.start();

    recognition.onresult = async (event) => {
      const speechToText = event.results[0][0].transcript;
      setIsListening(false);
      
      // Append user text message to chat log
      setChatMessages(prev => [...prev, { role: 'user', text: speechToText }]);
      setChatLoading(true);

      try {
        const res = await axios.post(`/ai/chatbot?message=${encodeURIComponent(speechToText)}`);
        const botReply = res.data.reply;
        
        setChatMessages(prev => [...prev, { role: 'bot', text: botReply }]);
        // Synthesize voice back in selected language
        speakText(botReply, selectedLang);
      } catch (err) {
        console.error(err);
      } finally {
        setChatLoading(false);
      }
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
      setSpeechError(`Speech error detected: ${event.error}`);
    };

    recognition.onspeechend = () => {
      recognition.stop();
      setIsListening(false);
    };
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    setChatLoading(true);

    try {
      const res = await axios.post(`/ai/chatbot?message=${encodeURIComponent(userText)}`);
      const botReply = res.data.reply;
      setChatMessages(prev => [...prev, { role: 'bot', text: botReply }]);
      // Synthesize response aloud
      speakText(botReply, selectedLang);
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  // 2. Crop Recommendation Submission
  const handleRecommendSubmit = async (e) => {
    e.preventDefault();
    setRecLoading(true);
    setRecommendationResult(null);

    try {
      const res = await axios.post('/ai/crop-recommendation', {
        soilType,
        location,
        season,
        waterAvailability: water
      });
      setRecommendationResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch crop recommendation");
    } finally {
      setRecLoading(false);
    }
  };

  // 3. Crop Disease upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
      setDiseaseReport(null);
    }
  };

  const handleDiseaseSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setDiseaseLoading(true);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await axios.post('/ai/disease-detection', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setDiseaseReport(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to analyze leaf image");
    } finally {
      setDiseaseLoading(false);
    }
  };

  return (
    <div className="container py-5 animate-fade-in">
      <div className="text-center mb-5">
        <h1 className="fw-bold display-5 text-success">AI Smart Advisor Hub</h1>
        <p className="text-muted">Dynamic crop diagnostics and multilingual farming voice chatbot assistants</p>
      </div>

      {/* Tabs Menu */}
      <div className="row justify-content-center mb-5">
        <div className="col-md-8">
          <ul className="nav nav-pills nav-fill bg-success bg-opacity-10 p-2 rounded-pill shadow-sm">
            <li className="nav-item">
              <button className={`nav-link rounded-pill fw-bold ${activeTab === 'chat' ? 'bg-success text-white' : 'text-success'}`} onClick={() => setActiveTab('chat')}>
                🎙️ Multilingual Voice Chat
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link rounded-pill fw-bold ${activeTab === 'recommend' ? 'bg-success text-white' : 'text-success'}`} onClick={() => setActiveTab('recommend')}>
                🌾 Crop Recommendation
              </button>
            </li>
            {user && user.role === 'ROLE_FARMER' && (
              <li className="nav-item">
                <button className={`nav-link rounded-pill fw-bold ${activeTab === 'disease' ? 'bg-success text-white' : 'text-success'}`} onClick={() => setActiveTab('disease')}>
                  🔬 Disease Diagnostic
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Contents based on active tab */}
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {activeTab === 'chat' && (
            <div className="card border-0 shadow-sm p-4 bg-white rounded-4">
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                <h5 className="fw-bold m-0 text-success">Farming Chatbot Assistant</h5>
                
                {/* Language Selector */}
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-muted fw-bold">Language:</span>
                  <select className="form-select form-select-sm rounded-pill" value={selectedLang} onChange={(e) => setSelectedLang(e.target.value)}>
                    <option value="en-US">English</option>
                    <option value="ta-IN">Tamil (தமிழ்)</option>
                    <option value="hi-IN">Hindi (हिंदी)</option>
                    <option value="te-IN">Telugu (తెలుగు)</option>
                    <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
                    <option value="ml-IN">Malayalam (മലയാളം)</option>
                  </select>
                </div>
              </div>

              {/* Chat messages viewport */}
              <div className="border rounded-4 p-3 mb-4 bg-light d-flex flex-column gap-3" style={{ height: '350px', overflowY: 'auto' }}>
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`d-flex ${msg.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                    <div className={msg.role === 'user' ? 'chat-bubble-user shadow-sm' : 'chat-bubble-bot shadow-sm'}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="d-flex justify-content-start">
                    <div className="chat-bubble-bot text-muted"><span className="spinner-border spinner-border-sm me-2"></span>AI thinking...</div>
                  </div>
                )}
              </div>

              {speechError && <div className="alert alert-danger py-2 small">{speechError}</div>}

              {/* Chat action bar */}
              <form onSubmit={handleChatSubmit} className="d-flex gap-2">
                <button type="button" className={`btn rounded-circle p-3 d-flex align-items-center justify-content-center ${isListening ? 'btn-danger animate-pulse' : 'btn-outline-success'}`} onClick={handleVoiceInput} title="Speak instead of typing" style={{ width: '50px', height: '50px' }}>
                  {isListening ? <i className="bi bi-mic-mute-fill"></i> : <i className="bi bi-mic-fill fs-5"></i>}
                </button>
                <input type="text" className="form-control rounded-pill px-3" placeholder={isListening ? "Listening..." : "Type or ask a farming question..."} value={chatInput} onChange={(e) => setChatInput(e.target.value)} disabled={isListening} />
                <button type="submit" className="btn btn-success rounded-pill px-4 fw-bold" disabled={chatLoading || isListening}>Send</button>
              </form>
            </div>
          )}

          {activeTab === 'recommend' && (
            <div className="card border-0 shadow-sm p-4 bg-white rounded-4">
              <h5 className="fw-bold text-success mb-4">Crop Suggestion Form</h5>
              <form onSubmit={handleRecommendSubmit} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Soil Type</label>
                  <select className="form-select" value={soilType} onChange={(e) => setSoilType(e.target.value)}>
                    <option>Clay</option>
                    <option>Sandy</option>
                    <option>Loam</option>
                    <option>Silt</option>
                    <option>Red Soil</option>
                    <option>Black Soil</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Location (City/State)</label>
                  <input type="text" className="form-control" value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Season</label>
                  <select className="form-select" value={season} onChange={(e) => setSeason(e.target.value)}>
                    <option>Kharif (Monsoon)</option>
                    <option>Rabi (Winter)</option>
                    <option>Zaid (Summer)</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Water Availability</label>
                  <select className="form-select" value={water} onChange={(e) => setWater(e.target.value)}>
                    <option>Canal Irrigation</option>
                    <option>Borewell / Ground Water</option>
                    <option>Rain-fed only</option>
                    <option>Drip / Sprinkler system</option>
                  </select>
                </div>

                <div className="col-12 mt-4">
                  <button type="submit" className="btn btn-success btn-primary-custom w-100 rounded-pill py-2 fw-bold" disabled={recLoading}>
                    {recLoading ? 'Predicting best crops...' : 'Get AI Recommendation'}
                  </button>
                </div>
              </form>

              {/* Recommendation results layout */}
              {recommendationResult && (
                <div className="mt-5 border-top pt-4 animate-fade-in">
                  <h4 className="fw-bold text-success mb-3">AI Suggestions Details</h4>
                  
                  <div className="mb-4">
                    <strong className="text-dark d-block mb-1">🌽 RECOMMENDED CROPS</strong>
                    <div className="badge bg-success bg-opacity-75 fs-6 p-2 rounded">{recommendationResult.recommendedCrops}</div>
                  </div>

                  <div className="mb-4">
                    <strong className="text-dark d-block mb-1">⚖️ ESTIMATED YIELD</strong>
                    <p className="text-muted small">{recommendationResult.estimatedYield}</p>
                  </div>

                  <div className="mb-2">
                    <strong className="text-dark d-block mb-1">💡 FARMING TIPS</strong>
                    <p className="text-muted small" style={{ whitespace: 'pre-line' }}>{recommendationResult.farmingTips}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'disease' && (
            <div className="card border-0 shadow-sm p-4 bg-white rounded-4">
              <h5 className="fw-bold text-success mb-4">Crop Disease Vision Diagnostic</h5>
              <p className="text-muted small">Upload leaf photos of crops showing symptoms to diagnose disease name, confidences and pesticide remedies.</p>

              <form onSubmit={handleDiseaseSubmit} className="mb-4 text-center">
                <div className="border border-dashed rounded-4 p-4 mb-3 bg-light cursor-pointer position-relative">
                  <input type="file" className="position-absolute top-0 start-0 w-100 h-100 opacity-0 cursor-pointer" accept="image/*" onChange={handleFileChange} style={{ cursor: 'pointer' }} />
                  {imagePreview ? (
                    <img src={imagePreview} className="img-fluid rounded border" style={{ maxHeight: '200px' }} alt="Preview" />
                  ) : (
                    <div>
                      <span className="fs-1 d-block">📷</span>
                      <strong className="text-success small">Select leaf crop image</strong>
                      <span className="text-muted d-block small">Supports PNG, JPG, JPEG</span>
                    </div>
                  )}
                </div>

                <button type="submit" className="btn btn-success btn-primary-custom w-100 rounded-pill fw-bold" disabled={!selectedFile || diseaseLoading}>
                  {diseaseLoading ? 'Analyzing leaf symptoms...' : 'Analyze Leaf Photo'}
                </button>
              </form>

              {/* Disease diagnostic output */}
              {diseaseReport && (
                <div className="mt-4 border-top pt-4 animate-fade-in">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4 className="fw-bold text-danger m-0">{diseaseReport.diseaseName}</h4>
                    <span className="badge bg-danger p-2 fs-6">Confidence: {diseaseReport.confidencePercentage}%</span>
                  </div>

                  <div className="mb-3">
                    <strong className="text-dark d-block">Suggestions:</strong>
                    <p className="text-muted small">{diseaseReport.treatmentSuggestions}</p>
                  </div>

                  <div className="mb-3">
                    <strong className="text-dark d-block">Organic & Chemical Remedies:</strong>
                    <p className="text-muted small">{diseaseReport.alternatives}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
