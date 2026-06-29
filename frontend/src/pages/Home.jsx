import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const { user, language, changeLanguage } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === 'ROLE_FARMER') {
        navigate('/farmer/dashboard');
      } else if (user.role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else if (user.role === 'ROLE_CONSUMER') {
        navigate('/marketplace');
      }
    }
  }, [user, navigate]);

  const languages = [
    { code: 'ta-IN', name: 'தமிழ் (Tamil)' },
    { code: 'hi-IN', name: 'हिंदी (Hindi)' },
    { code: 'te-IN', name: 'తెలుగు (Telugu)' },
    { code: 'kn-IN', name: 'ಕನ್ನಡ (Kannada)' },
    { code: 'ml-IN', name: 'മലയാളം (Malayalam)' },
    { code: 'en-US', name: 'English' }
  ];

  // Multilingual content dictionary for the Home Page
  const homeTranslations = {
    'ta-IN': {
      badge: "🌾 இடைத்தரகர்கள் இன்றி, நேரடியாக சமையலறைக்கு",
      title: "விவசாயிகளை மேம்படுத்துகிறோம். புதிய பயிர்களை வழங்குகிறோம்.",
      subtitle: "ஃபார்ம்ஃபினிட்டி உங்களை அருகிலுள்ள விவசாயிகளுடன் நேரடியாக இணைக்கிறது. காய்கறிகள், பழங்கள், பால் மற்றும் தானியங்களை நியாயமான விலையில் வாங்குங்கள்.",
      browseBtn: "சந்தையைப் பார்வையிடவும்",
      farmerBtn: "விவசாயியாக இணையுங்கள்",
      whyTitle: "ஏன் ஃபார்ம்ஃபினிட்டி?",
      whySub: "நவீன தொழில்நுட்பம் மற்றும் AI மூலம் விவசாய சப்ளை செயின்களை மேம்படுத்துதல்",
      feature1Title: "அருகிலுள்ள பண்ணைகள்",
      feature1Desc: "இருப்பிடச் சேவையைப் பயன்படுத்தி, நுகர்வோர் குறிப்பிட்ட சுற்றளவிற்குள் இருக்கும் விவசாயிகளைக் கண்டறியலாம். தூரம் துல்லியமாகக் கணக்கிடப்படும்.",
      feature2Title: "AI விவசாய ஆலோசகர்",
      feature2Desc: "எங்கள் AI ஆலோசகரிடம் பயிர் கேள்விகள் கேட்கலாம், மண் வகைகளின் அடிப்படையில் பரிந்துரைகள் பெறலாம் மற்றும் இலை நோய்களைக் கண்டறியலாம்.",
      feature3Title: "பாதுகாப்பான பரிவர்த்தனை",
      feature3Desc: "UPI மற்றும் கார்டுகள் மூலம் பாதுகாப்பாக கட்டணம் செலுத்தலாம். எளிய பணத்தைத் திரும்பப் பெறுதல் வசதி.",
      rootsTitle: "உணவின் வேர்களை இணைத்தல்",
      rootsDesc: "பாரம்பரிய சப்ளை செயின்கள் சில்லறை விற்பனை மற்றும் இடைத்தரகர் கமிஷன்களில் 40% வரை வருவாயை வீணடிக்கின்றன. ஃபார்ம்ஃபினிட்டி விலை கட்டுப்பாட்டை விவசாயிகளுக்கே திருப்பித் தருகிறது.",
      rootsBullet1: "நேர்மையான வர்த்தகம் - விவசாயிகள் தங்களது விளைபொருட்களின் விலையைத் தாங்களே நிர்ணயிக்கிறார்கள்.",
      rootsBullet2: "இடைத்தரகர்கள் இல்லை - வாடிக்கையாளர்களுடன் நேரடியாக அரட்டையடித்து விநியோகிக்கலாம்.",
      rootsBullet3: "நேரடி ஆதரவு - நம்பகத்தன்மைக்காக விவசாயிகளின் சுயவிவரத்தை சரிபார்க்கவும்.",
      ctaTitle: "பண்ணையிலிருந்து புதிய பொருட்களைச் சுவைக்க தயாரா?",
      ctaSub: "இன்றே உங்கள் கணக்கை உருவாக்கி, 10 கிமீ சுற்றளவில் உள்ள விவசாயிகளைக் கண்டறியவும்.",
      ctaBtn: "இப்போது தொடங்கவும்"
    },
    'hi-IN': {
      badge: "🌾 बिचौलिए के बिना, सीधे रसोई तक",
      title: "किसानों का सशक्तिकरण। ताज़गी की डिलीवरी।",
      subtitle: "फार्मफिनिटी आपको सीधे आपके निकटतम किसानों से जोड़ता है। उचित कीमतों पर ताजी सब्जियां, फल, डेयरी उत्पाद और अनाज खरीदें।",
      browseBtn: "मार्केटप्लेस देखें",
      farmerBtn: "किसान के रूप में जुड़ें",
      whyTitle: "फार्मफिनिटी क्यों चुनें?",
      whySub: "आधुनिक तकनीक और एआई द्वारा कृषि आपूर्ति श्रृंखला में सुधार",
      feature1Title: "निकटतम खोज",
      feature1Desc: "स्थान सेवाओं का उपयोग करके, उपभोक्ता एक निश्चित दायरे में किसानों को खोज सकते हैं। वास्तविक दूरी की गणना की जाती है।",
      feature2Title: "कृषि AI सलाहकार",
      feature2Desc: "हमारे जेमिनी एआई चैटबॉट से सवाल पूछें, मिट्टी की सलाह लें और पौधों की बीमारियों का पत्तियों की फोटो से पता लगाएं।",
      feature3Title: "सुरक्षित भुगतान",
      feature3Desc: "यूपीआई और कार्ड द्वारा सुरक्षित भुगतान करें। आसान रिफंड प्रबंधन की सुविधा।",
      rootsTitle: "भोजन की जड़ों को जोड़ना",
      rootsDesc: "पारंपरिक श्रृंखलाएं खुदरा मार्कअप और बिचौलियों के कमीशन में 40% तक राजस्व बर्बाद करती हैं। फार्मफिनिटी मूल्य नियंत्रण वापस किसानों को देता है।",
      rootsBullet1: "उचित व्यापार - किसान प्रति किलोग्राम या इकाई अपनी खुद की कीमत तय करते हैं।",
      rootsBullet2: "कोई बिचौलिया नहीं - सीधे ग्राहकों से चैट करें और खुद डिलीवर करें।",
      rootsBullet3: "सीधा समर्थन - सत्यता के लिए किसानों की प्रोफाइल सत्यापित करें।",
      ctaTitle: "खेत से सीधे ताजी फसलों का स्वाद लेने के लिए तैयार हैं?",
      ctaSub: "आज ही अपना खाता बनाएं और 10 किमी के दायरे में स्थानीय किसानों को खोजें।",
      ctaBtn: "अभी शुरू करें"
    },
    'te-IN': {
      badge: "🌾 మధ్యవర్తులు లేరు, నేరుగా వంటగదికి",
      title: "రైతులకు సాధికారత. తాజా పంటల పంపిణీ.",
      subtitle: "ఫార్మ్‌ఫినిటీ మిమ్మల్ని నేరుగా సమీపంలోని రైతులతో కలుపుతుంది. సరసమైన ధరలకే తాజా కూరగాయలు, పండ్లు, పాలు మరియు ధాన్యాలను కొనుగోలు చేయండి.",
      browseBtn: "మార్కెట్ ప్లేస్ చూడండి",
      farmerBtn: "రైతుగా చేరండి",
      whyTitle: "ఎందుకు ఫార్మ్‌ఫినిటీ?",
      whySub: "ఆధునిక సాంకేతికత మరియు AI ద్వారా వ్యవసాయ సరఫరాను మెరుగుపరచడం",
      feature1Title: "సమీప శోధన",
      feature1Desc: "లొకేషన్ సేవలను ఉపయోగించి, వినియోగదారులు నిర్దిష్ట వ్యాసార్థంలో ఉన్న రైతులను కనుగొనవచ్చు.",
      feature2Title: "వ్యవసాయ AI సలహాదారు",
      feature2Desc: "మా AI చాట్‌బాట్‌తో ప్రశ్నలు అడగండి, నేల రకాన్ని బట్టి పంటలను ఎంచుకోండి మరియు తెగుళ్లను గుర్తించండి.",
      feature3Title: "సురక్షిత చెల్లింపులు",
      feature3Desc: "యూపీఐ లేదా కార్డ్ ద్వారా సురక్షితంగా బిల్ చెల్లించండి. సులభమైన రీఫండ్ మేనేజ్‌మెంట్.",
      rootsTitle: "ఆహార మూలాలను అనుసంధానించడం",
      rootsDesc: "సాంప్రదాయ పద్ధతుల్లో 40% ఆదాయం దళారీల పాలవుతుంది. ఫార్మ్‌ఫినిటీ ధర నియంత్రణను నేరుగా రైతులకే ఇస్తుంది.",
      rootsBullet1: "న్యాయమైన ధర - రైతులు తమ పంటలకు తామే ధర నిర్ణయించుకుంటారు.",
      rootsBullet2: "మధ్యవర్తులు లేరు - వినియోగదారులతో నేరుగా చాట్ చేయండి మరియు పంపిణీ చేయండి.",
      rootsBullet3: "ప్రత్యక్ష మద్దతు - విశ్వసనీయత కోసం రైతుల ప్రొఫైల్స్ వెరిఫై చేసుకోండి.",
      ctaTitle: "పొలం నుండి తాజా ఉత్పత్తులను రుచి చూడటానికి సిద్ధంగా ఉన్నారా?",
      ctaSub: "ఈరోజే సైన్ అప్ అవ్వండి మరియు 10 కిమీ పరిధిలో ఉన్న రైతులను కనుగొనండి.",
      ctaBtn: "ఇప్పుడే ప్రారంభించండి"
    },
    'kn-IN': {
      badge: "🌾 ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ, ನೇರವಾಗಿ ಮನೆ ಬಾಗಿಲಿಗೆ",
      title: "ರೈತರ ಸಬಲೀಕರಣ. ತಾಜಾತನದ ವಿತರಣೆ.",
      subtitle: "ಫಾರ್ಮ್‌ನಿಫಿಟಿ ನಿಮ್ಮನ್ನು ಹತ್ತಿರದ ರೈತರೊಂದಿಗೆ ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸುತ್ತದೆ. ತಾಜಾ ತರಕಾರಿಗಳು, ಹಣ್ಣುಗಳು, ಹಾಲು ಮತ್ತು ಧಾನ್ಯಗಳನ್ನು ಯೋಗ್ಯ ಬೆಲೆಯಲ್ಲಿ ಖರೀದಿಸಿ.",
      browseBtn: "ಮಾರುಕಟ್ಟೆ ವೀಕ್ಷಿಸಿ",
      farmerBtn: "ರೈತರಾಗಿ ಸೇರಿಕೊಳ್ಳಿ",
      whyTitle: "ಫಾರ್ಮ್‌ನಿಫಿಟಿ ಏಕೆ?",
      whySub: "ಆಧುನಿಕ ತಂತ್ರಜ್ಞಾನ ಮತ್ತು ಎಐ ಮೂಲಕ ಕೃಷಿ ಪೂರೈಕೆಯನ್ನು ಸುಧಾರಿಸುವುದು",
      feature1Title: "ಹತ್ತಿರದ ಶೋಧನೆ",
      feature1Desc: "ಲೊಕೇಶನ್ ಸೇವೆಗಳನ್ನು ಬಳಸಿಕೊಂಡು ಗ್ರಾಹಕರು ನಿರ್ದಿಷ್ಟ ದೂರದಲ್ಲಿರುವ ರೈತರನ್ನು ಹುಡುಕಬಹುದು.",
      feature2Title: "ಕೃಷಿ AI ಸಲಹೆಗಾರ",
      feature2Desc: "ನಮ್ಮ ಕೃಷಿ AI ಚಾಟ್‌ಬಾಟ್‌ನೊಂದಿಗೆ ಬೆಳೆ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ ಮತ್ತು ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.",
      feature3Title: "ಸುರಕ್ಷಿತ ಪಾವತಿಗಳು",
      feature3Desc: "ಯುಪಿಐ ಮತ್ತು ಕಾರ್ಡ್ ಮೂಲಕ ಸುಲಭ ಪಾವತಿ ನಿರ್ವಹಣೆ ಮತ್ತು ಸರಳ ಮರುಪಾವತಿಗಳು.",
      rootsTitle: "ಆಹಾರದ ಬೇರುಗಳನ್ನು ಜೋಡಿಸುವುದು",
      rootsDesc: "ಸಾಂಪ್ರದಾಯಿಕ ಪೂರೈಕೆ ಸರಪಳಿಗಳಲ್ಲಿ ಶೇ 40 ರಷ್ಟು ಆದಾಯ ಮಧ್ಯವರ್ತಿಗಳ ಪಾಲಾಗುತ್ತಿದೆ. ಫಾರ್ಮ್‌ನಿಫಿಟಿ ಬೆಲೆ ನಿಯಂತ್ರಣವನ್ನು ರೈತರಿಗೆ ಮರಳಿ ನೀಡುತ್ತದೆ.",
      rootsBullet1: "ನ್ಯಾಯೋಚಿತ ವ್ಯಾಪಾರ - ರೈತರು ತಮ್ಮದೇ ಆದ ಬೆಲೆಯನ್ನು ನಿಗದಿಪಡಿಸುತ್ತಾರೆ.",
      rootsBullet2: "ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲ - ಗ್ರಾಹಕರೊಂದಿಗೆ ನೇರವಾಗಿ ಚಾಟ್ ಮಾಡಿ ಮತ್ತು ವಿತರಿಸಿ.",
      rootsBullet3: "ನೇರ ಬೆಂಬಲ - ವಿಶ್ವಾಸಾರ್ಹತೆಗಾಗಿ ರೈತರ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಿ.",
      ctaTitle: "ತಾಜಾ ಬೆಳೆಗಳ ಸವಿಯನ್ನು ಸವಿಯಲು ಸಿದ್ಧರಿದ್ದೀರಾ?",
      ctaSub: "ಇಂದೇ ನಿಮ್ಮ ಖಾತೆಯನ್ನು ತೆರೆಯಿರಿ ಮತ್ತು 10 ಕಿಮೀ ವ್ಯಾಪ್ತಿಯಲ್ಲಿರುವ ರೈತರನ್ನು ಹುಡುಕಿ.",
      ctaBtn: "ಈಗಲೇ ಪ್ರಾರಂಭಿಸಿ"
    },
    'ml-IN': {
      badge: "🌾 ഇടനിലക്കാരില്ലാതെ, നേരിട്ട് അടുക്കളയിലേക്ക്",
      title: "കർഷക ശാക്തീകരണം. തനിമയാർന്ന വിതരണം.",
      subtitle: "ഫാംഫിനിറ്റി നിങ്ങളെ സമീപത്തെ കർഷകരുമായി നേരിട്ട് ബന്ധിപ്പിക്കുന്നു. മികച്ച വിലയിൽ പുതിയ പച്ചക്കറികൾ, ഫലങ്ങൾ, പാൽ, ധാന്യങ്ങൾ എന്നിവ വാങ്ങാം.",
      browseBtn: "വിപണി സന്ദർശിക്കുക",
      farmerBtn: "കർഷകനായി ചേരുക",
      whyTitle: "എന്തുകൊണ്ട് ഫാംഫിനിറ്റി?",
      whySub: "ആധുനിക സാങ്കേതികവിദ്യയിലൂടെ കർഷകർക്ക് മികച്ച വിപണി ഒരുക്കുന്നു",
      feature1Title: "സമീപത്തെ കർഷകർ",
      feature1Desc: "ജിപിഎസ് സേവനം ഉപയോഗിച്ച് ഉപഭോക്താക്കൾക്ക് തങ്ങളുടെ ചുറ്റുവട്ടത്തുള്ള കർഷകരെ കണ്ടെത്താം.",
      feature2Title: "കൃഷി AI സഹായി",
      feature2Desc: "വിളകളുടെ രോഗങ്ങൾ കണ്ടെത്താനും ശാസ്ത്രീയ പരിചരണം ഉറപ്പാക്കാനും AI സഹായിയോട് ചോദിക്കാം.",
      feature3Title: "സുരക്ഷിത ഇടപാടുകൾ",
      feature3Desc: "യുപിഐ അല്ലെങ്കിൽ കാർഡ് വഴി സുരക്ഷിതമായി പണം അടയ്ക്കാം. ലളിതമായ റീഫണ്ട് രീതികൾ.",
      rootsTitle: "ഭക്ഷണത്തിന്റെ വേരുകളെ ബന്ധിപ്പിക്കുന്നു",
      rootsDesc: "പരമ്പരാഗത വിപണിയിൽ 40%-ത്തോളം ലാഭം ഇടനിലക്കാർ കൈക്കലാക്കുന്നു. ഫാംഫിനിറ്റിയിലൂടെ കൃഷി ചെയ്യുന്ന കർഷകർക്ക് തന്നെ വില നിശ്ചയിക്കാം.",
      rootsBullet1: "ന്യായമായ വിപണി - കർഷകർ സ്വന്തമായി വില നിശ്ചയിക്കുന്നു.",
      rootsBullet2: "ഇടനിലക്കാരില്ല - ഉപഭോക്താക്കളുമായി നേരിട്ട് ചാറ്റ് ചെയ്ത് വിതരണം ചെയ്യാം.",
      rootsBullet3: "നേരിട്ടുള്ള പിന്തുണ - വിശ്വാസ്യതയ്ക്കായി കർഷകരുടെ പ്രൊഫൈലുകൾ വെരിഫൈ ചെയ്യാം.",
      ctaTitle: "ഫാമിൽ നിന്നും നേരിട്ട് വിളവെടുത്തവ കഴിക്കാൻ താല്പര്യമുണ്ടോ?",
      ctaSub: "ഇന്നുതന്നെ അക്കൗണ്ട് തുടങ്ങി 10 കിമീ ചുറ്റളവിലുള്ള കർഷകരെ കണ്ടെത്തൂ.",
      ctaBtn: "ഇപ്പോൾ തന്നെ തുടങ്ങാം"
    },
    'en-US': {
      badge: "🌾 Bypassing Middlemen, Direct to Table",
      title: "Empowering Farmers. Delivering Freshness.",
      subtitle: "Farmfinity connects you directly with nearby agricultural growers. Purchase vegetables, fruits, dairy, and grains at honest prices.",
      browseBtn: "Browse Marketplace",
      farmerBtn: "Join as Farmer",
      whyTitle: "Why Choose Farmfinity?",
      whySub: "Innovating agricultural supply chains using modern web technology and AI",
      feature1Title: "Nearby Matching",
      feature1Desc: "Using built-in location services, consumers search for farmers within a specific radius. Distance calculations verify fresh local sourcing.",
      feature2Title: "AI Agriculture Advisor",
      feature2Desc: "Ask our Gemini-powered chatbot farming queries, get crop recommendations based on soil types, and upload photos to diagnose crop disease.",
      feature3Title: "Secure Transactions",
      feature3Desc: "Pay using UPI, Google Pay, or Credit Cards. Payments are verified in a secure sandbox framework, ensuring simple refund management.",
      rootsTitle: "Connecting the Roots of Food",
      rootsDesc: "Traditional supply chains waste up to 40% of agricultural revenues in retail markups and middleman commissions. Farmfinity gives the pricing control back to those who till the soil.",
      rootsBullet1: "Fair Trade - Farmers set their own price per kilogram or unit.",
      rootsBullet2: "Zero Intermediaries - Chat directly with consumers and self-deliver.",
      rootsBullet3: "Direct Support - Verify farmers profile for premium authenticity.",
      ctaTitle: "Ready to taste farm fresh products?",
      ctaSub: "Create your account and find local farmers within a 10km radius today.",
      ctaBtn: "Get Started Now"
    }
  };

  const t = homeTranslations[language] || homeTranslations['en-US'];

  return (
    <div className="animate-fade-in">
      {/* Floating Language Bar */}
      <div className="bg-white border-bottom py-2 shadow-sm">
        <div className="container d-flex justify-content-end align-items-center gap-2">
          <span className="small text-muted fw-bold me-1">🌐 Change Language:</span>
          <select 
            className="form-select form-select-sm rounded-pill w-auto text-success fw-bold border-success" 
            value={language || 'ta-IN'} 
            onChange={(e) => changeLanguage(e.target.value)}
            style={{ fontSize: '12.5px', cursor: 'pointer', minWidth: '150px' }}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grand Hero Section */}
      <section className="py-5 text-center text-white" style={{
        background: "linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)",
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: "url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1920') center/cover no-repeat",
          opacity: 0.15,
          zIndex: 1
        }}></div>

        <div className="container py-5 position-relative" style={{ zIndex: 2 }}>
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <span className="badge bg-success bg-opacity-75 px-3 py-2 rounded-pill mb-3 fs-6">
                {t.badge}
              </span>
              <h1 className="display-4 fw-extrabold text-white mb-3" style={{ fontFamily: "'Outfit', sans-serif" }}>
                {t.title}
              </h1>
              <p className="lead mb-4 text-light">
                {t.subtitle}
              </p>
              <div className="d-flex justify-content-center gap-3">
                <Link to="/marketplace" className="btn btn-light text-success btn-lg rounded-pill px-4 fw-bold shadow">
                  {t.browseBtn}
                </Link>
                <Link to="/register" className="btn btn-outline-light btn-lg rounded-pill px-4">
                  {t.farmerBtn}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="container py-5 my-4">
        <div className="text-center mb-5">
          <h2 className="fw-bold display-6">{t.whyTitle}</h2>
          <p className="text-muted">{t.whySub}</p>
        </div>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="card glass-panel h-100 p-4 border-0 shadow-sm text-center">
              <div className="fs-1 text-success mb-3">📍</div>
              <h4 className="fw-bold">{t.feature1Title}</h4>
              <p className="text-muted small mb-0">
                {t.feature1Desc}
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card glass-panel h-100 p-4 border-0 shadow-sm text-center">
              <div className="fs-1 text-success mb-3">🤖</div>
              <h4 className="fw-bold">{t.feature2Title}</h4>
              <p className="text-muted small mb-0">
                {t.feature2Desc}
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card glass-panel h-100 p-4 border-0 shadow-sm text-center">
              <div className="fs-1 text-success mb-3">💳</div>
              <h4 className="fw-bold">{t.feature3Title}</h4>
              <p className="text-muted small mb-0">
                {t.feature3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Direct link showcase with high aesthetic agricultural image */}
      <section className="bg-light py-5">
        <div className="container py-4">
          <div className="row align-items-center g-5">
            <div className="col-md-6">
              <img 
                src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?q=80&w=800" 
                className="img-fluid rounded-4 shadow" 
                alt="Farmer holding fresh produce" 
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";
                }}
              />
            </div>
            <div className="col-md-6">
              <h2 className="fw-bold mb-3">{t.rootsTitle}</h2>
              <p className="text-muted mb-4">
                {t.rootsDesc}
              </p>
              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-center">
                  <div className="bg-success text-white rounded-circle p-2 me-3 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>✓</div>
                  <div><strong>{t.rootsBullet1}</strong></div>
                </div>
                <div className="d-flex align-items-center">
                  <div className="bg-success text-white rounded-circle p-2 me-3 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>✓</div>
                  <div><strong>{t.rootsBullet2}</strong></div>
                </div>
                <div className="d-flex align-items-center">
                  <div className="bg-success text-white rounded-circle p-2 me-3 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>✓</div>
                  <div><strong>{t.rootsBullet3}</strong></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="container py-5 my-4">
        <div className="row justify-content-center text-center">
          <div className="col-lg-8 bg-success bg-gradient text-white p-5 rounded-4 shadow">
            <h2 className="fw-bold mb-3">{t.ctaTitle}</h2>
            <p className="lead text-light mb-4">{t.ctaSub}</p>
            <div className="d-flex justify-content-center gap-3">
              <Link to="/register" className="btn btn-light text-success btn-lg rounded-pill px-4 fw-bold">
                {t.ctaBtn}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
