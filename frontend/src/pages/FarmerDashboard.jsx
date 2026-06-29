import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function FarmerDashboard() {
  const { user, updateProfile } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  
  // Product Form states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('VEGETABLES');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [unit, setUnit] = useState('kg');
  const [stockQuantity, setStockQuantity] = useState('');
  const [imageFiles, setImageFiles] = useState(null);

  const [guideLang, setGuideLang] = useState('ta-IN'); // Default to Tamil
  const [isPlayingGuide, setIsPlayingGuide] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);

  // Chatbot states
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: 'Hello! I am your Voice AI Farming Assistant. Click the microphone button and talk to me in your native language!' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');

  const onboardingScripts = {
    'ta-IN': "வணக்கம்! ஃபார்ம்ஃபினிட்டி விவசாயி பக்கத்திற்கு உங்களை வரவேற்கிறோம். இது உங்கள் விளைபொருட்களை விற்க உதவும் ஒரு எளிய செயலி ஆகும். புதிய விளைபொருளை விற்பனைக்குச் சேர்க்க, மேலே உள்ள 'விளைபொருளைச் சேர்' என்ற பச்சை நிற பொத்தானை அழுத்தவும். அதன் பிறகு பயிரின் பெயர், விலை மற்றும் இருப்பு அளவை குறிப்பிடவும். உங்களது விற்பனை வருமானம் மற்றும் ஆர்டர்களை இந்த பக்கத்திலேயே நீங்கள் எளிதாக பார்த்துக் கொள்ளலாம்.",
    'hi-IN': "नमस्कार! फार्मफिनिटी किसान कंसोल में स्वागत है। यह आपकी फसल को सीधे बेचने में मदद करने वाला एक आसान ऐप है। नया उत्पाद बेचने के लिए, ऊपर दिए गए हरे रंग के 'Add Product' बटन पर क्लिक करें। इसके बाद अपनी फसल का नाम, कीमत और उपलब्ध मात्रा भरें। आप अपनी कुल कमाई और ग्राहकों के ऑर्डर इसी पेज पर देख सकते हैं।",
    'te-IN': "నమస్కారం! ఫార్మ్‌ఫినిటీ రైతు పేజీకి స్వాగతం. ఇక్కడ మీరు మీ ఉత్పత్తులను నేరుగా విక్రయించవచ్చు. కొత్త పంటను జోడించడానికి పైన ఉన్న 'Add Product' బటన్‌పై నొక్కండి. మీ అమ్మకాల వివరాలు మరియు ఆర్డర్ల వివరాలను ఇక్కడే చూడవచ్చు.",
    'kn-IN': "ನಮಸ್ಕಾರ! ಫಾರ್ಮ್‌ನಿಫಿಟಿ ರೈತ ಕನ್ಸೋಲ್‌ಗೆ ಸ್ವಾಗತ. ಇಲ್ಲಿ ನೀವು ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ನೇರವಾಗಿ ಮಾರಾಟ ಮಾಡಬಹುದು. ಹೊಸ ಬೆಳೆಯನ್ನು ಸೇರಿಸಲು ಮೇಲಿರುವ ಹಸಿರು 'Add Product' ಬಟನ್ ಒತ್ತಿ. ನಿಮ್ಮ ಹಣಗಳಿಕೆ ಮತ್ತು ಆರ್ಡರ್‌ಗಳನ್ನು ಇಲ್ಲಿ ನೋಡಿ.",
    'ml-IN': "നമസ്കാരം! ഫാംഫിനിറ്റി കർഷക കൺസോളിലേക്ക് സ്വാഗതം. നിങ്ങളുടെ വിളകൾ നേരിട്ട് വിൽക്കാൻ ഇത് സഹായിക്കും. പുതിയ ഉൽപ്പന്നം ചേർക്കാൻ മുകളിലുള്ള 'Add Product' ബട്ടൺ അമറ്റുക. നിങ്ങളുടെ വരുമാനവും ഓർഡറുകളും ഇവിടെ കാണാം.",
    'en-US': "Hello! Welcome to the Farmfinity Farmer Console. This app helps you sell your crops directly to consumers. To list a new product, click the green 'Add Product' button at the top of this page. You can easily view your total earnings, active listings, and incoming customer orders right here on this screen."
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
      if (localStorage.getItem('farmer_lang')) return;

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
    localStorage.setItem('farmer_lang', lang);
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
        'ta-IN': "மொழியைத் தேர்ந்தெடுத்ததற்கு நன்றி. இது உங்கள் கட்டுப்பாட்டு பலகையாகும். புதிய விளைபொருளை விற்பனைக்குச் சேர்க்க, பச்சை நிற பொத்தானை அழுத்தவும்.",
        'hi-IN': "भाषा चुनने के लिए धन्यवाद। यह आपका किसान पेज है। नया उत्पाद जोड़ने के लिए हरे बटन पर क्लिक करें।",
        'te-IN': "భాషను ఎంచుకున్నందుకు ధన్యవాదాలు. ఇది మీ రైతు పేజీ. కొత్త ఉత్పత్తిని జోడించడానికి ఆకుపచ్చ బటన్‌ను నొక్కండి.",
        'kn-IN': "ಭಾಷೆಯನ್ನು ಆರಿಸಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು. ಇದು ನಿಮ್ಮ ರೈತ ಪುಟ. ಹೊಸ ಉತ್ಪನ್ನ ಸೇರಿಸಲು ಹಸಿರು ಬಟನ್ ಒತ್ತಿ.",
        'ml-IN': "ഭാഷ തിരഞ്ഞെടുത്തതിന് നന്ദി. ഇത് നിങ്ങളുടെ കർഷക പേജാണ്. പുതിയ വിള ചേർക്കാൻ പച്ച ബട്ടൺ അമറ്റുക.",
        'en-US': "Thank you for selecting your language. This is your farmer console. To list a new crop, click the green button."
      };
      speakText(scripts[lang] || scripts['en-US'], lang);
    }, 500);
  };

  const handleGuideLangChange = (newLang) => {
    setGuideLang(newLang);
    localStorage.setItem('farmer_lang', newLang);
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

  // Onboarding effect
  useEffect(() => {
    const lang = localStorage.getItem('farmer_lang') || user?.language;
    if (!lang) {
      setShowOnboardingModal(true);
      const timer = setTimeout(() => {
        playSequentialWelcome();
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setGuideLang(lang);
      if (!localStorage.getItem('farmer_lang')) {
        localStorage.setItem('farmer_lang', lang);
      }
    }
  }, [user]);

  // Stop reading if they navigate away
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const langTranslations = {
    'ta-IN': {
      title: 'விவசாயி கட்டுப்பாட்டு பலகை',
      subtitle: 'உங்கள் விளைபொருட்களின் இருப்பை நிர்வகிக்கவும் மற்றும் வாடிக்கையாளர் ஆர்டர்களைக் கண்காணிக்கவும்',
      addProduct: '➕ விளைபொருளைச் சேர்',
      totalRevenue: 'மொத்த வருமானம்',
      pendingOrders: 'நிலுவையில் உள்ள ஆர்டர்கள்',
      activeProducts: 'விற்பனையில் உள்ள பொருட்கள்',
      myListings: 'என் விளைபொருள் பட்டியல்கள்',
      noProducts: 'விளைபொருட்கள் எதுவும் இல்லை. தொடங்க பொத்தானை அழுத்தவும்.',
      incomingOrders: 'வாடிக்கையாளர் ஆர்டர்கள்',
      noOrders: 'ஆர்டர்கள் எதுவும் இன்னும் வரவில்லை.',
      crop: 'விளைபொருள்',
      category: 'வகை',
      price: 'விலை',
      stock: 'இருப்பு அளவு',
      actions: 'செயல்கள்',
      buyer: 'வாங்குபவர்',
      address: 'முகவரி',
      totalValue: 'மொத்த மதிப்பு',
      updateStatus: 'ஆர்டர் நிலையை மாற்று',
      editTitle: 'விவரங்களை திருத்து',
      addTitle: 'புதிய விளைபொருள் சேர்',
      cropName: 'பயிரின் பெயர்',
      description: 'விளக்கம்',
      unitType: 'அளவீட்டு அலகு (எ.கா. kg, piece)',
      pricePerUnit: 'ஒரு அலகின் விலை (₹)',
      stockAvailable: 'இருப்பு அளவு',
      uploadPhotos: 'புகைப்படங்களை பதிவேற்றவும் (விருப்பத்தேர்வு)',
      close: 'மூடு',
      save: 'சேமிக்க',
      statusChangeErr: 'ஆர்டர் நிலையை மாற்றுவதில் பிழை',
      saveErr: 'சேமிப்பதில் பிழை',
      deleteConfirm: 'இதை நீக்க வேண்டுமா?',
      voiceAssistantTitle: '🎙️ குரல் AI விவசாய ஆலோசகர்',
      voiceSpeakPrompt: 'பேசுவதற்கு மைக் பொத்தானை அழுத்தவும்...',
      voiceListening: 'கேட்டுக் கொண்டிருக்கிறது...',
      voicePlaceholder: 'கேள்வி கேட்கவும்...',
      send: 'அனுப்பு'
    },
    'hi-IN': {
      title: 'किसान कंसोल',
      subtitle: 'अपने स्टॉक का प्रबंधन करें और ग्राहकों के ऑर्डर ट्रैक करें',
      addProduct: '➕ उत्पाद जोड़ें',
      totalRevenue: 'कुल राजस्व',
      pendingOrders: 'लंबित ऑर्डर',
      activeProducts: 'सक्रिय उत्पाद',
      myListings: 'मेरे उत्पाद की सूची',
      noProducts: 'कोई उत्पाद नहीं मिला। शुरू करने के लिए उत्पाद जोड़ें पर क्लिक करें।',
      incomingOrders: 'ग्राहकों के नए ऑर्डर',
      noOrders: 'अभी तक कोई ऑर्डर प्राप्त नहीं हुआ है।',
      crop: 'फसल',
      category: 'श्रेणी',
      price: 'कीमत',
      stock: 'स्टॉक',
      actions: 'कार्रवाई',
      buyer: 'खरीददार',
      address: 'पता',
      totalValue: 'कुल मूल्य',
      updateStatus: 'ऑर्डर स्थिति अपडेट करें',
      editTitle: 'विवरण संपादित करें',
      addTitle: 'नया उत्पाद जोड़ें',
      cropName: 'फसल / उत्पाद का नाम',
      description: 'विवरण',
      unitType: 'इकाई प्रकार (जैसे: kg, piece)',
      pricePerUnit: 'प्रति इकाई कीमत (₹)',
      stockAvailable: 'उपलब्ध स्टॉक',
      uploadPhotos: 'फ़ोटो अपलोड करें (वैकल्पिक)',
      close: 'बंद करें',
      save: 'सहेजें',
      statusChangeErr: 'ऑर्डर स्थिति बदलने में असमर्थ',
      saveErr: 'उत्पाद सहेजने में त्रुटि',
      deleteConfirm: 'क्या आप इस सूची को हटाना चाहते हैं?',
      voiceAssistantTitle: '🎙️ वॉयस AI कृषि सहायक',
      voiceSpeakPrompt: 'बोलने के लिए माइक बटन दबाएं...',
      voiceListening: 'सुन रहा है...',
      voicePlaceholder: 'प्रश्न पूछें...',
      send: 'भेजें'
    },
    'te-IN': {
      title: 'రైతు కన్సోల్',
      subtitle: 'మీ ఉత్పత్తుల నిల్వలను నిర్వహించండి మరియు వినియోగదారుల ఆర్డర్లను ట్రాక్ చేయండి',
      addProduct: '➕ ఉత్పత్తిని జోడించు',
      totalRevenue: 'మొತ್ತం ఆదాయం',
      pendingOrders: 'పెండింగ్ ఆర్డర్లు',
      activeProducts: 'సక్రియ ఉత్పత్తులు',
      myListings: 'నా ఉత్పత్తుల జాబಿತా',
      noProducts: 'ఉற்பత్తులు లేవు. ఉత్పత్తిని జోడించు బటన్ నొక్కండి.',
      incomingOrders: 'కస్టమర్ల ఆర్డర్లు',
      noOrders: 'ఆర్డర్లు ఏవీ లేవు.',
      crop: 'పంట',
      category: 'ವರ್ಗ',
      price: 'ధర',
      stock: 'దాస్తాను',
      actions: 'చర్యలు',
      buyer: 'కొనుగోలుదారు',
      address: 'చిరునామా',
      totalValue: 'మొత్తం విలువ',
      updateStatus: 'ఆర్డర్ స్థితి అప్‌డేట్ చేయి',
      editTitle: 'వివరాలను సవరించు',
      addTitle: 'కొత్త ఉత్పత్తిని చేర్చు',
      cropName: 'పంట పేరు',
      description: 'వివరణ',
      unitType: 'కొలత యూనిట్ (e.g. kg, piece)',
      pricePerUnit: 'యూనిట్ ధర (₹)',
      stockAvailable: 'లభ్యత నిల్వ',
      uploadPhotos: 'ఫోటోలు అప్‌లోడ్ చేయి (ఐచ్ఛికం)',
      close: 'మూసివేయి',
      save: 'సేవ్ చేయి',
      statusChangeErr: 'స్థితి అప్‌డేట్ చేయడంలో లోపం',
      saveErr: 'సేవ్ చేయడంలో లోపం',
      deleteConfirm: 'తొಲగించాలనుకుంటున్నారా?',
      voiceAssistantTitle: '🎙️ వాయిస్ AI వ్యవసాయ సలహాదారు',
      voiceSpeakPrompt: 'మాట్లాడటానికి మైక్ నొక్కండి...',
      voiceListening: 'వింటోంది...',
      voicePlaceholder: 'ప్రశ్న అడగండి...',
      send: 'పంపించు'
    },
    'kn-IN': {
      title: 'ರೈತ ಕನ್ಸೋಲ್',
      subtitle: 'ನಿಮ್ಮ ಉತ್ಪನ್ನಗಳ ದಾಸ್ತಾನು ಮತ್ತು ಗ್ರಾಹಕರ ಆರ್ಡರ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಿ',
      addProduct: '➕ ಉತ್ಪನ್ನವನ್ನು ಸೇರಿಸಿ',
      totalRevenue: 'ಒಟ್ಟು ಆದಾಯ',
      pendingOrders: 'ಬಾಕಿ ಇರುವ ಆರ್ಡರ್‌ಗಳು',
      activeProducts: 'ಸಕ್ರಿಯ ಉತ್ಪನ್ನಗಳು',
      myListings: 'ನನ್ನ ಉತ್ಪನ್ನಗಳ ಪಟ್ಟಿ',
      noProducts: 'ಉನ್ನಗಳು ಇಲ್ಲ. ಉತ್ಪನ್ನವನ್ನು ಸೇರಿಸಿ ಬಟನ್ ಒತ್ತಿ.',
      incomingOrders: 'ಗ್ರಾಹಕರ ಆರ್ಡರ್‌ಗಳು',
      noOrders: 'ಯಾವುದೇ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ.',
      crop: 'ಬೆಳೆ',
      category: 'ವರ್ಗ',
      price: 'ಬೆಲೆ',
      stock: 'ದಾಸ್ತಾನು',
      actions: 'ಕ್ರಮಗಳು',
      buyer: 'ಖರೀದಿದಾರ',
      address: 'ವಿಳಾಸ',
      totalValue: 'ಒಟ್ಟು ಮೌಲ್ಯ',
      updateStatus: 'ಆರ್ಡರ್ ಸ್ಥಿತಿ ನವೀಕರಿಸಿ',
      editTitle: 'ವಿವರಗಳನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ',
      addTitle: 'ಹೊಸ ಉತ್ಪನ್ನ ಸೇರಿಸಿ',
      cropName: 'ಬೆಳೆ ಹೆಸರು',
      description: 'ವಿವರಣೆ',
      unitType: 'ಪ್ರಮಾಣದ ಘಟಕ (ಉದಾ: kg, piece)',
      pricePerUnit: 'ಘಟಕದ ಬೆಲೆ (₹)',
      stockAvailable: 'ಲಭ್ಯವಿರುವ ದಾಸ್ತಾನು',
      uploadPhotos: 'ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಐಚ್ಛಿಕ)',
      close: 'ಮುಚ್ಚಿ',
      save: 'ಉಳಿಸಿ',
      statusChangeErr: 'ಆರ್ಡರ್ ಸ್ಥಿತಿ ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ',
      saveErr: 'ಉತ್ಪನ್ನ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ',
      deleteConfirm: 'ಖಚಿತವಾಗಿ ಅಳಿಸಬೇಕೆ?',
      voiceAssistantTitle: '🎙️ ಧ್ವನಿ AI ಕೃಷಿ ಸಲಹೆಗಾರ',
      voiceSpeakPrompt: 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ...',
      voiceListening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ...',
      voicePlaceholder: 'ಪ್ರಶ್ನೆ ಕೇಳಿ...',
      send: 'ಕಳುಹಿಸು'
    },
    'ml-IN': {
      title: 'കർഷക കൺസോൾ',
      subtitle: 'നിങ്ങളുടെ ഉൽപ്പന്നങ്ങളുടെ സ്റ്റോക്കും ഉപഭോക്താക്കളുടെ ഓർഡറുകളും നിയന്ത്രിക്കുക',
      addProduct: '➕ ഉൽപ്പന്നം ചേർക്കുക',
      totalRevenue: 'ആകെ വരുമാനം',
      pendingOrders: 'തീർപ്പാക്കാനുള്ള ഓർഡറുകൾ',
      activeProducts: 'സജീവ ഉൽപ്പന്നങ്ങൾ',
      myListings: 'എന്റെ ഉൽപ്പന്നങ്ങളുടെ പട്ടിക',
      noProducts: 'ഉൽപ്പന്നങ്ങൾ ലഭ്യമല്ല. ഉൽപ്പന്നം ചേർക്കുക ക്ലിക്ക് ചെയ്യുക.',
      incomingOrders: 'ലഭിച്ച ഓർഡറുകൾ',
      noOrders: 'ഓർഡറുകൾ ഒന്നും ലഭിച്ചിട്ടില്ല.',
      crop: 'വിള',
      category: 'വിഭാഗം',
      price: 'വില',
      stock: 'സ്റ്റോക്ക്',
      actions: 'നടപടികൾ',
      buyer: 'വാങ്ങുന്നയാൾ',
      address: 'മേൽവിലാസം',
      totalValue: 'ആകെ തുക',
      updateStatus: 'ഓർഡർ നില മാറ്റുക',
      editTitle: 'വിവരങ്ങൾ തിരുത്തുക',
      addTitle: 'പുതിയ ഉൽപ്പന്നം ചേർക്കുക',
      cropName: 'വിളയുടെ പേര്',
      description: 'വിവരണം',
      unitType: 'യൂണിറ്റ് ടൈപ്പ് (ഉദാ: kg, piece)',
      pricePerUnit: 'യൂണിറ്റ് വില (₹)',
      stockAvailable: 'ലഭ്യമായ സ്റ്റോക്ക്',
      uploadPhotos: 'ഫോട്ടോകൾ അപ്‌ലോഡ് ചെയ്യുക (ഓപ്ഷണൽ)',
      close: 'അടയ്ക്കുക',
      save: 'സൂക്ഷിക്കുക',
      statusChangeErr: 'ഓർഡർ നില മാറ്റാൻ കഴിഞ്ഞില്ല',
      saveErr: 'ഉൽപ്പന്നം സൂക്ഷിക്കാൻ കഴിഞ്ഞില്ല',
      deleteConfirm: 'ഇത് ഒഴിവാക്കണമെന്നുറപ്പാണോ?',
      voiceAssistantTitle: '🎙️ വോയ്സ് AI കൃഷി സഹായി',
      voiceSpeakPrompt: 'സംസാരിക്കാൻ മൈക്ക് അമർത്തുക...',
      voiceListening: 'ശ്രദ്ധിക്കുന്നു...',
      voicePlaceholder: 'ചോദ്യം ചോദിക്കുക...',
      send: 'അയക്കുക'
    },
    'en-US': {
      title: 'Farmer Console',
      subtitle: 'Manage your inventory products and track customer orders',
      addProduct: '➕ Add Product',
      totalRevenue: 'TOTAL REVENUE (DELIVERED)',
      pendingOrders: 'PENDING ORDERS',
      activeProducts: 'ACTIVE PRODUCTS',
      myListings: 'My Product Listings',
      noProducts: 'No products published. Click Add Product to start.',
      incomingOrders: 'Incoming Customer Orders',
      noOrders: 'No orders received from consumers yet.',
      crop: 'Crop',
      category: 'Category',
      price: 'Price',
      stock: 'Stock',
      actions: 'Actions',
      buyer: 'Buyer',
      address: 'Address',
      totalValue: 'Total Value',
      updateStatus: 'Update status',
      editTitle: 'Edit Listing Details',
      addTitle: 'Add New Produce Listing',
      cropName: 'Crop / Product Name',
      description: 'Description',
      unitType: 'Unit Type (e.g. kg, piece)',
      pricePerUnit: 'Price (₹) per Unit',
      stockAvailable: 'Stock Available',
      uploadPhotos: 'Upload Photos (Optional)',
      close: 'Close',
      save: 'Save Listing',
      statusChangeErr: 'Error updating order fulfillment status',
      saveErr: 'Error saving product listing details',
      deleteConfirm: 'Are you sure you want to delete this listing?',
      voiceAssistantTitle: '🎙️ Voice AI Farming Advisor',
      voiceSpeakPrompt: 'Click microphone to speak...',
      voiceListening: 'Listening...',
      voicePlaceholder: 'Ask a farming question...',
      send: 'Send'
    }
  };

  const t = (key) => {
    const lang = guideLang || 'en-US';
    return langTranslations[lang]?.[key] || langTranslations['en-US'][key];
  };

  const fetchFarmerData = async () => {
    try {
      const prodRes = await axios.get('/products/farmer');
      setProducts(prodRes.data);

      const orderRes = await axios.get('/orders/farmer');
      setOrders(orderRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFarmerData();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setCategory('VEGETABLES');
    setPricePerUnit('');
    setUnit('kg');
    setStockQuantity('');
    setImageFiles(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (p) => {
    setEditingProduct(p);
    setName(p.name);
    setDescription(p.description);
    setCategory(p.category);
    setPricePerUnit(p.pricePerUnit);
    setUnit(p.unit);
    setStockQuantity(p.stockQuantity);
    setImageFiles(null);
    setShowFormModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("pricePerUnit", pricePerUnit);
    formData.append("unit", unit);
    formData.append("stockQuantity", stockQuantity);

    if (imageFiles) {
      for (let i = 0; i < imageFiles.length; i++) {
        formData.append("files", imageFiles[i]);
      }
    }

    try {
      if (editingProduct) {
        await axios.put(`/products/${editingProduct.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setShowFormModal(false);
      fetchFarmerData();
    } catch (err) {
      console.error(err);
      alert("Error saving product listing details");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      try {
        await axios.delete(`/products/${id}`);
        fetchFarmerData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`/orders/${orderId}/status?status=${newStatus}`);
      fetchFarmerData();
    } catch (err) {
      console.error(err);
      alert("Error updating order fulfillment status");
    }
  };

  // Analytics helper variables
  const activeListingsCount = products.length;
  const pendingOrdersCount = orders.filter(o => o.status === 'PENDING').length;
  const totalRevenue = orders
    .filter(o => o.status === 'DELIVERED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row mb-4 align-items-center">
        <div className="col">
          <h1 className="fw-bold m-0">{t('title')}</h1>
          <p className="text-muted">{t('subtitle')}</p>
        </div>
        <div className="col-auto">
          <button className="btn btn-success rounded-pill px-4 fw-bold" onClick={handleOpenCreateModal}>
            {t('addProduct')}
          </button>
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
              Illiterate or need help using this page? Select your language and click play to hear step-by-step instructions.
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
 
      {/* KPI Cards row */}
      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card glass-panel border-0 p-4 shadow-sm text-center">
            <h6 className="text-muted small fw-bold">{t('totalRevenue')}</h6>
            <h2 className="fw-bold text-success display-6">₹{totalRevenue.toFixed(2)}</h2>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card glass-panel border-0 p-4 shadow-sm text-center">
            <h6 className="text-muted small fw-bold">{t('pendingOrders')}</h6>
            <h2 className="fw-bold text-warning display-6">{pendingOrdersCount}</h2>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card glass-panel border-0 p-4 shadow-sm text-center">
            <h6 className="text-muted small fw-bold">{t('activeProducts')}</h6>
            <h2 className="fw-bold text-primary display-6">{activeListingsCount}</h2>
          </div>
        </div>
      </div>
 
      {/* Main Sections grid with split columns */}
      <div className="row g-4">
        {/* Left Column: Listings and Orders */}
        <div className="col-lg-8 d-flex flex-column gap-4">
          {/* Listings Card */}
          <div className="card border-0 p-4 shadow-sm bg-white rounded-4">
            <h4 className="fw-bold mb-4 text-success">{t('myListings')}</h4>
            {products.length === 0 ? (
              <div className="text-center py-5 text-muted">{t('noProducts')}</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>{t('crop')}</th>
                      <th>{t('category')}</th>
                      <th>{t('price')}</th>
                      <th>{t('stock')}</th>
                      <th className="text-end">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id}>
                        <td><strong>{p.name}</strong></td>
                        <td><span className="badge bg-success">{p.category}</span></td>
                        <td>₹{p.pricePerUnit}/{p.unit}</td>
                        <td>{p.stockQuantity} {p.unit}</td>
                        <td className="text-end">
                          <button className="btn btn-sm btn-outline-primary me-2 border-0" onClick={() => handleOpenEditModal(p)}><i className="bi bi-pencil-square"></i></button>
                          <button className="btn btn-sm btn-outline-danger border-0" onClick={() => handleDeleteProduct(p.id)}><i className="bi bi-trash3-fill"></i></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Orders Card */}
          <div className="card border-0 p-4 shadow-sm bg-white rounded-4">
            <h4 className="fw-bold mb-4 text-success">{t('incomingOrders')}</h4>
            {orders.length === 0 ? (
              <div className="text-center py-5 text-muted">{t('noOrders')}</div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {orders.map(o => (
                  <div key={o.id} className="card p-3 border-0 bg-light rounded shadow-sm">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong className="text-dark small">Order #{o.id}</strong>
                      <span className={`badge ${o.status === 'PENDING' ? 'bg-warning' : o.status === 'DELIVERED' ? 'bg-success' : 'bg-primary'}`}>
                        {o.status}
                      </span>
                    </div>
 
                    <div className="small text-muted mb-2">
                      <div>{t('buyer')}: {o.consumer.name} ({o.consumer.phone})</div>
                      <div>{t('address')}: {o.deliveryAddress}</div>
                      <div>{t('totalValue')}: <strong className="text-success">₹{o.totalAmount}</strong></div>
                    </div>
 
                    {/* Status transition picker */}
                    <div className="d-flex align-items-center gap-2">
                      <span className="small text-muted fw-bold">{t('updateStatus')}:</span>
                      <select 
                        className="form-select form-select-sm w-auto rounded-pill" 
                        value={o.status} 
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="ACCEPTED">ACCEPTED</option>
                        <option value="PACKED">PACKED</option>
                        <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Voice AI Farming Assistant Chatbot Card */}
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
 
      {/* Add/Edit Product Modal */}
      {showFormModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <form onSubmit={handleProductSubmit}>
                <div className="modal-header bg-success text-white">
                  <h5 className="modal-title fw-bold">{editingProduct ? t('editTitle') : t('addTitle')}</h5>
                  <button type="button" className="btn-close btn-close-white" onClick={() => setShowFormModal(false)}></button>
                </div>
                <div className="modal-body p-4 bg-light">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">{t('cropName')}</label>
                    <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">{t('description')}</label>
                    <textarea className="form-control" rows="2" value={description} onChange={(e) => setDescription(e.target.value)} required></textarea>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-bold">{t('category')}</label>
                      <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option>VEGETABLES</option>
                        <option>FRUITS</option>
                        <option>GRAINS</option>
                        <option>PULSES</option>
                        <option>DAIRY</option>
                        <option>ORGANIC</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-bold">{t('unitType')}</label>
                      <input type="text" className="form-control" placeholder="e.g. kg, piece" value={unit} onChange={(e) => setUnit(e.target.value)} required />
                    </div>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-bold">{t('pricePerUnit')}</label>
                      <input type="number" step="0.01" className="form-control" value={pricePerUnit} onChange={(e) => setPricePerUnit(e.target.value)} required />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-bold">{t('stockAvailable')}</label>
                      <input type="number" step="0.1" className="form-control" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} required />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">{t('uploadPhotos')}</label>
                    <input type="file" className="form-control" multiple accept="image/*" onChange={(e) => setImageFiles(e.target.files)} />
                  </div>
                </div>
                <div className="modal-footer border-0 p-3 bg-white">
                  <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setShowFormModal(false)}>{t('close')}</button>
                  <button type="submit" className="btn btn-success rounded-pill px-4 fw-bold">{t('save')}</button>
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
                <span className="fs-1">🌾</span>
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
