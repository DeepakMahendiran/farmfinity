import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function WalkthroughVideo() {
  const { language, changeLanguage } = useAuth();
  const [activeTab, setActiveTab] = useState('FARMER'); // 'FARMER' or 'CONSUMER'
  const [activeSlide, setActiveSlide] = useState(0);
  const [narratorEnabled, setNarratorEnabled] = useState(false);

  const languages = [
    { code: 'ta-IN', name: 'தமிழ் (Tamil)' },
    { code: 'hi-IN', name: 'हिंदी (Hindi)' },
    { code: 'te-IN', name: 'తెలుగు (Telugu)' },
    { code: 'kn-IN', name: 'ಕನ್ನಡ (Kannada)' },
    { code: 'ml-IN', name: 'മലയാളം (Malayalam)' },
    { code: 'en-US', name: 'English' }
  ];

  // Multilingual Slides Dictionary
  const slidesData = {
    'ta-IN': {
      FARMER: [
        {
          icon: "🔊",
          title: "ஒலி வழிகாட்டி",
          desc: "நீங்கள் முதல் முறை நுழையும்போது தமிழ், இந்தி உள்ளிட்ட 6 மொழிகளில் குரல் வழிகாட்டி உங்களை வரவேற்கும். இது எழுதப் படிக்கத் தெரியாத விவசாயிகளுக்கும் உதவும்."
        },
        {
          icon: "🌾",
          title: "விளைபொருளைச் சேர்",
          desc: "உங்கள் விளைபொருளின் பெயர், வகை, விலை மற்றும் இருப்பு அளவை எளிதாகக் குறிப்பிட்டு புகைப்படங்களை நேரடியாகப் பதிவேற்றலாம்."
        },
        {
          icon: "📦",
          title: "வாடிக்கையாளர் ஆர்டர்",
          desc: "நுகர்வோரின் புதிய ஆர்டர்களை உடனுக்குடன் பெற்று, அவற்றின் நிலையை மாற்றி உங்கள் விற்பனை மற்றும் வருமானத்தை அறியலாம்."
        },
        {
          icon: "🎙️",
          title: "குரல் AI விவசாய ஆலோசகர்",
          desc: "எங்களது அதிநவீன குரல் AI விவசாய ஆலோசகரிடம் உரம் மற்றும் பயிர்கள் பற்றி உங்கள் தாய்மொழியில் கேட்டு அறிந்துகொள்ளலாம்."
        }
      ],
      CONSUMER: [
        {
          icon: "📍",
          title: "அருகிலுள்ள பண்ணைகள்",
          desc: "உங்களுக்கு அருகிலுள்ள பண்ணைகளைக் கண்டறிந்து, தூரத்தைக் கணக்கிடு இடைத்தரகர்கள் இன்றி நேரடியாக வாங்கலாம்."
        },
        {
          icon: "🛒",
          title: "நேரடிச் சந்தை",
          desc: "பண்ணையில் விளைந்த காயறிகள், பழங்கள், தானியங்கள் போன்றவற்றை நேரடியாகப் பார்த்து உங்கள் வண்டியில் சேர்க்கலாம்."
        },
        {
          icon: "💳",
          title: "கட்டணம் & அரட்டை",
          desc: "பாதுகாப்பாக பணம் செலுத்தி உங்கள் ஆர்டர் குறித்து விவசாயிகளிடம் நேரடி செய்தி மற்றும் அரட்டை மூலம் பேசலாம்."
        },
        {
          icon: "🚚",
          title: "வழியைக் கண்காணிக்கவும்",
          desc: "விவசாயியின் பண்ணையிலிருந்து உங்கள் சமையலறை வரையிலான டெலிவரி வழியைக் வரைபடத்தில் கண்காணிக்கலாம்."
        }
      ]
    },
    'hi-IN': {
      FARMER: [
        {
          icon: "🔊",
          title: "आवाज़ गाइड",
          desc: "जब आप पहली बार लॉगिन करेंगे, तो आपको ६ भाषाओं में आवाज़ गाइड स्वागत करेगी जो ग्रामीण किसानों के लिए अत्यंत सहायक है।"
        },
        {
          icon: "🌾",
          title: "उत्पाद जोड़ें",
          desc: "अपनी फसल का नाम, श्रेणी, कीमत और स्टॉक मात्रा आसानी से तय करें और फसल की तस्वीरें अपलोड करें।"
        },
        {
          icon: "📦",
          title: "ग्राहक ऑर्डर",
          desc: "ग्राहकों से नए ऑर्डर प्राप्त करें, ऑर्डर की स्थिति को अपडेट करें और सीधे कमाई की स्थिति देखें।"
        },
        {
          icon: "🎙️",
          title: "कृषि AI सलाहकार",
          desc: "अपनी भाषा में सवाल पूछें या फसल की बीमारी का पत्तों से पता लगाएं। मिट्टी और खाद की सलाह लें।"
        }
      ],
      CONSUMER: [
        {
          icon: "📍",
          title: "आस-पास के फार्म",
          desc: "जीपीएस द्वारा अपने निकटतम खेतों का पता लगाएं और बिना किसी बिचौलिए के सीधे ताजी फसलें खरीदें।"
        },
        {
          icon: "🛒",
          title: "ताजा बाजार",
          desc: "खेत की ताजी सब्जियां, फल और अनाज ब्राउज़ करें और सीधे कार्ट में जोड़कर ऑर्डर करें।"
        },
        {
          icon: "💳",
          title: "भुगतान और चैट",
          desc: "सुरक्षित रूप से भुगतान करें और फसल की कीमत व डिलीवरी पर सीधे किसानों से चैट करें।"
        },
        {
          icon: "🚚",
          title: "मार्ग ट्रैकिंग",
          desc: "खेत से सीधे अपनी रसोई के दरवाजे तक डिलीवरी का मार्ग लाइव ट्रैक करें।"
        }
      ]
    },
    'te-IN': {
      FARMER: [
        {
          icon: "🔊",
          title: "ఆడియో గైడ్",
          desc: "మీరు మొదటిసారి లాగిన్ అయినప్పుడు తెలుగుతో సహా 6 భాషల్లో వాయిస్ గైడ్ స్వాగతం పలుకుతుంది, ఇది రైతులకు సులభంగా ఉంటుంది."
        },
        {
          icon: "🌾",
          title: "పంటను జోడించు",
          desc: "మీ పంట పేరు, వర్గం, ధర, నిల్వను సులభంగా సెట్ చేయండి మరియు పంట ఫోటోలను అప్‌లోడ్ చేయండి."
        },
        {
          icon: "📦",
          title: "కస్టమర్ ఆర్డర్లు",
          desc: "కొత్త ఆర్డర్లను స్వీకరించండి, ఆర్డర్ స్థితిని నవీకరించండి మరియు మీ అమ్మకాల వివరాలను ట్రాక్ చేయండి."
        },
        {
          icon: "🎙️",
          title: "వ్యవసాయ AI సలహాదారు",
          desc: "మీ పంటలకు సంబంధించిన ప్రశ్నలను అడగండి లేదా తెగుళ్లను గుర్తించడానికి ఫోటోలను అప్‌లోడ్ చేయండి."
        }
      ],
      CONSUMER: [
        {
          icon: "📍",
          title: "సమీప పొలాలు",
          desc: "మీ సమీపంలోని పొలాలను గుర్తించండి మరియు ఎటువంటి మధ్యవర్తులు లేకుండా నేరుగా పంటలను కొనుగోలు చేయండి."
        },
        {
          icon: "🛒",
          title: "పంటల మార్కెట్",
          desc: "పొలంలో పండిన కూరగాయలు, పండ్లు, ధాన్యాలను నేరుగా బ్రౌజ్ చేసి కార్ట్‌కు జోడించండి."
        },
        {
          icon: "💳",
          title: "సురక్షిత చెల్లింపు & చాట్",
          desc: "సురక్షితంగా బిల్ చెల్లించండి మరియు వివరాల కోసం రైతులతో నేరుగా చాట్ చేయండి."
        },
        {
          icon: "🚚",
          title: "లైవ్ రూట్ ట్రాకింగ్",
          desc: "పంట డెలివరీ రూట్‌ను పొలం నుండి నేరుగా మీ ఇంటి వరకు మ్యాప్‌లో ట్రాక్ చేయండి."
        }
      ]
    },
    'kn-IN': {
      FARMER: [
        {
          icon: "🔊",
          title: "ಧ್ವನಿ ಮಾರ್ಗದರ್ಶಿ",
          desc: "ನೀವು ಮೊದಲ ಬಾರಿಗೆ ಲಾಗಿನ್ ಆದಾಗ ಕನ್ನಡ ಸೇರಿದಂತೆ 6 ಭಾಷೆಗಳಲ್ಲಿ ಧ್ವನಿ ಮಾರ್ಗದರ್ಶಿ ನಿಮ್ಮನ್ನು ಸ್ವಾಗತಿಸುತ್ತದೆ."
        },
        {
          icon: "🌾",
          title: "ಉತ್ಪನ್ನವನ್ನು ಸೇರಿಸಿ",
          desc: "ನಿಮ್ಮ ಬೆಳೆ ಹೆಸರು, ವರ್ಗ, ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು ಸುಲಭವಾಗಿ ಹೊಂದಿಸಿ ಮತ್ತು ಬೆಳೆ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ."
        },
        {
          icon: "📦",
          title: "ಗ್ರಾಹಕರ ಆರ್ಡರ್‌ಗಳು",
          desc: "ಹೊಸ ಆರ್ಡರ್‌ಗಳನ್ನು ಸ್ವೀಕರಿಸಿ, ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ ಮತ್ತು ನಿಮ್ಮ ಒಟ್ಟು ಆದಾಯವನ್ನು ತಕ್ಷಣ ನೋಡಿ."
        },
        {
          icon: "🎙️",
          title: "ಕೃಷಿ AI ಸಲಹೆಗಾರ",
          desc: "ಬೆಳೆಗಳ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ ಮತ್ತು ಉಚಿತವಾಗಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಲು ಧ್ವನಿ ಬಳಸಿ ಕೇಳಿ."
        }
      ],
      CONSUMER: [
        {
          icon: "📍",
          title: "ಹತ್ತಿರದ ಜಮೀನುಗಳು",
          desc: "ಹತ್ತಿರದ ರೈತರಿಂದ ನೇರವಾಗಿ ತಾಜಾ ಬೆಳೆಗಳನ್ನು ಪಡೆದು ಯಾವುದೇ ಕಮಿಷನ್ ಇಲ್ಲದೆ ಖರೀದಿಸಿ."
        },
        {
          icon: "🛒",
          title: "ತಾಜಾ ಮಾರುಕಟ್ಟೆ",
          desc: "ನೈಸರ್ಗಿಕ ತರಕಾರಿಗಳು, ಹಣ್ಣುಗಳು, ಧಾನ್ಯಗಳನ್ನು ಬ್ರೌಜ್ ಮಾಡಿ ನಿಮ್ಮ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ."
        },
        {
          icon: "💳",
          title: "ಸುರಕ್ಷಿತ ಪಾವತಿ ಮತ್ತು ಚಾಟ್",
          desc: "ಸುಲಭವಾಗಿ ಪಾವತಿ ಮಾಡಿ ಹಾಗೂ ವಿವರಗಳಿಗಾಗಿ ರೈತರೊಂದಿಗೆ ನೇರವಾಗಿ ಚಾಟ್ ಮಾಡಿ."
        },
        {
          icon: "🚚",
          title: "ಲೈವ್ ರೂಟ್ ಟ್ರ್ಯಾಕಿಂಗ್",
          desc: "ಜಮೀನಿನಿಂದ ನಿಮ್ಮ ಮನೆ ಬಾಗಿಲಿಗೆ ಬರುವ ಡೆಲಿವರಿ ಹಾದಿಯನ್ನು ಮ್ಯಾಪ್‌ನಲ್ಲಿ ನೋಡಿ."
        }
      ]
    },
    'ml-IN': {
      FARMER: [
        {
          icon: "🔊",
          title: "ഓഡിയോ ഗൈഡ്",
          desc: "നിങ്ങൾ ആദ്യമായി ലോഗിൻ ചെയ്യുമ്പോൾ മലയാളം ഉൾപ്പെടെ 6 ഭാഷകളിൽ വോയ്സ് ഗൈഡ് നിങ്ങളെ സ്വാഗതം ചെയ്യും."
        },
        {
          icon: "🌾",
          title: "ഉൽപ്പന്നം ചേർക്കുക",
          desc: "നിങ്ങളുടെ വിളയുടെ പേര്, വിഭാഗം, വില, സ്റ്റോക്ക് എന്നിവ ക്രമീകരിച്ച് ഫോട്ടോകൾ ചേർക്കാം."
        },
        {
          icon: "📦",
          title: "ഓർഡറുകൾ കൈകാര്യം ചെയ്യുക",
          desc: "പുതിയ ഓർഡറുകൾ സ്വീകരിക്കുകയും ഓർഡർ സ്റ്റാറ്റസ് മാറ്റുകയും വരുമാനം നിരീക്ഷിക്കുകയും ചെയ്യുക."
        },
        {
          icon: "🎙️",
          title: "കൃഷി AI സഹായി",
          desc: "വിളകളുടെ രോഗങ്ങൾ കണ്ടെത്താനും ശാസ്ത്രീയ പരിചരണം ഉറപ്പാക്കാനും ശബ്ദത്തിലൂടെ ചോദിക്കാം."
        }
      ],
      CONSUMER: [
        {
          icon: "📍",
          title: "സമീപത്തെ ഫാമുകൾ",
          desc: "സമീപത്തെ കർഷകരെ കണ്ടെത്തുകയും വിളകൾ ഇടനിലക്കാരില്ലാതെ നേരിട്ട് വാങ്ങുകയും ചെയ്യാം."
        },
        {
          icon: "🛒",
          title: "വിളകളുടെ വിപണി",
          desc: "ജൈവ പച്ചക്കറികൾ, പഴങ്ങൾ, ധാന്യങ്ങൾ എന്നിവ നേരിട്ട് കണ്ട് തിരഞ്ഞെടുത്ത് കാർട്ടിലേക്ക് മാറ്റുക."
        },
        {
          icon: "💳",
          title: "പേയ്മെന്റും ചാറ്റും",
          desc: "ഓൺലൈനായി സുരക്ഷിതമായി തുക അടയ്ക്കുകയും കർഷകരുമായി നേരിട്ട് ചാറ്റ് ചെയ്യുകയും ചെയ്യാം."
        },
        {
          icon: "🚚",
          title: "റൂട്ട് ട്രാക്കിംഗ്",
          desc: "ഫാമിൽ നിന്നും നിങ്ങളുടെ അടുക്കളയിലേക്ക് വിളകൾ എത്തുന്ന വഴി തത്സമയം കാണാം."
        }
      ]
    },
    'en-US': {
      FARMER: [
        {
          icon: "🔊",
          title: "Regional Audio Welcome",
          desc: "Sequential voice guides greet you in 6 regional languages upon first login to assist rural farmers."
        },
        {
          icon: "🌾",
          title: "Publish Crop Listings",
          desc: "Easily set crop name, category, price, stock quantity, and upload crop photos directly."
        },
        {
          icon: "📦",
          title: "Fulfill Customer Orders",
          desc: "Receive incoming consumer orders, track status updates, and view your total earnings instantly."
        },
        {
          icon: "🎙️",
          title: "AI Crop & Soil Advisor",
          desc: "Ask queries or detect leaf diseases using our high-tech voice diagnostic tools."
        }
      ],
      CONSUMER: [
        {
          icon: "📍",
          title: "Proximity Geo-Discovery",
          desc: "Automatically discover nearest farms, calculate distance in km, and bypass middle-men fees."
        },
        {
          icon: "🛒",
          title: "Fresh Produce Marketplace",
          desc: "Browse farm-fresh organic vegetables, fruits, pulses, and add them directly to your shopping cart."
        },
        {
          icon: "💳",
          title: "Secure Checkout & Chat",
          desc: "Pay securely via simulated gateway and message farmers directly for order negotiations."
        },
        {
          icon: "🚚",
          title: "Live Route Tracking",
          desc: "Track live routes from the farmer's field straight to your kitchen door."
        }
      ]
    }
  };

  const currentLangSlides = slidesData[language] || slidesData['en-US'];
  const slides = activeTab === 'FARMER' ? currentLangSlides.FARMER : currentLangSlides.CONSUMER;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => {
        const nextSlide = prev + 1;
        if (nextSlide >= slides.length) {
          // Switch tab when reaching the end of the current guide
          setActiveTab((curr) => (curr === 'FARMER' ? 'CONSUMER' : 'FARMER'));
          return 0;
        }
        return nextSlide;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setActiveSlide(0);
  };

  const speakWelcome = (lang, forceActiveSlide = null) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      const welcomeScripts = {
        'ta-IN': "ஃபார்ம்ஃபினிட்டிக்கு உங்களை வரவேற்கிறோம். தயவுசெய்து உள்நுழைய அல்லது புதிய கணக்கை உருவாக்க உங்கள் விபரங்களை பூர்த்தி செய்யவும்.",
        'hi-IN': "फार्मफिनिटी में आपका स्वागत है। कृपया लॉगिन करें या पंजीकरण करने के लिए विवरण भरें।",
        'te-IN': "ఫార్మ్‌ఫినిటీకి స్వాగతం. దయచేసి లాగిన్ అవ్వండి లేదా రిజిస్టర్ చేసుకోండి.",
        'kn-IN': "ಫಾರ್ಮ್‌ನಿಫಿಟಿಗೆ ಸ್ವಾಗತ. ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ ಅಥವಾ ನೋಂದಾಯಿಸಿ.",
        'ml-IN': "ഫാംഫിനിറ്റിയിലേക്ക് സ്വാഗതം. ദയവായി ലോഗിൻ ചെയ്യുക അല്ലെങ്കിൽ രജിസ്റ്റർ ചെയ്യുക.",
        'en-US': "Welcome to Farmfinity. Please sign in to your account, or register to get started."
      };
      
      const slideIntroScripts = {
        'ta-IN': "தற்போதைய வழிமுறை: ",
        'hi-IN': "वर्तमान मार्गदर्शिका: ",
        'te-IN': "ప్రస్తుత గైడ్: ",
        'kn-IN': "ಪ್ರಸ್ತುತ ಮಾರ್ಗದರ್ಶಿ: ",
        'ml-IN': "നിലവിലെ ഗൈഡ്: ",
        'en-US': "Current feature guide: "
      };
      
      const welcomeText = welcomeScripts[lang] || welcomeScripts['en-US'];
      const introText = slideIntroScripts[lang] || slideIntroScripts['en-US'];
      
      const targetSlideIndex = forceActiveSlide !== null ? forceActiveSlide : activeSlide;
      let text = welcomeText;
      if (slides && slides[targetSlideIndex]) {
        text += " " + introText + slides[targetSlideIndex].title + ". " + slides[targetSlideIndex].desc;
      }
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.startsWith(lang.substring(0, 2)));
      if (voice) {
        utterance.voice = voice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleLangChange = (langCode) => {
    changeLanguage(langCode);
    speakWelcome(langCode);
  };

  const toggleNarrator = () => {
    const nextVal = !narratorEnabled;
    setNarratorEnabled(nextVal);
    if (nextVal) {
      speakWelcome(language);
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  // Speak welcome message in selected language on mount (with short delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      speakWelcome(language);
    }, 1000);
    return () => {
      clearTimeout(timer);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Continuous slide narrator effect
  useEffect(() => {
    if (narratorEnabled && slides && slides[activeSlide]) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        
        const slideIntroScripts = {
          'ta-IN': "தற்போதைய வழிமுறை: ",
          'hi-IN': "वर्तमान मार्गदर्शिका: ",
          'te-IN': "ప్రస్తుత గైడ్: ",
          'kn-IN': "ಪ್ರಸ್ತುತ ಮಾರ್ಗದರ್ಶಿ: ",
          'ml-IN': "നിലവിലെ ഗൈഡ്: ",
          'en-US': "Current feature guide: "
        };
        const introText = slideIntroScripts[language] || slideIntroScripts['en-US'];
        const text = introText + slides[activeSlide].title + ". " + slides[activeSlide].desc;
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find(v => v.lang.startsWith(language.substring(0, 2)));
        if (voice) {
          utterance.voice = voice;
        }
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [activeSlide, activeTab, language, narratorEnabled]);

  return (
    <div className="card border-0 rounded-4 overflow-hidden position-relative shadow h-100" style={{ minHeight: '530px' }}>
      {/* Autoplay walkthrough video of farmers harvesting fresh produce */}
      <video 
        src="https://assets.mixkit.co/videos/preview/mixkit-farmer-hands-holding-freshly-harvested-vegetables-40176-large.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="w-100 h-100 position-absolute top-0 start-0"
        style={{ objectFit: 'cover', zIndex: 1, filter: 'brightness(0.55)' }}
      />

      {/* Feature showcase content */}
      <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-between p-4" style={{ zIndex: 2 }}>
        
        {/* Navigation Tabs Header & Language Selector */}
        <div className="d-flex flex-column gap-2">
          <div className="d-flex align-items-center justify-content-between">
            <span className="badge bg-success bg-opacity-75 text-white fw-bold px-3 py-2 rounded-pill small">Interactive Tutorial Video</span>
            
            {/* Audio & Language Select controls */}
            <div className="d-flex align-items-center gap-2">
              <button 
                type="button" 
                className={`btn btn-sm rounded-pill fw-bold border-0 px-3 d-flex align-items-center gap-1 shadow-sm transition-all ${narratorEnabled ? 'btn-success text-white' : 'btn-light text-success'}`}
                onClick={toggleNarrator}
                style={{ height: '32px', fontSize: '11px' }}
              >
                {narratorEnabled ? '🔇 Mute Audio' : '🔊 Play Audio / ஒலி'}
              </button>
              
              <select 
                className="form-select form-select-sm rounded-pill w-auto text-success fw-bold border-0 px-3 bg-white" 
                value={language || 'ta-IN'} 
                onChange={(e) => handleLangChange(e.target.value)}
                style={{ height: '32px', fontSize: '11.5px', cursor: 'pointer' }}
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    🌐 {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="d-flex gap-2 bg-dark bg-opacity-50 p-1 rounded-pill mt-2">
            <button 
              type="button" 
              className={`btn btn-sm rounded-pill flex-grow-1 py-2 fw-bold text-white transition-all border-0 ${activeTab === 'FARMER' ? 'bg-success shadow' : 'bg-transparent opacity-75'}`} 
              onClick={() => handleTabChange('FARMER')}
            >
              🌾 Farmer Guide / விவசாயி
            </button>
            <button 
              type="button" 
              className={`btn btn-sm rounded-pill flex-grow-1 py-2 fw-bold text-white transition-all border-0 ${activeTab === 'CONSUMER' ? 'bg-success shadow' : 'bg-transparent opacity-75'}`} 
              onClick={() => handleTabChange('CONSUMER')}
            >
              🛒 Consumer Guide / நுகர்வோர்
            </button>
          </div>
        </div>

        {/* Dynamic multilingual text slider overlay */}
        <div className="glass-panel p-3 border-0 bg-dark bg-opacity-80 text-white rounded-4 animate-fade-in" key={`${activeTab}-${activeSlide}-${language}`} style={{ backdropFilter: 'blur(5px)' }}>
          <div className="d-flex align-items-center gap-3 mb-2">
            <span className="fs-1">{slides[activeSlide].icon}</span>
            <div>
              <span className="badge bg-success text-white mb-1 small fw-bold" style={{ fontSize: '10px' }}>
                {activeTab === 'FARMER' ? 'Farmer Role' : 'Consumer Role'}
              </span>
              <h5 className="fw-bold mb-0 text-success" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)', fontSize: '15px' }}>
                {slides[activeSlide].title}
              </h5>
            </div>
          </div>
          <p className="small mb-0 text-light opacity-95" style={{ lineHeight: '1.6', fontSize: '13px' }}>
            {slides[activeSlide].desc}
          </p>
        </div>

      </div>
    </div>
  );
}
