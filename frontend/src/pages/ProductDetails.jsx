import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

// Multilingual translations for Product Details
const translations = {
  'ta-IN': {
    loading: "தயாரிப்பு விவரங்கள் ஏற்றப்படுகின்றன...",
    notFound: "தயாரிப்பு கண்டறியப்படவில்லை.",
    kmAway: "கிமீ தொலைவில்",
    reviews: "மதிப்புரைகள்",
    farmerHeader: "விவசாயி விவரங்கள்",
    verified: "சரிபார்க்கப்பட்டது",
    chatFarmer: "விவசாயியுடன் அரட்டையடி",
    loginToBuy: "கார்ட்டில் சேர்க்க தயவுசெய்து உள்நுழையவும்",
    consumerOnly: "நுகர்வோர்கள் மட்டுமே தயாரிப்புகளை வாங்க முடியும்",
    loginToChat: "விவசாயியைத் தொடர்பு கொள்ள தயவுசெய்து உள்நுழையவும்",
    addToCart: "வண்டியில் சேர்",
    added: "வண்டியில் சேர்க்கப்பட்டது!",
    reviewsHeader: "விவசாயி மதிப்புரைகள்",
    noReviews: "இந்த விவசாயிக்கு இன்னும் மதிப்புரைகள் எதுவும் சமர்ப்பிக்கப்படவில்லை.",
    categories: {
      'VEGETABLES': 'காய்கறிகள்',
      'FRUITS': 'பழங்கள்',
      'GRAINS': 'தானியங்கள்',
      'PULSES': 'பருப்பு வகைகள்',
      'DAIRY': 'பால் பொருட்கள்',
      'ORGANIC': 'இயற்கை பொருட்கள்'
    }
  },
  'hi-IN': {
    loading: "उत्पाद विवरण लोड हो रहा है...",
    notFound: "उत्पाद नहीं मिला।",
    kmAway: "किमी दूर",
    reviews: "समीक्षाएं",
    farmerHeader: "किसान का विवरण",
    verified: "सत्यापित",
    chatFarmer: "किसान से चैट करें",
    loginToBuy: "कार्ट में जोड़ने के लिए कृपया लॉगिन करें",
    consumerOnly: "केवल उपभोक्ता ही उत्पाद खरीद सकते हैं",
    loginToChat: "किसान से संपर्क करने के लिए कृपया लॉगिन करें",
    addToCart: "कार्ट में जोड़ें",
    added: "कार्ट में जोड़ा गया!",
    reviewsHeader: "किसान समीक्षाएं",
    noReviews: "इस किसान के लिए अभी तक कोई समीक्षा जमा नहीं की गई है।",
    categories: {
      'VEGETABLES': 'सब्जियां',
      'FRUITS': 'फल',
      'GRAINS': 'अनाज',
      'PULSES': 'दालें',
      'DAIRY': 'डेयरी',
      'ORGANIC': 'जैविक'
    }
  },
  'te-IN': {
    loading: "పంట వివరాలు లోడ్ అవుతున్నాయి...",
    notFound: "పంట లభించలేదు.",
    kmAway: "కిమీ దూరంలో",
    reviews: "సమీక్షలు",
    farmerHeader: "రైతు వివరాలు",
    verified: "వెరిఫైడ్",
    chatFarmer: "రైతుతో చాట్",
    loginToBuy: "కార్ట్‌కు జోడించడానికి దయచేసి లాగిన్ అవ్వండి",
    consumerOnly: "వినియోగదారులు మాత్రమే పంటలను కొనగలరు",
    loginToChat: "రైతును సంప్రదించడానికి దయచేసి లాగిన్ అవ్వండి",
    addToCart: "కార్ట్‌కు జోడించు",
    added: "కార్ట్‌కు జోడించబడింది!",
    reviewsHeader: "రైతు సమీక్షలు",
    noReviews: "ఈ రైతుకు ఇంకా ఎటువంటి సమీక్షలు లేవు.",
    categories: {
      'VEGETABLES': 'కూరగాయలు',
      'FRUITS': 'పండ్లు',
      'GRAINS': 'ధాన్యాలు',
      'PULSES': 'పప్పుధాన్యాలు',
      'DAIRY': 'పాల ఉత్పత్తులు',
      'ORGANIC': 'సేంద్రీయ ఉత్పత్తులు'
    }
  },
  'kn-IN': {
    loading: "ಉತ್ಪನ್ನದ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    notFound: "ಉತ್ಪನ್ನ ಕಂಡುಬಂದಿಲ್ಲ.",
    kmAway: "ಕಿಮೀ ದೂರದಲ್ಲಿ",
    reviews: "ವಿಮರ್ಶೆಗಳು",
    farmerHeader: "ರೈತರ ವಿವರಗಳು",
    verified: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    chatFarmer: "ರೈತರೊಂದಿಗೆ ಚಾಟ್ ಮಾಡಿ",
    loginToBuy: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ",
    consumerOnly: "ಕೇವಲ ಗ್ರಾಹಕರು ಮಾತ್ರ ಬೆಳೆಗಳನ್ನು ಖರೀದಿಸಬಹುದು",
    loginToChat: "ರೈತರನ್ನು ಸಂಪರ್ಕಿಸಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ",
    addToCart: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ",
    added: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ!",
    reviewsHeader: "ರೈತರ ವಿಮರ್ಶೆಗಳು",
    noReviews: "ಈ ರೈತರಿಗೆ ಇನ್ನೂ ಯಾವುದೇ ವಿಮರ್ಶೆಗಳಿಲ್ಲ.",
    categories: {
      'VEGETABLES': 'ತರಕಾರಿಗಳು',
      'FRUITS': 'ಹಣ್ಣುಗಳು',
      'GRAINS': 'ಧಾನ್ಯಗಳು',
      'PULSES': 'ಬೇಳೆಕಾಳುಗಳು',
      'DAIRY': 'ಹಾಲಿನ ಉತ್ಪನ್ನಗಳು',
      'ORGANIC': 'ಸಾವಯವ'
    }
  },
  'ml-IN': {
    loading: "വിശദാംശങ്ങൾ ലോഡ് ചെയ്യുന്നു...",
    notFound: "ഉൽപ്പന്നം കണ്ടെത്തിയില്ല.",
    kmAway: "കിമീ അകലെ",
    reviews: "അഭിപ്രായങ്ങൾ",
    farmerHeader: "കർഷകന്റെ വിവരങ്ങൾ",
    verified: "വെരിഫൈഡ്",
    chatFarmer: "കർഷകനോട് സംസാരിക്കുക",
    loginToBuy: "കാർട്ടിലേക്ക് ചേർക്കാൻ ദയവായി ലോഗിൻ ചെയ്യുക",
    consumerOnly: "ഉപഭോക്താക്കൾക്ക് മാത്രമേ വിളകൾ വാങ്ങാൻ സാധിക്കൂ",
    loginToChat: "കർഷകനെ ബന്ധപ്പെടാൻ ദയവായി ലോഗിൻ ചെയ്യുക",
    addToCart: "കാർട്ടിലേക്ക് ചേർക്കുക",
    added: "കാർട്ടിലേക്ക് ചേർത്തു!",
    reviewsHeader: "കർഷകനെക്കുറിച്ചുള്ള അഭിപ്രായങ്ങൾ",
    noReviews: "ഈ കർഷകനെക്കുറിച്ച് ഇതുവരെ അഭിപ്രായങ്ങളൊന്നും രേഖപ്പെടുത്തിയിട്ടില്ല.",
    categories: {
      'VEGETABLES': 'പച്ചക്കറികൾ',
      'FRUITS': 'പഴങ്ങൾ',
      'GRAINS': 'ധാന്യങ്ങൾ',
      'PULSES': 'പരിപ്പുവർഗ്ഗങ്ങൾ',
      'DAIRY': 'പാൽ ഉൽപ്പന്നങ്ങൾ',
      'ORGANIC': 'ഓർഗാനിക്'
    }
  },
  'en-US': {
    loading: "Loading product details...",
    notFound: "Product not found.",
    kmAway: "km away",
    reviews: "reviews",
    farmerHeader: "Farmer Details",
    verified: "Verified",
    chatFarmer: "Chat Farmer",
    loginToBuy: "Please login to add items to cart",
    consumerOnly: "Only consumers can purchase products",
    loginToChat: "Please login to contact the farmer",
    addToCart: "Add to Cart",
    added: "Added to cart!",
    reviewsHeader: "Farmer Reviews",
    noReviews: "No reviews submitted for this farmer yet.",
    categories: {
      'VEGETABLES': 'Vegetables',
      'FRUITS': 'Fruits',
      'GRAINS': 'Grains',
      'PULSES': 'Pulses',
      'DAIRY': 'Dairy',
      'ORGANIC': 'Organic'
    }
  }
};

export default function ProductDetails() {
  const { id } = useParams();
  const { user, language } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const t = translations[language] || translations['en-US'];

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const fetchProductDetails = async () => {
    try {
      const res = await axios.get(`/products/${id}`);
      setProduct(res.data);
      
      // Fetch reviews
      const revRes = await axios.get(`/reviews/farmer/${res.data.farmerId}`);
      setReviews(revRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      alert(t.loginToBuy);
      return;
    }
    if (user.role !== 'ROLE_CONSUMER') {
      alert(t.consumerOnly);
      return;
    }

    const res = await addToCart(product.id, parseFloat(quantity));
    if (res.success) {
      setFeedback(t.added);
      setTimeout(() => setFeedback(''), 2000);
    } else {
      alert(res.message);
    }
  };

  const handleContactFarmer = () => {
    if (!user) {
      alert(t.loginToChat);
      return;
    }
    // Navigate to Chat page, passing recipient details via state
    navigate('/chat', { state: { recipientId: product.farmerId, recipientName: product.farmerName } });
  };

  if (loading) return <div className="text-center py-5">{t.loading}</div>;
  if (!product) return <div className="text-center py-5">{t.notFound}</div>;

  const hasImage = product.images && product.images.length > 0;
  const imgUrl = hasImage ? product.images[0].imageUrl : "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row g-5 mb-5">
        {/* Product Image */}
        <div className="col-md-6">
          <div className="rounded-4 overflow-hidden border shadow-sm" style={{ maxHeight: '450px' }}>
            <img 
              src={imgUrl} 
              className="w-100 h-100 object-fit-cover" 
              alt={product.name} 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500";
              }}
            />
          </div>
        </div>

        {/* Product Details Panel */}
        <div className="col-md-6">
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="badge bg-success">{t.categories[product.category] || product.category}</span>
            {product.distance !== null && (
              <span className="badge bg-dark bg-opacity-75">📍 {product.distance} {t.kmAway}</span>
            )}
          </div>
          
          <h1 className="fw-bold display-6 mb-2">{product.name}</h1>
          
          <div className="d-flex align-items-center gap-2 mb-4">
            <div className="text-warning">
              {Array.from({ length: 5 }).map((_, i) => (
                <i key={i} className={`bi bi-star-fill ${i < Math.floor(product.rating || 0) ? 'text-warning' : 'text-muted'}`}></i>
              ))}
            </div>
            <span className="small fw-semibold">{product.rating || 0.0} / 5.0 ({reviews.length} {t.reviews})</span>
          </div>

          <div className="mb-4">
            <span className="display-6 fw-bold text-success">₹{product.pricePerUnit}</span>
            <span className="text-muted fs-5">/{product.unit}</span>
          </div>

          <p className="text-muted mb-4">{product.description}</p>

          <div className="card p-3 mb-4 border-success bg-success bg-opacity-5">
            <h6 className="fw-bold mb-2 text-success">{t.farmerHeader}</h6>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{product.farmerName}</strong>
                {product.farmerVerified && <span className="badge bg-primary ms-1">{t.verified}</span>}
                <div className="small text-muted">{product.farmerAddress}</div>
              </div>
              <button className="btn btn-sm btn-outline-success rounded-pill" onClick={handleContactFarmer}>
                💬 {t.chatFarmer}
              </button>
            </div>
          </div>

          {/* Add to cart section */}
          {(!user || user.role === 'ROLE_CONSUMER') && (
            <div className="row g-2 align-items-center">
              <div className="col-md-3">
                <input 
                  type="number" 
                  className="form-control rounded-pill text-center" 
                  min="1" 
                  max={product.stockQuantity}
                  value={quantity} 
                  onChange={(e) => setQuantity(e.target.value)} 
                />
              </div>
              <div className="col-md-9">
                <button 
                  className="btn btn-success btn-primary-custom w-100" 
                  disabled={product.stockQuantity <= 0}
                  onClick={handleAddToCart}
                >
                  {feedback ? feedback : t.addToCart}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="row">
        <div className="col-lg-8">
          <h3 className="fw-bold text-success mb-4">{t.reviewsHeader}</h3>
          {reviews.length === 0 ? (
            <div className="text-muted p-4 border rounded text-center">{t.noReviews}</div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {reviews.map(r => (
                <div key={r.id} className="card p-3 shadow-sm border-0">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div>
                      <strong className="text-dark">{r.author.name}</strong>
                      <span className="text-muted small ms-2">({new Date(r.createdAt).toLocaleDateString()})</span>
                    </div>
                    <div className="text-warning small">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <i key={i} className={`bi bi-star-fill ${i < r.rating ? 'text-warning' : 'text-muted'}`}></i>
                      ))}
                    </div>
                  </div>
                  <p className="mb-0 text-muted small">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
