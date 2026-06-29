import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function ConsumerDashboard() {
  const { user, updateProfile } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal states
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // Multilingual & onboarding states
  const [guideLang, setGuideLang] = useState('ta-IN'); // Default to Tamil
  const [isPlayingGuide, setIsPlayingGuide] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);

  // Chatbot states
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: 'Hello! I am your Voice AI Shopping Advisor. Click the microphone button and ask me about fresh products or nearby farmers!' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');

  const onboardingScripts = {
    'ta-IN': "வணக்கம்! ஃபார்ம்ஃபினிட்டி நுகர்வோர் பக்கத்திற்கு உங்களை வரவேற்கிறோம். இது விவசாயிகள் விளைவித்த புதிய பயிர்களை நேரடியாக வாங்க உதவும் ஒரு தளம் ஆகும். பொருட்கள் மற்றும் அருகில் உள்ள விவசாயிகளைக் கண்டறிய 'Marketplace' பக்கத்திற்குச் செல்லவும். நீங்கள் ஆர்டர் செய்த பொருட்களின் தற்போதைய நிலையை இந்த பக்கத்திலேயே நீங்கள் எளிதாகக் கண்காணிக்கலாம்.",
    'hi-IN': "नमस्कार! फार्मफिनिटी उपभोक्ता कंसोल में आपका स्वागत है। यह सीधे किसानों से ताजा फसलें खरीदने में आपकी मदद करने वाला एक प्लेटफॉर्म है। आसपास के किसानों और ताजे उत्पादों को देखने के लिए 'Marketplace' पर जाएं। आप अपने ऑर्डर की स्थिति को सीधे इसी पेज से ट्रैक कर सकते हैं।",
    'te-IN': "నమస్కారం! ఫార్మ్‌ఫినిటీ కస్టమర్ పేజీకి స్వాగతం. ఇక్కడ మీరు రైతుల నుండి నేరుగా తాజా ఉత్పత్తులను కొనుగోలు చేయవచ్చు. తాజా పంటలను మరియు సమీప రైతులను చూడటానికి 'Marketplace' కు వెళ్ళండి. మీ ఆర్డర్ల వివరాలను మరియు రూట్ ట్రాకింగ్‌ను ఇక్కడే చూడవచ్చు.",
    'kn-IN': "ನಮಸ್ಕಾರ! ಫಾರ್ಮ್‌ನಿಫಿಟಿ ಗ್ರಾಹಕ ಪುಟಕ್ಕೆ ಸ್ವಾಗತ. ಇಲ್ಲಿ ನೀವು ರೈತರಿಂದ ನೇರವಾಗಿ ತಾಜಾ ಉತ್ಪನ್ನಗಳನ್ನು ಖರೀದಿಸಬಹುದು. ಸಮೀಪದ ರೈತರನ್ನು ಮತ್ತು ಬೆಳೆಗಳನ್ನು ನೋಡಲು 'Marketplace' ಪುಟಕ್ಕೆ ಹೋಗಿ. ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳ ಟ್ರ್ಯಾಕಿಂಗ್ ಮಾಹಿತಿ ಇಲ್ಲಿ ಲಭ್ಯವಿದೆ.",
    'ml-IN': "നമസ്കാരം! ഫാംഫിനിറ്റി ഉപഭോക്തൃ പേജിലേക്ക് സ്വാഗതം. ഇത് കർഷകരിൽ നിന്ന് നേരിട്ട് വിളകൾ വാങ്ങാൻ നിങ്ങളെ സഹായിക്കും. സമീപത്തെ കർഷകരെയും ഉൽപ്പന്നങ്ങളെയും കാണാൻ 'Marketplace' സന്ദർശിക്കുക. നിങ്ങളുടെ ഓർഡർ വിവരങ്ങളും റൂട്ട് ട്രാക്കിംഗും ഇവിടെ കാണാം.",
    'en-US': "Hello! Welcome to the Farmfinity Consumer Dashboard. This platform connects you directly with local farmers to purchase fresh, organic produce. Explore the 'Marketplace' to search for items or locate nearby farms. You can easily track your live orders and view your purchase history right here on this screen."
  };

  const playOnboardingGuide = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = onboardingScripts[guideLang] || onboardingScripts['en-US'];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = guideLang;

      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.startsWith(guideLang.substring(0, 2)));
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = () => setIsPlayingGuide(false);
      utterance.onerror = () => setIsPlayingGuide(false);

      setIsPlayingGuide(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  const stopOnboardingGuide = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlayingGuide(false);
    }
  };

  const playSequentialWelcome = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const scripts = [
      { text: "Welcome to Farmfinity. Please select your language.", lang: "en-US" },
      { text: "ஃபார்ம்ஃபினிட்டிக்கு உங்களை வரவேற்கிறோம். தயவுசெய்து உங்கள் மொழியைத் தேர்வு செய்யவும்.", lang: "ta-IN" },
      { text: "फार्मफिनिटी में आपका स्वागत है। कृपया अपनी भाषा चुनें।", lang: "hi-IN" },
      { text: "ఫార్మ్‌ఫినిటీకి స్వాగతం. దయచేసి మీ భాషను ఎంచుకోండి.", lang: "te-IN" },
      { text: "ಫಾರ್ಮ್‌ನಿಫಿಟಿಗೆ ಸ್ವಾಗತ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.", lang: "kn-IN" },
      { text: "ഫാംഫിനിറ്റിയിലേക്ക് സ്വാഗതം. ദയവായി നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക.", lang: "ml-IN" }
    ];

    let index = 0;

    const playNext = () => {
      if (index >= scripts.length) return;
      if (localStorage.getItem('consumer_lang')) return;

      const script = scripts[index];
      const utterance = new SpeechSynthesisUtterance(script.text);
      utterance.lang = script.lang;
      
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.startsWith(script.lang.substring(0, 2)));
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = () => {
        index++;
        setTimeout(playNext, 800);
      };
      
      utterance.onerror = () => {
        index++;
        playNext();
      };

      window.speechSynthesis.speak(utterance);
    };

    playNext();
  };

  const handleSelectLanguage = async (lang) => {
    localStorage.setItem('consumer_lang', lang);
    setGuideLang(lang);
    setShowOnboardingModal(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    
    if (updateProfile) {
      await updateProfile({ language: lang });
    }

    setTimeout(() => {
      const scripts = {
        'ta-IN': "மொழியைத் தேர்ந்தெடுத்ததற்கு நன்றி. இது உங்கள் கட்டுப்பாட்டு பலகையாகும். புதிய விளைபொருட்களை வாங்க 'Marketplace' பக்கத்திற்குச் செல்லவும்.",
        'hi-IN': "भाषा चुनने के लिए धन्यवाद। यह आपका कंसोल पेज है। खरीदारी करने के लिए मार्केटप्लेस पर क्लिक करें।",
        'te-IN': "భాషను ఎంచుకున్నందుకు ధన్యవాదాలు. ఇది మీ కస్టమర్ పేజీ. షాపింగ్ కోసం మార్కెట్ ప్లేస్ ను సందర్శించండి.",
        'kn-IN': "ಭಾಷೆಯನ್ನು ಆರಿಸಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು. ಇದು ನಿಮ್ಮ ಗ್ರಾಹಕ ಪುಟ. ಖರೀದಿ ಮಾಡಲು ಮಾರ್ಕೆಟ್‌ಪ್ಲೇಸ್‌ಗೆ ಹೋಗಿ.",
        'ml-IN': "ഭാഷ തിരഞ്ഞെടുത്തതിന് നന്ദി. ഇത് നിങ്ങളുടെ ഉപഭോക്തൃ പേജാണ്. വിളകൾ വാങ്ങാൻ മാർക്കറ്റ്പ്ലേസ് സന്ദർശിക്കുക.",
        'en-US': "Thank you for selecting your language. This is your consumer dashboard. Navigate to Marketplace to purchase crop produce."
      };
      speakText(scripts[lang] || scripts['en-US'], lang);
    }, 500);
  };

  const handleGuideLangChange = (newLang) => {
    setGuideLang(newLang);
    localStorage.setItem('consumer_lang', newLang);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Chatbot logic
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
  }

  const speakText = (text, langCode) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.startsWith(langCode.substring(0, 2)));
      if (voice) {
        utterance.voice = voice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleVoiceInput = () => {
    if (!recognition) {
      setSpeechError("Speech recognition not supported in this browser.");
      return;
    }
    setSpeechError('');
    setIsListening(true);
    recognition.lang = guideLang;
    recognition.start();

    recognition.onresult = async (event) => {
      const speechToText = event.results[0][0].transcript;
      setIsListening(false);
      
      setChatMessages(prev => [...prev, { role: 'user', text: speechToText }]);
      setChatLoading(true);

      try {
        const res = await axios.post(`/ai/chatbot?message=${encodeURIComponent(speechToText)}&lang=${guideLang}`);
        const botReply = res.data.reply;
        setChatMessages(prev => [...prev, { role: 'bot', text: botReply }]);
        speakText(botReply, guideLang);
      } catch (err) {
        console.error(err);
      } finally {
        setChatLoading(false);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      setSpeechError(`Error: ${event.error}`);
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
      const res = await axios.post(`/ai/chatbot?message=${encodeURIComponent(userText)}&lang=${guideLang}`);
      const botReply = res.data.reply;
      setChatMessages(prev => [...prev, { role: 'bot', text: botReply }]);
      speakText(botReply, guideLang);
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  // Translations dictionary
  const langTranslations = {
    'ta-IN': {
      title: 'நுகர்வோர் கட்டுப்பாட்டு பலகை',
      subtitle: 'உங்கள் கொள்முதல் ஆர்டர் வரலாற்றை நிர்வகிக்கவும் மற்றும் கண்காணிக்கவும்',
      myPurchaseHistory: 'என் கொள்முதல் வரலாறு',
      noOrders: 'ஆர்டர்கள் எதுவும் இன்னும் செய்யப்படவில்லை.',
      goShopping: 'கடைக்குச் செல்லவும்',
      orderId: 'ஆர்டர் எண்',
      farmer: 'விவசாயி',
      totalValue: 'மொத்த மதிப்பு',
      trackRoute: '📍 வழியைக் கண்காணிக்கவும்',
      rateFarmer: '⭐ விவசாயியை மதிப்பிடுக',
      cancelled: 'ரத்து செய்யப்பட்டது',
      reviewTitle: 'விவசாயிக்கு மதிப்புரை வழங்கவும்',
      selectRating: 'மதிப்பீட்டைத் தேர்ந்தெடுக்கவும் (1 முதல் 5 நட்சத்திரங்கள்)',
      comments: 'கருத்துக்கள்',
      commentPlaceholder: 'விளைபொருளின் தரம் மற்றும் டெலிவரி பற்றி எழுதவும்...',
      close: 'மூடு',
      submitReview: 'மதிப்புரையைச் சமர்ப்பிக்கவும்',
      voiceAssistantTitle: '🎙️ குரல் AI கொள்முதல் ஆலோசகர்',
      voiceSpeakPrompt: 'பேசுவதற்கு மைக் பொத்தானை அழுத்தவும்...',
      voiceListening: 'கேட்டுக் கொண்டிருக்கிறது...',
      voicePlaceholder: 'கேள்வி கேட்கவும்...',
      send: 'அनुப்பு'
    },
    'hi-IN': {
      title: 'उपभोक्ता कंसोल',
      subtitle: 'अपनी खरीद के ऑर्डर का इतिहास देखें और प्रबंधित करें',
      myPurchaseHistory: 'मेरी खरीद का इतिहास',
      noOrders: 'कोई ऑर्डर नहीं किया गया है।',
      goShopping: 'खरीदारी करें',
      orderId: 'ऑर्डर आईडी',
      farmer: 'किसान',
      totalValue: 'कुल मूल्य',
      trackRoute: '📍 मार्ग ट्रैक करें',
      rateFarmer: '⭐ किसान को रेट करें',
      cancelled: 'रद्द किया गया',
      reviewTitle: 'किसान की समीक्षा करें',
      selectRating: 'रेटिंग चुनें (1 से 5 स्टार)',
      comments: 'टिप्पणियाँ',
      commentPlaceholder: 'गुणवत्ता और वितरण सेवा के बारे में बताएं...',
      close: 'बंद करें',
      submitReview: 'समीक्षा भेजें',
      voiceAssistantTitle: '🎙️ वॉयस AI शॉपिंग सहायक',
      voiceSpeakPrompt: 'बोलने के लिए माइक बटन दबाएं...',
      voiceListening: 'सुन रहा है...',
      voicePlaceholder: 'प्रश्न पूछें...',
      send: 'भेजें'
    },
    'te-IN': {
      title: 'వినియోగదారు కన్సోల్',
      subtitle: 'మీ ఆర్డర్ల హిస్టరీని ఇక్కడే చూడవచ్చు మరియు ట్రాక్ చేయవచ్చు',
      myPurchaseHistory: 'నా కొనుగోలు హిస్టరీ',
      noOrders: 'ఆర్డర్లు ఏవీ లేవు.',
      goShopping: 'షాపింగ్ చేయండి',
      orderId: 'ఆర్డర్ ఐడి',
      farmer: 'రైతు',
      totalValue: 'మొత్తం విలువ',
      trackRoute: '📍 ట్రాక్ రూట్',
      rateFarmer: '⭐ రేట్ రైతు',
      cancelled: 'రద్దు చేయబడింది',
      reviewTitle: 'రైతు సమీక్ష',
      selectRating: 'రేటింగ్ ఎంచుకోండి (1 నుండి 5 నక్షత్రాలు)',
      comments: 'కామెంట్లు',
      commentPlaceholder: 'నాణ్యత మరియు డెలివరీ గురించి మీ అభిప్రాయం...',
      close: 'మూసివేయి',
      submitReview: 'సమర్పించు',
      voiceAssistantTitle: '🎙️ వాయిస్ AI షాపింగ్ సలహాదారు',
      voiceSpeakPrompt: 'మాట్లాడటానికి మైక్ నొక్కండి...',
      voiceListening: 'వింటోంది...',
      voicePlaceholder: 'ప్రశ్న అడగండి...',
      send: 'పంపించు'
    },
    'kn-IN': {
      title: 'ಗ್ರಾಹಕ ಕನ್ಸೋಲ್',
      subtitle: 'ನಿಮ್ಮ ಖರೀದಿ ಆರ್ಡರ್‌ಗಳ ಇತಿಹಾಸವನ್ನು ನಿರ್ವಹಿಸಿ',
      myPurchaseHistory: 'ನನ್ನ ಖರೀದಿ ಇತಿಹಾಸ',
      noOrders: 'ಯಾವುದೇ ಆರ್ಡರ್ ಇಲ್ಲ.',
      goShopping: 'ಖರೀದಿ ಮಾಡಿ',
      orderId: 'ಆರ್ಡರ್ ಐಡಿ',
      farmer: 'ರೈತ',
      totalValue: 'ಒಟ್ಟು ಮೌಲ್ಯ',
      trackRoute: '📍 ರೂಟ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      rateFarmer: '⭐ ರೇಟಿಂಗ್ ನೀಡಿ',
      cancelled: 'ರದ್ದಾಗಿದೆ',
      reviewTitle: 'ರೈತನ ವಿಮರ್ಶೆ',
      selectRating: 'ರೇಟಿಂಗ್ ಆರಿಸಿ (1 ರಿಂದ 5 ನಕ್ಷತ್ರಗಳು)',
      comments: 'ಅಭಿಪ್ರಾಯಗಳು',
      commentPlaceholder: 'ಗುಣಮಟ್ಟ ಮತ್ತು ವಿತರಣೆಯ ಬಗ್ಗೆ ಬರೆಯಿರಿ...',
      close: 'ಮುಚ್ಚಿ',
      submitReview: 'ಸಲ್ಲಿಸಿ',
      voiceAssistantTitle: '🎙️ ಧ್ವನಿ AI ಶಾಪಿಂಗ್ ಸಲಹೆಗಾರ',
      voiceSpeakPrompt: 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ...',
      voiceListening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ...',
      voicePlaceholder: 'ಪ್ರಶ್ನೆ ಕೇಳಿ...',
      send: 'ಕಳುಹಿಸು'
    },
    'ml-IN': {
      title: 'ഉപഭോക്തൃ ഡാഷ്ബോർഡ്',
      subtitle: 'നിങ്ങളുടെ ഓർഡർ വിവരങ്ങളും ചരിത്രവും പരിശോധിക്കുക',
      myPurchaseHistory: 'എന്റെ ഓർഡർ ഹിസ്റ്ററി',
      noOrders: 'ഓർഡറുകൾ ലഭ്യമല്ല.',
      goShopping: 'ഷോപ്പിംഗ് ചെയ്യുക',
      orderId: 'ഓർഡർ ഐഡി',
      farmer: 'കർഷകൻ',
      totalValue: 'ആകെ തുക',
      trackRoute: '📍 റൂട്ട് കാണുക',
      rateFarmer: '⭐ കർഷകനെ വിലയിരുത്തുക',
      cancelled: 'റദ്ദാക്കി',
      reviewTitle: 'കർഷകനെ വിലയിരുത്തുക',
      selectRating: 'റേറ്റിംഗ് തിരഞ്ഞെടുക്കുക (1 മുതൽ 5 നക്ഷത്രങ്ങൾ)',
      comments: 'അഭിപ്രായങ്ങൾ',
      commentPlaceholder: 'ഗുണനിലവാരത്തെക്കുറിച്ചും വിതരണത്തെക്കുറിച്ചും പറയുക...',
      close: 'അടയ്ക്കുക',
      submitReview: 'സമർപ്പിക്കുക',
      voiceAssistantTitle: '🎙️ വോയ്സ് AI ഷോപ്പിംഗ് സഹായി',
      voiceSpeakPrompt: 'സംസാരിക്കാൻ മൈക്ക് അമർത്തുക...',
      voiceListening: 'ശ്രദ്ധിക്കുന്നു...',
      voicePlaceholder: 'ചോദ്യം ചോദിക്കുക...',
      send: 'അയക്കുക'
    },
    'en-US': {
      title: 'Consumer Dashboard',
      subtitle: 'View and manage your purchase orders history',
      myPurchaseHistory: 'My Purchase History',
      noOrders: 'No orders placed yet.',
      goShopping: 'Go Shopping',
      orderId: 'Order ID',
      farmer: 'FARMER',
      totalValue: 'TOTAL VALUE',
      trackRoute: '📍 Track Route',
      rateFarmer: '⭐ Rate Farmer',
      cancelled: 'Cancelled',
      reviewTitle: 'Review Farmer',
      selectRating: 'Select Rating (1 to 5 Stars)',
      comments: 'Comments',
      commentPlaceholder: 'Tell other consumers about the quality, freshness, and delivery service...',
      close: 'Close',
      submitReview: 'Submit Review',
      voiceAssistantTitle: '🎙️ Voice AI Shopping Advisor',
      voiceSpeakPrompt: 'Click microphone to speak...',
      voiceListening: 'Listening...',
      voicePlaceholder: 'Ask a shopping question...',
      send: 'Send'
    }
  };

  const t = (key) => {
    const lang = guideLang || 'en-US';
    return langTranslations[lang]?.[key] || langTranslations['en-US'][key];
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/orders/consumer');
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Onboarding effect
  useEffect(() => {
    const lang = localStorage.getItem('consumer_lang') || user?.language;
    if (!lang) {
      setShowOnboardingModal(true);
      const timer = setTimeout(() => {
        playSequentialWelcome();
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setGuideLang(lang);
      if (!localStorage.getItem('consumer_lang')) {
        localStorage.setItem('consumer_lang', lang);
      }
    }
  }, [user]);

  // Clean voices on unmount
  useEffect(() => {
    fetchHistory();
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleOpenReviewModal = (orderId) => {
    setSelectedOrderId(orderId);
    setRating(5);
    setComment('');
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/reviews', {
        orderId: selectedOrderId,
        rating,
        comment
      });
      setShowReviewModal(false);
      alert("Review submitted successfully! Recalculated farmer rating.");
    } catch (err) {
      console.error(err);
      alert("Failed to submit review");
    }
  };

  if (loading) return <div className="text-center py-5">Loading orders history...</div>;

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row mb-4 align-items-center">
        <div className="col">
          <h1 className="fw-bold text-success mb-2">{t('title')}</h1>
          <p className="text-muted mb-0">{t('subtitle')}</p>
        </div>
      </div>

      {/* Multilingual Voice Guide Widget */}
      <div className="card border-0 p-4 shadow-sm text-white rounded-4 mb-4" style={{
        background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)'
      }}>
        <div className="row align-items-center g-3">
          <div className="col-md-7 col-lg-8">
            <h4 className="fw-bold mb-2">🔊 Audio Assistant Guide / ஒலி வழிகாட்டி / आवाज़ गाइड</h4>
            <p className="mb-0 text-light opacity-90 small">
              Need help using this page? Select your language and click play to hear step-by-step instructions.
            </p>
          </div>
          <div className="col-md-5 col-lg-4 text-md-end">
            <div className="d-flex flex-wrap gap-2 justify-content-md-end align-items-center">
              <select 
                className="form-select form-select-sm rounded-pill w-auto text-success fw-bold border-0 px-3" 
                value={guideLang} 
                onChange={(e) => handleGuideLangChange(e.target.value)}
                style={{ height: '38px' }}
              >
                <option value="ta-IN">Tamil (தமிழ்)</option>
                <option value="hi-IN">Hindi (हिंदी)</option>
                <option value="te-IN">Telugu (తెలుగు)</option>
                <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
                <option value="ml-IN">Malayalam (മലയാളം)</option>
                <option value="en-US">English</option>
              </select>
              
              {isPlayingGuide ? (
                <button className="btn btn-danger rounded-pill px-4 fw-bold shadow-sm d-flex align-items-center gap-2" onClick={stopOnboardingGuide} style={{ height: '38px' }}>
                  <span className="spinner-grow spinner-grow-sm" role="status" aria-hidden="true"></span>
                  Stop Guide
                </button>
              ) : (
                <button className="btn btn-light text-success rounded-pill px-4 fw-bold shadow-sm" onClick={playOnboardingGuide} style={{ height: '38px' }}>
                  🔊 Play Guide
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Left Column: Purchase Orders List */}
        <div className="col-lg-8">
          <div className="card border-0 p-4 shadow-sm bg-white rounded-4 h-100">
            <h4 className="fw-bold mb-4 text-success">{t('myPurchaseHistory')}</h4>

            {orders.length === 0 ? (
              <div className="text-center py-5 text-muted my-auto">
                <span className="fs-1 d-block mb-2">📦</span>
                <p>{t('noOrders')}</p>
                <Link to="/marketplace" className="btn btn-sm btn-success rounded-pill px-3 fw-bold">{t('goShopping')}</Link>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {orders.map(o => (
                  <div key={o.id} className="card p-3 border-0 bg-light rounded shadow-sm">
                    <div className="row g-3 align-items-center">
                      <div className="col-md-3">
                        <strong className="text-dark d-block">{t('orderId')}: #{o.id}</strong>
                        <span className="small text-muted">{new Date(o.createdAt).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="col-md-3">
                        <span className="small text-muted d-block">{t('farmer')}</span>
                        <strong className="small text-success">{o.farmer.name}</strong>
                      </div>

                      <div className="col-md-2">
                        <span className="small text-muted d-block">{t('totalValue')}</span>
                        <strong className="small">₹{o.totalAmount}</strong>
                      </div>

                      <div className="col-md-2">
                        <span className={`badge py-2 px-3 w-100 ${
                          o.status === 'DELIVERED' ? 'bg-success' :
                          o.status === 'CANCELLED' ? 'bg-danger' : 'bg-warning'
                        }`}>
                          {o.status}
                        </span>
                      </div>

                      <div className="col-md-2 d-flex flex-column gap-2 text-end">
                        {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' ? (
                          <Link to={`/orders/tracking/${o.id}`} className="btn btn-sm btn-success rounded-pill w-100 fw-bold">
                            {t('trackRoute')}
                          </Link>
                        ) : o.status === 'DELIVERED' ? (
                          <button className="btn btn-sm btn-outline-success rounded-pill w-100 fw-bold" onClick={() => handleOpenReviewModal(o.id)}>
                            {t('rateFarmer')}
                          </button>
                        ) : (
                          <button className="btn btn-sm btn-outline-secondary rounded-pill w-100" disabled>{t('cancelled')}</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Voice AI Assistant Card */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 bg-white rounded-4 sticky-top" style={{ top: '90px', zIndex: 10 }}>
            <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
              <h5 className="fw-bold m-0 text-success">{t('voiceAssistantTitle')}</h5>
              <span className="badge bg-success bg-opacity-10 text-success fw-bold small">AI Advisor</span>
            </div>

            {/* Chat viewport */}
            <div className="border rounded-4 p-3 mb-3 bg-light d-flex flex-column gap-2 overflow-y-auto" style={{ height: '350px' }}>
              {chatMessages.map((msg, i) => (
                <div key={i} className={`d-flex ${msg.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                  <div className={`p-2 px-3 rounded shadow-sm small ${
                    msg.role === 'user' ? 'bg-success text-white' : 'bg-white text-dark border'
                  }`} style={{ maxWidth: '85%', borderRadius: '15px' }}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="d-flex justify-content-start">
                  <div className="p-2 px-3 rounded bg-white text-muted border small">
                    <span className="spinner-border spinner-border-sm me-2"></span>AI...
                  </div>
                </div>
              )}
            </div>

            {speechError && <div className="alert alert-danger py-2 small mb-2">{speechError}</div>}

            {/* Chat action bar */}
            <form onSubmit={handleChatSubmit} className="d-flex gap-2">
              <button 
                type="button" 
                className={`btn rounded-circle p-2 d-flex align-items-center justify-content-center ${isListening ? 'btn-danger animate-pulse' : 'btn-outline-success'}`} 
                onClick={handleVoiceInput} 
                title={t('voiceSpeakPrompt')}
                style={{ width: '42px', height: '42px' }}
              >
                {isListening ? <i className="bi bi-mic-mute-fill"></i> : <i className="bi bi-mic-fill fs-5"></i>}
              </button>
              <input 
                type="text" 
                className="form-control rounded-pill px-3 text-sm" 
                placeholder={isListening ? t('voiceListening') : t('voicePlaceholder')} 
                value={chatInput} 
                onChange={(e) => setChatInput(e.target.value)} 
                disabled={isListening} 
                style={{ fontSize: '13px' }}
              />
              <button type="submit" className="btn btn-success rounded-pill px-3 fw-bold" disabled={chatLoading || isListening} style={{ fontSize: '13px' }}>
                {t('send')}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <form onSubmit={handleReviewSubmit}>
                <div className="modal-header bg-success text-white">
                  <h5 className="modal-title fw-bold">{t('reviewTitle')}</h5>
                  <button type="button" className="btn-close btn-close-white" onClick={() => setShowReviewModal(false)}></button>
                </div>
                <div className="modal-body p-4 bg-light">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">{t('selectRating')}</label>
                    <select className="form-select" value={rating} onChange={(e) => setRating(parseInt(e.target.value))}>
                      <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
                      <option value="4">⭐⭐⭐⭐ (4 - Very Good)</option>
                      <option value="3">⭐⭐⭐ (3 - Average)</option>
                      <option value="2">⭐⭐ (2 - Poor)</option>
                      <option value="1">⭐ (1 - Terrible)</option>
                    </select>
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-bold">{t('comments')}</label>
                    <textarea className="form-control" rows="3" placeholder={t('commentPlaceholder')} value={comment} onChange={(e) => setComment(e.target.value)} required></textarea>
                  </div>
                </div>
                <div className="modal-footer border-0 p-3 bg-white">
                  <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setShowReviewModal(false)}>{t('close')}</button>
                  <button type="submit" className="btn btn-success rounded-pill px-4 fw-bold">{t('submitReview')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Sequential Language Onboarding Modal */}
      {showOnboardingModal && (
        <div className="modal show d-block animate-fade-in" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1100 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
              <div className="bg-success text-white p-4 text-center">
                <span className="fs-1">🛒</span>
                <h3 className="fw-bold mt-2">Welcome to Farmfinity / ஃபார்ம்ஃபினிட்டிக்கு வரவேற்கிறோம்</h3>
                <p className="mb-0 text-light opacity-90">Please choose your language / உங்களது மொழியைத் தேர்ந்தெடுக்கவும் / अपनी भाषा चुनें</p>
              </div>
              <div className="modal-body p-5 bg-light">
                <div className="text-center mb-4">
                  <button className="btn btn-success rounded-pill px-4 fw-bold shadow-sm d-inline-flex align-items-center gap-2" onClick={playSequentialWelcome}>
                    🔊 Tap to Hear Voice Greetings / ஆடியோவைக் கேட்க தட்டவும் / ऑडियो सुनें
                  </button>
                </div>
                
                <div className="row g-3 justify-content-center">
                  <div className="col-sm-6 col-md-4">
                    <button className="btn btn-success w-100 py-3 rounded-3 fw-bold fs-5 shadow-sm d-flex flex-column align-items-center" onClick={() => handleSelectLanguage('ta-IN')}>
                      <span>தமிழ்</span>
                      <span className="small opacity-80" style={{ fontSize: '12px' }}>Tamil (Green)</span>
                    </button>
                  </div>
                  <div className="col-sm-6 col-md-4">
                    <button className="btn btn-primary w-100 py-3 rounded-3 fw-bold fs-5 shadow-sm d-flex flex-column align-items-center" onClick={() => handleSelectLanguage('hi-IN')} style={{ backgroundColor: '#0d6efd', borderColor: '#0d6efd' }}>
                      <span>हिंदी</span>
                      <span className="small opacity-80" style={{ fontSize: '12px' }}>Hindi (Blue)</span>
                    </button>
                  </div>
                  <div className="col-sm-6 col-md-4">
                    <button className="btn btn-info w-100 py-3 rounded-3 fw-bold text-white fs-5 shadow-sm d-flex flex-column align-items-center" onClick={() => handleSelectLanguage('te-IN')} style={{ backgroundColor: '#0dcaf0', borderColor: '#0dcaf0' }}>
                      <span>తెలుగు</span>
                      <span className="small opacity-80" style={{ fontSize: '12px' }}>Telugu (Light Blue)</span>
                    </button>
                  </div>
                  <div className="col-sm-6 col-md-4">
                    <button className="btn btn-warning w-100 py-3 rounded-3 fw-bold text-white fs-5 shadow-sm d-flex flex-column align-items-center" onClick={() => handleSelectLanguage('kn-IN')} style={{ backgroundColor: '#ffc107', borderColor: '#ffc107' }}>
                      <span>ಕನ್ನಡ</span>
                      <span className="small opacity-80" style={{ fontSize: '12px' }}>Kannada (Yellow)</span>
                    </button>
                  </div>
                  <div className="col-sm-6 col-md-4">
                    <button className="btn btn-danger w-100 py-3 rounded-3 fw-bold fs-5 shadow-sm d-flex flex-column align-items-center" onClick={() => handleSelectLanguage('ml-IN')} style={{ backgroundColor: '#dc3545', borderColor: '#dc3545' }}>
                      <span>മലയാളം</span>
                      <span className="small opacity-80" style={{ fontSize: '12px' }}>Malayalam (Red)</span>
                    </button>
                  </div>
                  <div className="col-sm-6 col-md-4">
                    <button className="btn btn-secondary w-100 py-3 rounded-3 fw-bold fs-5 shadow-sm d-flex flex-column align-items-center" onClick={() => handleSelectLanguage('en-US')}>
                      <span>English</span>
                      <span className="small opacity-80" style={{ fontSize: '12px' }}>English (Grey)</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
