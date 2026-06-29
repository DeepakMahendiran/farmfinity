import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function About() {
  const { language } = useAuth();

  const translations = {
    'ta-IN': {
      title: "ஃபார்ம்ஃபினிட்டி பற்றி",
      subtitle: "விவசாயிகளையும் சமையலறைகளையும் நேரடியாக தாய்மொழியில் இணைக்கிறது.",
      missionTitle: "எங்கள் நோக்கம்",
      missionLead: "உணவு உற்பத்தியாளர்கள் தங்களின் நியாயமான பங்கைப் பெறும் சமமான விவசாயச் சந்தையை உருவாக்குவது.",
      missionDesc: "ஃபார்ம்ஃபினிட்டி இடைத்தரகர்கள் மற்றும் கமிஷன்களை நீக்கி, விவசாயிகள் தங்களது விலையைத் தாங்களே பட்டியலிட அனுமதிக்கிறது. எழுதப் படிக்கத் தெரியாத அல்லது கிராமப்புற விவசாயிகள் தங்களது ஆர்டர்களையும் பட்டியல்களையும் எளிதாக நிர்வகிக்க ஒலி வழிகாட்டிகள் மற்றும் உள்ளூர் மொழி அரட்டை மூலம் முழுமையாக ஆதரிக்கப்படுகிறார்கள்.",
      whyTitle: "முக்கியப் பக்கங்களின் தேவை என்ன?",
      whySubtitle: "விவசாயி மற்றும் நுகர்வோர் பகுதிகளைப் பிரித்து இடைத்தரகர் சுரண்டலைத் தடுக்க ஃபார்ம்ஃபினிட்டி மூன்று முக்கிய மையங்களாக பிரிக்கப்பட்டுள்ளது:",
      aboutCardTitle: "ஏன் 'எங்களைப் பற்றி' பக்கம்?",
      aboutCardDesc: "எங்கள் திட்டத்தின் நோக்கம் மற்றும் நேரடி வர்த்தக விதிகளை விளக்குகிறது. விவசாயி மற்றும் நுகர்வோர் கணக்குகள் ஏன் தனித்தனியாக வைக்கப்பட்டுள்ளன என்பதைத் தெளிவுபடுத்த உதவுகிறது.",
      marketCardTitle: "ஏன் 'சந்தை' பக்கம்?",
      marketCardDesc: "இது வணிகப் பக்கமாகும். ஜிபிஎஸ் இருப்பிடத்தைப் பயன்படுத்தி நுகர்வோருக்கும் விவசாயிக்கும் உள்ள தூரத்தைக் கணக்கிடுகிறது, நேரடி கொள்முதல் மற்றும் வழியைக் கண்காணிக்க உதவுகிறது.",
      aiCardTitle: "ஏன் 'AI ஆலோசகர்'?",
      aiCardDesc: "விவசாயிகளுக்கு 24/7 பயிர் ஆலோசனை மற்றும் இலை நோய்களைக் கண்டறிந்து தீர்வு கூறுகிறது. நுகர்வோருக்கு விவசாய ஆலோசனைகளை வழங்குகிறது.",
      pillarsTitle: "ஃபார்ம்ஃபினிட்டி தூண்கள்",
      pillar1Title: "வெளிப்படைத்தன்மை",
      pillar1Desc: "கமிஷன் கட்டணம் இல்லை. நுகர்வோர் நேரடியாக விவசாயி நிர்ணயித்த விலையைச் செலுத்துகிறார்கள்.",
      pillar2Title: "அணுகல்தன்மை",
      pillar2Desc: "தாய்மொழி ஒலி வழிகாட்டிகள் மூலம் தொழில்நுட்ப இடைவெளியைக் குறைத்தல்.",
      pillar3Title: "சமூக ஆதரவு",
      pillar3Desc: "நேரடி அரட்டை மற்றும் உடனடி அறிவிப்புகள் மூலம் விவசாயிகளும் வாங்குபவர்களும் நேரடியாகப் பேசலாம்."
    },
    'hi-IN': {
      title: "फार्मफिनिटी के बारे में",
      subtitle: "किसानों और रसोई घरों को सीधे स्थानीय भाषाओं में जोड़ना।",
      missionTitle: "हमारा मिशन",
      missionLead: "एक ऐसा कृषि बाजार बनाना जहां उत्पादकों को उनका सही हिस्सा मिले और ग्राहकों को सीधे ताजी फसलें मिलें।",
      missionDesc: "फार्मफिनिटी बिचौलियों और कमीशन एजेंटों को समाप्त करता है, जिससे किसान अपनी फसल की कीमत खुद तय कर सकते हैं। अशिक्षित या ग्रामीण किसानों को वॉयस गाइड और चैटबॉट के माध्यम से मार्गदर्शन दिया जाता है।",
      whyTitle: "मुख्य पृष्ठों की क्या आवश्यकता है?",
      whySubtitle: "बिचौलियों के शोषण से बचाने के लिए फार्मफिनिटी को तीन मुख्य भागों में विभाजित किया गया है:",
      aboutCardTitle: "अबाउट पेज क्यों?",
      aboutCardDesc: "यह हमारे प्रोजेक्ट के उद्देश्यों और सीधे व्यापार के नियमों को स्पष्ट करता है। यह स्पष्ट करता है कि किसान और उपभोक्ता पेज अलग क्यों हैं।",
      marketCardTitle: "मार्केटप्लेस पेज क्यों?",
      marketCardDesc: "यह व्यावसायिक हिस्सा है। जीपीएस के माध्यम से किसान और ग्राहक की दूरी मापता है, सीधे आर्डर करने और लाइव डिलीवरी ट्रैक करने की अनुमति देता है।",
      aiCardTitle: "कृषि AI सलाहकार क्यों?",
      aiCardDesc: "किसानों को 24/7 फसल सलाह, मिट्टी की जांच और पत्तियों की फोटो से रोगों का निदान देता है। ग्राहकों को बागवानी की टिप्स देता है।",
      pillarsTitle: "मुख्य स्तंभ",
      pillar1Title: "पारदर्शिता",
      pillar1Desc: "शून्य ब्रोकरेज शुल्क। ग्राहक सीधे किसान द्वारा निर्धारित मूल्य का भुगतान करते हैं।",
      pillar2Title: "पहुंच",
      pillar2Desc: "स्थानीय भाषा के वॉयस गाइड के माध्यम से तकनीकी अंतर को मिटाना।",
      pillar3Title: "सामुदायिक समर्थन",
      pillar3Desc: "सीधे चैट और अलर्ट द्वारा किसान और उपभोक्ता सीधे संवाद कर सकते हैं।"
    },
    'te-IN': {
      title: "ఫార్మ్‌ఫినిటీ గురించి",
      subtitle: "రైతులను మరియు వినియోగదారులను నేరుగా స్థానిక భాషలలో కనెక్ట్ చేయడం.",
      missionTitle: "మా లక్ష్యం",
      missionLead: "రైతులకు న్యాయమైన ధర లభించేలా మరియు కస్టమర్లకు నేరుగా తాజా పంటలు అందేలా ఒక సమగ్ర మార్కెట్‌ను సృష్టించడం.",
      missionDesc: "ఫార్మ్‌ఫినిటీ దళారీ వ్యవస్థను నిర్మూలిస్తుంది, రైతులు తమ పంటలకు తామే ధర నిర్ణయించుకునేలా చేస్తుంది. గ్రామీణ రైతుల కోసం వాయిస్ గైడ్స్ అందుబాటులో ఉన్నాయి.",
      whyTitle: "ముఖ్య పేజీల అవసరం ఏంటి?",
      whySubtitle: "రైతు మరియు వినియోగదారుల విభాగాలను వేరుగా ఉంచి భద్రత కల్పించడానికి మూడు విభాగాలు ఉన్నాయి:",
      aboutCardTitle: "అబౌట్ పేజీ ఎందుకు?",
      aboutCardDesc: "ఈ పేజీ ప్రాజెక్ట్ యొక్క ఉద్దేశాలను మరియు నేరుగా వ్యాపారం చేసుకునే విధానాన్ని వివరిస్తుంది.",
      marketCardTitle: "మార్కెట్ ప్లేస్ ఎందుకు?",
      marketCardDesc: "జీపీఎస్ ఉపయోగించి రైతులు, కొనుగోలుదారుల దూరాన్ని లెక్కిస్తుంది, ఆర్డర్ చేసుకోవడానికి మరియు లైవ్ ట్రాకింగ్‌కు ఉపయోగపడుతుంది.",
      aiCardTitle: "వ్యవసాయ AI సలహాదారు ఎందుకు?",
      aiCardDesc: "రైతులకు పంటల సలహాలు, నేల రకాలు మరియు ఆకుల ఫోటోల ద్వారా తెగుళ్ల నివారణను సూచిస్తుంది.",
      pillarsTitle: "ఫార్మ్‌ఫినిటీ ప్రధాన స్తంభాలు",
      pillar1Title: "పారదర్శకత",
      pillar1Desc: "దళారీ రుసుములు లేవు. రైతులు నిర్ణయించిన ధరనే వినియోగదారులు చెల్లిస్తారు.",
      pillar2Title: "సౌలభ్యం",
      pillar2Desc: "స్థానిక భాషా వాయిస్ గైడ్స్ ద్వారా టెక్నాలజీని సులభతరం చేయడం.",
      pillar3Title: "సామాజిక మద్దతు",
      pillar3Desc: "నేరుగా చాట్ మరియు నోటిఫికేషన్ల ద్వారా రైతు-వినియోగదారుల మధ్య సులభమైన సంభాషణ."
    },
    'kn-IN': {
      title: "ಫಾರ್ಮ್‌ನಿಫಿಟಿ ಬಗ್ಗೆ",
      subtitle: "ರೈತರನ್ನು ಮತ್ತು ಗ್ರಾಹಕರನ್ನು ನೇರವಾಗಿ ಮಾತೃಭಾಷೆಯಲ್ಲಿ ಸಂಪರ್ಕಿಸುವುದು.",
      missionTitle: "ನಮ್ಮ ಉದ್ದೇಶ",
      missionLead: "ರೈತರಿಗೆ ಸೂಕ್ತ ಬೆಲೆ ಸಿಗುವ ಮತ್ತು ಗ್ರಾಹಕರಿಗೆ ನೇರವಾಗಿ ತಾಜಾ ಬೆಳೆಗಳು ಲಭ್ಯವಾಗುವ ವೇದಿಕೆ ಕಲ್ಪಿಸುವುದು.",
      missionDesc: "ಫಾರ್ಮ್‌ನಿಫಿಟಿ ಮಧ್ಯವರ್ತಿಗಳನ್ನು ತೊಡೆದುಹಾಕುತ್ತದೆ. ಗ್ರಾಮೀಣ ಮತ್ತು ಅನಕ್ಷರಸ್ಥ ರೈತರಿಗಾಗಿ ಧ್ವನಿ ಮಾರ್ಗದರ್ಶಿಗಳು ಸಹಾಯ ಮಾಡುತ್ತವೆ.",
      whyTitle: "ಪ್ರಮುಖ ಪುಟಗಳ ಅಗತ್ಯವೇನು?",
      whySubtitle: "ಮಧ್ಯವರ್ತಿಗಳ ಹಾವಳಿ ತಪ್ಪಿಸಲು ಫಾರ್ಮ್‌ನಿಫಿಟಿಯನ್ನು ಮೂರು ಭಾಗಗಳಾಗಿ ವಿಂಗಡಿಸಲಾಗಿದೆ:",
      aboutCardTitle: "ಅಬೌಟ್ ಪುಟವೇಕೆ?",
      aboutCardDesc: "ಇದು ನಮ್ಮ ಯೋಜನೆಯ ಧ್ಯೇಯಗಳು ಮತ್ತು ನಿಯಮಗಳನ್ನು ತಿಳಿಸುತ್ತದೆ. ರೈತ ಹಾಗೂ ಗ್ರಾಹಕ ಪ್ರತ್ಯೇಕತೆಯ ಮಹತ್ವವನ್ನು ವಿವರಿಸುತ್ತದೆ.",
      marketCardTitle: "ಮಾರುಕಟ್ಟೆ ಪುಟವೇಕೆ?",
      marketCardDesc: "ರೈತರ ಜಮೀನು ಮತ್ತು ಗ್ರಾಹಕರ ನಡುವಿನ ದೂರವನ್ನು ಲೆಕ್ಕಹಾಕಿ, ನೇರ ಖರೀದಿ ಹಾಗೂ ಡೆಲಿವರಿ ಟ್ರ್ಯಾಕಿಂಗ್ ಮಾಡಲು ನೆರವಾಗುತ್ತದೆ.",
      aiCardTitle: "ಕೃಷಿ AI ಸಲಹೆಗಾರ ಏಕೆ?",
      aiCardDesc: "ರೈತರಿಗೆ ಬೆಳೆ ರೋಗ ಪತ್ತೆಹಚ್ಚಲು ಮತ್ತು ಉಚಿತ ಸಲಹೆ ನೀಡಲು 24/7 ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
      pillarsTitle: "ಪ್ರಮುಖ ಆಧಾರಸ್ತಂಭಗಳು",
      pillar1Title: "ಪಾರದರ್ಶಕತೆ",
      pillar1Desc: "ಯಾವುದೇ ಕಮಿಷನ್ ಇಲ್ಲ. ಗ್ರಾಹಕರು ನೇರವಾಗಿ ರೈತರು ನಿಗದಿಪಡಿಸಿದ ಬೆಲೆಯನ್ನು ಪಾವತಿಸುತ್ತಾರೆ.",
      pillar2Title: "ಸುಲಭ ಪ್ರವೇಶ",
      pillar2Desc: "ಧ್ವನಿ ಮಾರ್ಗದರ್ಶಿಯ ಮೂಲಕ ಸುಲಭ ತಂತ್ರಜ್ಞಾನ ಬಳಕೆಯ ಅನುಭವ.",
      pillar3Title: "ಸಮುದಾಯ ಬೆಂಬಲ",
      pillar3Desc: "ರೈತರು ಮತ್ತು ಗ್ರಾಹಕರು ನೇರವಾಗಿ ಚಾಟ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ."
    },
    'ml-IN': {
      title: "ഫാംഫിനിറ്റിയെക്കുറിച്ച്",
      subtitle: "കർഷകരെയും ഉപഭോക്താക്കളെയും മാതൃഭാഷകളിൽ നേരിട്ട് ബന്ധിപ്പിക്കുന്നു.",
      missionTitle: "ഞങ്ങളുടെ ദൗത്യം",
      missionLead: "ഉൽപ്പാദകർക്ക് അർഹമായ വില ഉറപ്പാക്കുകയും ഉപഭോക്താക്കൾക്ക് പുതിയ ഉൽപ്പന്നങ്ങൾ നേരിട്ട് നൽകുകയും ചെയ്യുക.",
      missionDesc: "ഫാംഫിനിറ്റി ഇടനിലക്കാരെ ഒഴിവാക്കുന്നു. സാങ്കേതികവിദ്യ കൈകാര്യം ചെയ്യാൻ പ്രയാസമുള്ള കർഷകർക്കായി വോയ്സ് അസിസ്റ്റന്റുകൾ നൽകിയിരിക്കുന്നു.",
      whyTitle: "പ്രധാന പേജുകളുടെ ആവശ്യമെന്താണ്?",
      whySubtitle: "കർഷക-ഉപഭോക്തൃ മേഖലകളെ സുരക്ഷിതമായി വേർതിരിക്കാൻ മൂന്ന് പ്രധാന ഭാഗങ്ങളുണ്ട്:",
      aboutCardTitle: "എന്തുകൊണ്ട് 'അബൗട്ട്' പേജ്?",
      aboutCardDesc: "ഞങ്ങളുടെ പദ്ധതിയുടെ ലക്ഷ്യങ്ങളും നേരിട്ടുള്ള വ്യാപാര രീതികളും വ്യക്തമാക്കുന്നു.",
      marketCardTitle: "എന്തുകൊണ്ട് 'വിപണി' പേജ്?",
      marketCardDesc: "ജിപിഎസ് വഴി കർഷകരുടെ അകലം കൃത്യമായി അളന്ന് നേരിട്ട് വാങ്ങാനും റൂട്ട് ട്രാക്ക് ചെയ്യാനും സഹായിക്കുന്നു.",
      aiCardTitle: "എന്തുകൊണ്ട് 'AI അസിസ്റ്റന്റ്'?",
      aiCardDesc: "കർഷകർക്ക് കൃഷിസംബന്ധിയായ സംശയങ്ങൾ പരിഹരിക്കാനും രോഗങ്ങൾ കണ്ടെത്താനും 24/7 സഹായിക്കുന്നു.",
      pillarsTitle: "പ്രധാന തൂണുകൾ",
      pillar1Title: "സുതാര്യത",
      pillar1Desc: "ഇടനിലക്കാരുടെ കമ്മീഷൻ ഇല്ല. കർഷകൻ നിശ്ചയിക്കുന്ന തുക മാത്രം ഉപഭോക്താവ് നൽകുന്നു.",
      pillar2Title: "ലളിത പ്രവേശനം",
      pillar2Desc: "വോയ്സ് ഗൈഡുകളിലൂടെ സാങ്കേതികവിദ്യ കൂടുതൽ ലളിതമാക്കുന്നു.",
      pillar3Title: "സാമൂഹിക പിന്തുണ",
      pillar3Desc: "നേരിട്ടുള്ള ചാറ്റ് വഴിയും അറിയിപ്പുകൾ വഴിയും ആശയവിനിമയം നടത്താം."
    },
    'en-US': {
      title: "About Farmfinity",
      subtitle: "Bridging the gap between farmers and kitchens directly in native languages.",
      missionTitle: "Our Core Mission",
      missionLead: "To create an equitable agricultural marketplace where food producers earn their fair share and consumers get direct access to fresh, organic crops.",
      missionDesc: "Farmfinity eliminates middle-men, retail networks, and broker commissions, allowing farmers to list their own prices and enabling direct trade. Illiterate or rural farmers are fully supported with sequential audio guides and local language voice chatbots so they can manage crop listings and orders easily.",
      whyTitle: "Why Do These Core Pages Exist?",
      whySubtitle: "Farmfinity is divided into three essential hubs to serve farmers and consumers efficiently without space intermixing:",
      aboutCardTitle: "Why the 'About Us' Page?",
      aboutCardDesc: "Clarifies our core social project mission and direct trade rules. It serves as an informative guide to explain how Farmfinity completely isolates farmer and consumer consoles.",
      marketCardTitle: "Why the 'Marketplace' Page?",
      marketCardDesc: "Functions as the main commercial interface. Using proximity-based geolocation, it calculates real-time distances between consumers and farmers.",
      aiCardTitle: "Why the 'AI Advisor'?",
      aiCardDesc: "Provides expert agronomist advice to farmers 24/7, detects crop leaf diseases instantly, and answers kitchen agricultural tips in native languages.",
      pillarsTitle: "Farmfinity Core Pillars",
      pillar1Title: "Transparency",
      pillar1Desc: "Zero broker fees. Consumers pay the price set directly by the farmer, establishing trust.",
      pillar2Title: "Accessibility",
      pillar2Desc: "Bridging the technology divide using high-quality local-language speech synthesizers.",
      pillar3Title: "Community Support",
      pillar3Desc: "Direct chat inbox messaging lets farmers and consumers converse directly, backed by live alert notifications."
    }
  };

  const t = translations[language] || translations['en-US'];

  return (
    <div className="container py-5 animate-fade-in">
      {/* Title section */}
      <div className="text-center mb-5">
        <h1 className="fw-bold display-4 text-success mb-2">{t.title}</h1>
        <p className="text-muted lead">{t.subtitle}</p>
      </div>

      {/* Main introduction */}
      <div className="row g-5 align-items-center mb-5">
        <div className="col-md-6">
          <h2 className="fw-bold text-success mb-3">{t.missionTitle}</h2>
          <p className="lead">{t.missionLead}</p>
          <p className="text-muted">{t.missionDesc}</p>
        </div>
        <div className="col-md-6">
          <img 
            src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=800" 
            className="img-fluid rounded-4 shadow-sm" 
            alt="Fresh green crops field" 
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";
            }}
          />
        </div>
      </div>

      {/* Detailed Explanation of Pages & Need */}
      <div className="bg-white p-5 rounded-4 shadow-sm border mb-5">
        <h3 className="fw-bold text-success text-center mb-4">{t.whyTitle}</h3>
        <p className="text-center text-muted mb-5 max-w-2xl mx-auto">{t.whySubtitle}</p>
        
        <div className="row g-4">
          {/* About us page explanation */}
          <div className="col-md-4">
            <div className="card h-100 border-0 bg-light p-4 rounded-4 shadow-sm transition-all hover-translate-y">
              <div className="fs-1 mb-3">📖</div>
              <h5 className="fw-bold text-success">{t.aboutCardTitle}</h5>
              <p className="text-muted small mb-0">{t.aboutCardDesc}</p>
            </div>
          </div>

          {/* Marketplace Card */}
          <div className="col-md-4">
            <div className="card h-100 border-0 bg-light p-4 rounded-4 shadow-sm transition-all hover-translate-y">
              <div className="fs-1 mb-3">📍</div>
              <h5 className="fw-bold text-success">{t.marketCardTitle}</h5>
              <p className="text-muted small mb-0">{t.marketCardDesc}</p>
            </div>
          </div>

          {/* AI Advisor Card */}
          <div className="col-md-4">
            <div className="card h-100 border-0 bg-light p-4 rounded-4 shadow-sm transition-all hover-translate-y">
              <div className="fs-1 mb-3">🎙️</div>
              <h5 className="fw-bold text-success">{t.aiCardTitle}</h5>
              <p className="text-muted small mb-0">{t.aiCardDesc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pillars row */}
      <div className="bg-success bg-opacity-10 p-5 rounded-4 text-center">
        <h3 className="fw-bold text-success mb-4">{t.pillarsTitle}</h3>
        <div className="row g-4">
          <div className="col-md-4">
            <h5 className="fw-bold text-success">{t.pillar1Title}</h5>
            <p className="text-muted small mb-0">{t.pillar1Desc}</p>
          </div>
          <div className="col-md-4">
            <h5 className="fw-bold text-success">{t.pillar2Title}</h5>
            <p className="text-muted small mb-0">{t.pillar2Desc}</p>
          </div>
          <div className="col-md-4">
            <h5 className="fw-bold text-success">{t.pillar3Title}</h5>
            <p className="text-muted small mb-0">{t.pillar3Desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
