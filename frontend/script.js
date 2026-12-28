"use strict";

console.log("CropCare script loaded");

const $ = (id) => document.getElementById(id);

let currentUser = null;
let selectedImage = null;
let currentPrediction = null;
let currentSpeechAudio = null;
let currentSpeechUrl = null;

const translations = {
  en: {
    welcome: "Welcome to CropCare",
    intro: "Login or create an account to continue.",
    login: "Login",
    register: "Register",
    loginTitle: "Login to your account",
    email: "Email address",
    password: "Password",
    createTitle: "Create a new account",
    fullName: "Full name",
    confirmPassword: "Confirm password",
    preferredLanguage: "Preferred language",
    createAccount: "Create Account",
    dashboard: "Crop Disease Dashboard",
    logout: "Logout",
    dashboardLanguage: "Dashboard language",
    selectLanguage: "Select language",
    farm: "Farm Details",
    area: "Field area (acres)",
    yield: "Expected yield per acre",
    price: "Crop price per kg",
    humidity: "Humidity (%)",
    nearby: "Nearby infected fields",
    upload: "Upload Crop Image",
    chooseImage: "Choose an image from your device.",
    remove: "Remove Image",
    analyze: "Analyze Crop",
    analyzing: "Analyzing your crop image. Please wait...",
    results: "Analysis Results",
    crop: "Crop:",
    disease: "Disease:",
    confidence: "Confidence:",
    severity: "Severity:",
    healthy: "Healthy",
    mild: "Mild",
    moderate: "Moderate",
    severe: "Severe",
    affectedArea: "Affected area:",
    loss: "Estimated yield loss:",
    yieldQuantity: "Estimated yield loss quantity:",
    cost: "Estimated financial loss:",
    urgency: "Urgency:",
    low: "Low",
    medium: "Medium",
    high: "High",
    critical: "Critical",
    spread: "Spread risk:",
    treatment: "Treatment Plan",
    read: "Read Result",
    priority: "Mark Priority",
    treated: "Mark as Treated",
    history: "Prediction History",
    refresh: "Refresh History",
    noHistory: "No prediction history available.",
    delete: "Delete",
    welcomeUser: "Welcome",
    loggingIn: "Logging in...",
    creating: "Creating account...",
    invalidImage: "Please select a valid image.",
    imageSize: "Image size must be below 10 MB.",
    uploadFirst: "Please upload a crop image first.",
    noResult: "Not available",
    priorityDone: "Prediction marked as priority.",
    treatedDone: "Crop marked as treated.",
    speechUnavailable: "Speech is not available.",
    loginError: "Please enter your email and password.",
    registerError: "Please fill in all required fields.",
    passwordLength: "Password must contain at least 8 characters.",
    passwordMismatch: "Passwords do not match.",
    deleteConfirm: "Delete this prediction?",
    registrationSuccess: "Registration successful! Please log in.",
    serverError: "Server returned an invalid response.",
    healthyFarmerMessage:
      "The model classified this crop as healthy. Continue regular monitoring and good farm practices.",
    farmerMessage:
      "The crop image has been analyzed. Review the detected disease and follow the treatment recommendations below.",
    treatmentIntro:
      "Follow these recommendations to manage the detected crop disease.",
    treatmentInfo: "No treatment information is available.",
    healthyTreatmentIntro:
      "No disease-specific treatment is indicated by this prediction.",
    healthyTreatmentPlan:
      "Continue regular crop inspection.\nMaintain appropriate irrigation and field hygiene.\nMonitor the crop for any new symptoms.",
    lowConfidenceWarning:
      "Prediction confidence is low. Please upload a clearer crop image or consult an agricultural expert. Do not rely on this result alone.",
    treatmentInfo: "Follow the recommended treatment guidance.",
    networkError: "Unable to connect to the server.",
    priorityError: "Could not update priority status.",
    treatedError: "Could not update treatment status.",
  },

  ta: {
    welcome: "CropCare-க்கு வரவேற்கிறோம்",
    intro: "தொடர உள்நுழையவும் அல்லது கணக்கை உருவாக்கவும்.",
    login: "உள்நுழை",
    register: "பதிவு செய்",
    loginTitle: "உங்கள் கணக்கில் உள்நுழையவும்",
    email: "மின்னஞ்சல் முகவரி",
    password: "கடவுச்சொல்",
    createTitle: "புதிய கணக்கை உருவாக்கவும்",
    fullName: "முழு பெயர்",
    confirmPassword: "கடவுச்சொல்லை உறுதிப்படுத்தவும்",
    preferredLanguage: "விருப்ப மொழி",
    createAccount: "கணக்கை உருவாக்கு",
    dashboard: "பயிர் நோய் கண்டறிதல் முகப்பு",
    logout: "வெளியேறு",
    dashboardLanguage: "முகப்பு மொழி",
    selectLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்",
    farm: "விவசாய நில விவரங்கள்",
    area: "நிலத்தின் பரப்பளவு (ஏக்கர்)",
    yield: "ஒரு ஏக்கருக்கான எதிர்பார்க்கப்படும் மகசூல்",
    price: "ஒரு கிலோ பயிரின் விலை",
    humidity: "ஈரப்பதம் (%)",
    nearby: "அருகிலுள்ள பாதிக்கப்பட்ட நிலங்கள்",
    upload: "பயிர் படத்தைப் பதிவேற்றவும்",
    chooseImage: "உங்கள் சாதனத்திலிருந்து படத்தைத் தேர்ந்தெடுக்கவும்.",
    remove: "படத்தை நீக்கு",
    analyze: "பயிரை ஆய்வு செய்",
    analyzing: "படம் ஆய்வு செய்யப்படுகிறது. காத்திருக்கவும்...",
    results: "ஆய்வு முடிவுகள்",
    crop: "பயிர்:",
    disease: "நோய்:",
    confidence: "நம்பகத்தன்மை:",
    severity: "தீவிரம்:",
    healthy: "ஆரோக்கியமானது",
    mild: "லேசானது",
    moderate: "மிதமானது",
    severe: "கடுமையானது",
    affectedArea: "பாதிக்கப்பட்ட பகுதி:",
    loss: "மதிப்பிடப்பட்ட மகசூல் இழப்பு:",
    yieldQuantity: "மதிப்பிடப்பட்ட மகசூல் இழப்பு அளவு:",
    cost: "மதிப்பிடப்பட்ட நிதி இழப்பு:",
    urgency: "அவசரம்:",
    low: "குறைவு",
    medium: "மிதமானது",
    high: "அதிகம்",
    critical: "மிகவும் தீவிரமானது",
    spread: "நோய் பரவும் அபாயம்:",
    treatment: "சிகிச்சை திட்டம்",
    read: "முடிவைப் படிக்கவும்",
    priority: "முக்கியத்துவம் குறிக்கவும்",
    treated: "சிகிச்சை முடிந்தது எனக் குறிக்கவும்",
    history: "கணிப்பு வரலாறு",
    refresh: "வரலாற்றைப் புதுப்பிக்கவும்",
    noHistory: "கணிப்பு வரலாறு எதுவும் இல்லை.",
    delete: "நீக்கு",
    welcomeUser: "வரவேற்கிறோம்",
    loggingIn: "உள்நுழைகிறது...",
    creating: "கணக்கு உருவாக்கப்படுகிறது...",
    invalidImage: "சரியான படத்தைத் தேர்ந்தெடுக்கவும்.",
    imageSize: "படத்தின் அளவு 10 MB-க்கு குறைவாக இருக்க வேண்டும்.",
    uploadFirst: "முதலில் பயிர் படத்தைப் பதிவேற்றவும்.",
    noResult: "கிடைக்கவில்லை",
    priorityDone: "இந்த கணிப்பு முக்கியமானதாகக் குறிக்கப்பட்டுள்ளது.",
    treatedDone: "இந்தப் பயிருக்கு சிகிச்சை முடிந்ததாகக் குறிக்கப்பட்டுள்ளது.",
    speechUnavailable: "குரல் வாசிப்பு வசதி இல்லை.",
    loginError: "மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.",
    registerError: "தேவையான அனைத்து விவரங்களையும் நிரப்பவும்.",
    passwordLength: "கடவுச்சொல் குறைந்தது 8 எழுத்துகள் கொண்டிருக்க வேண்டும்.",
    passwordMismatch: "கடவுச்சொற்கள் பொருந்தவில்லை.",
    deleteConfirm: "இந்த கணிப்பை நீக்க வேண்டுமா?",
    registrationSuccess: "பதிவு வெற்றிகரமாக முடிந்தது! உள்நுழையவும்.",
    serverError: "சேவையகத்திலிருந்து தவறான பதில் வந்துள்ளது.",
    healthyFarmerMessage:
      "இந்தப் பயிர் ஆரோக்கியமானது என மாதிரி கணித்துள்ளது. தொடர்ந்து பயிரைக் கண்காணித்து நல்ல விவசாய முறைகளைப் பின்பற்றவும்.",
    farmerMessage:
      "பயிர் படம் பகுப்பாய்வு செய்யப்பட்டது. கண்டறியப்பட்ட நோயைச் சரிபார்த்து, கீழே உள்ள சிகிச்சைப் பரிந்துரைகளைப் பின்பற்றவும்.",
    treatmentIntro:
      "கண்டறியப்பட்ட நோயை நிர்வாகிக்க கீழே உள்ள பரிந்துரைகளைப் பின்பற்றவும்.",
    treatmentInfo: "சிகிச்சைத் தகவல்கள் எதுவும் கிடைக்கவில்லை.",
    healthyTreatmentIntro:
      "இந்தக் கணிப்பின்படி குறிப்பிட்ட நோய்க்கான சிகிச்சை தேவையில்லை.",
    healthyTreatmentPlan:
      "பயிரைத் தொடர்ந்து தவறாமல் ஆய்வு செய்யவும்.\nசரியான நீர்ப்பாசனம் மற்றும் வயல் சுகாதாரத்தைப் பராமரிக்கவும்.\nபுதிய அறிகுறிகள் ஏதேனும் உள்ளனவா எனக் கண்காணிக்கவும்.",
    lowConfidenceWarning:
      "கணிப்பின் நம்பகத்தன்மை குறைவாக உள்ளது. தெளிவான பயிர்ப் படத்தைப் பதிவேற்றவும் அல்லது வேளாண் நிபுணரை அணுகவும். இந்த முடிவை மட்டும் நம்ப வேண்டாம்.",
    treatmentInfo: "பரிந்துரைக்கப்பட்ட சிகிச்சை வழிமுறைகளைப் பின்பற்றவும்.",
    networkError: "சேவையகத்துடன் இணைக்க முடியவில்லை.",
    priorityError: "முக்கியத்துவத்தைப் புதுப்பிக்க முடியவில்லை.",
    treatedError: "சிகிச்சை நிலையைப் புதுப்பிக்க முடியவில்லை.",
  },

  hi: {
    welcome: "CropCare में आपका स्वागत है",
    intro: "जारी रखने के लिए लॉगिन करें या खाता बनाएं।",
    login: "लॉगिन",
    register: "पंजीकरण",
    loginTitle: "अपने खाते में लॉगिन करें",
    email: "ईमेल पता",
    password: "पासवर्ड",
    createTitle: "नया खाता बनाएं",
    fullName: "पूरा नाम",
    confirmPassword: "पासवर्ड की पुष्टि करें",
    preferredLanguage: "पसंदीदा भाषा",
    createAccount: "खाता बनाएं",
    dashboard: "फसल रोग पहचान डैशबोर्ड",
    logout: "लॉगआउट",
    dashboardLanguage: "डैशबोर्ड भाषा",
    selectLanguage: "भाषा चुनें",
    farm: "खेत का विवरण",
    area: "खेत का क्षेत्रफल (एकड़)",
    yield: "प्रति एकड़ अपेक्षित उपज",
    price: "प्रति किलो फसल की कीमत",
    humidity: "नमी (%)",
    nearby: "पास के संक्रमित खेत",
    upload: "फसल की तस्वीर अपलोड करें",
    chooseImage: "अपने डिवाइस से तस्वीर चुनें।",
    remove: "तस्वीर हटाएं",
    analyze: "फसल का विश्लेषण करें",
    analyzing: "विश्लेषण हो रहा है। कृपया प्रतीक्षा करें...",
    results: "विश्लेषण परिणाम",
    crop: "फसल:",
    disease: "रोग:",
    confidence: "विश्वसनीयता:",
    severity: "गंभीरता:",
    healthy: "स्वस्थ",
    mild: "हल्का",
    moderate: "मध्यम",
    severe: "गंभीर",
    affectedArea: "प्रभावित क्षेत्र:",
    loss: "अनुमानित उपज हानि:",
    yieldQuantity: "अनुमानित उपज हानि की मात्रा:",
    cost: "अनुमानित वित्तीय नुकसान:",
    urgency: "तात्कालिकता:",
    low: "कम",
    medium: "मध्यम",
    high: "उच्च",
    critical: "अत्यंत गंभीर",
    spread: "फैलने का जोखिम:",
    treatment: "उपचार योजना",
    read: "परिणाम पढ़ें",
    priority: "प्राथमिकता दें",
    treated: "उपचारित के रूप में चिह्नित करें",
    history: "पूर्वानुमान इतिहास",
    refresh: "इतिहास रीफ्रेश करें",
    noHistory: "कोई पूर्वानुमान इतिहास उपलब्ध नहीं है।",
    delete: "हटाएं",
    welcomeUser: "स्वागत है",
    loggingIn: "लॉगिन हो रहा है...",
    creating: "खाता बनाया जा रहा है...",
    invalidImage: "कृपया सही तस्वीर चुनें।",
    imageSize: "तस्वीर का आकार 10 MB से कम होना चाहिए।",
    uploadFirst: "पहले फसल की तस्वीर अपलोड करें।",
    noResult: "उपलब्ध नहीं",
    priorityDone: "इस पूर्वानुमान को प्राथमिकता दी गई है।",
    treatedDone: "इस फसल को उपचारित चिह्नित किया गया है।",
    speechUnavailable: "आवाज़ की सुविधा उपलब्ध नहीं है।",
    loginError: "ईमेल और पासवर्ड दर्ज करें।",
    registerError: "सभी आवश्यक विवरण भरें।",
    passwordLength: "पासवर्ड में कम से कम 8 अक्षर होने चाहिए।",
    passwordMismatch: "पासवर्ड मेल नहीं खाते।",
    deleteConfirm: "क्या आप यह पूर्वानुमान हटाना चाहते हैं?",
    registrationSuccess: "पंजीकरण सफल! कृपया लॉगिन करें।",
    serverError: "सर्वर से अमान्य प्रतिक्रिया मिली।",
    healthyFarmerMessage:
      "मॉडल ने इस फसल को स्वस्थ बताया है। नियमित निगरानी जारी रखें और अच्छी कृषि पद्धतियों का पालन करें।",
    farmerMessage:
      "फसल की छवि का विश्लेषण किया गया है। पहचानी गई बीमारी देखें और नीचे दिए गए उपचार सुझावों का पालन करें।",
    treatmentIntro:
      "पहचानी गई फसल की बीमारी को नियंत्रित करने के लिए इन सुझावों का पालन करें।",
    treatmentInfo: "उपचार संबंधी कोई जानकारी उपलब्ध नहीं है।",
    healthyTreatmentIntro:
      "इस पूर्वानुमान के अनुसार किसी भी रोग-specific उपचार की आवश्यकता नहीं है।",
    healthyTreatmentPlan:
      "फसल का नियमित निरीक्षण जारी रखें।\nउचित सिंचाई और खेत की स्वच्छता बनाए रखें।\nकिसी भी नए लक्षण के लिए फसल की निगरानी करें।",
    lowConfidenceWarning:
      "पूर्वानुमान का विश्वास स्तर कम है। कृपया फसल की स्पष्ट तस्वीर अपलोड करें या कृषि विशेषज्ञ से सलाह लें। केवल इस परिणाम पर भरोसा न करें।",
    treatmentInfo: "अनुशंसित उपचार निर्देशों का पालन करें।",
    networkError: "सर्वर से कनेक्ट नहीं हो सका।",
    priorityError: "प्राथमिकता अपडेट नहीं हो सकी।",
    treatedError: "उपचार स्थिति अपडेट नहीं हो सकी।",
  },

  te: {
    welcome: "CropCare కు స్వాగతం",
    intro: "కొనసాగించడానికి లాగిన్ అవ్వండి లేదా ఖాతాను సృష్టించండి.",
    login: "లాగిన్",
    register: "నమోదు",
    loginTitle: "మీ ఖాతాలోకి లాగిన్ అవ్వండి",
    email: "ఇమెయిల్ చిరునామా",
    password: "పాస్‌వర్డ్",
    createTitle: "కొత్త ఖాతాను సృష్టించండి",
    fullName: "పూర్తి పేరు",
    confirmPassword: "పాస్‌వర్డ్ నిర్ధారించండి",
    preferredLanguage: "ఇష్టమైన భాష",
    createAccount: "ఖాతా సృష్టించండి",
    dashboard: "పంట వ్యాధి గుర్తింపు డాష్‌బోర్డ్",
    logout: "లాగ్ అవుట్",
    dashboardLanguage: "డాష్‌బోర్డ్ భాష",
    selectLanguage: "భాషను ఎంచుకోండి",
    farm: "వ్యవసాయ వివరాలు",
    area: "పొలం విస్తీర్ణం (ఎకరాలు)",
    yield: "ఎకరానికి అంచనా దిగుబడి",
    price: "కిలో పంట ధర",
    humidity: "తేమ (%)",
    nearby: "సమీపంలోని సోకిన పొలాలు",
    upload: "పంట చిత్రాన్ని అప్‌లోడ్ చేయండి",
    chooseImage: "మీ పరికరం నుండి చిత్రాన్ని ఎంచుకోండి.",
    remove: "చిత్రాన్ని తొలగించండి",
    analyze: "పంటను విశ్లేషించండి",
    analyzing: "విశ్లేషణ జరుగుతోంది. దయచేసి వేచి ఉండండి...",
    results: "విశ్లేషణ ఫలితాలు",
    crop: "పంట:",
    disease: "వ్యాధి:",
    confidence: "నమ్మక స్థాయి:",
    severity: "తీవ్రత:",
    healthy: "ఆరోగ్యకరమైనది",
    mild: "తేలికపాటి",
    moderate: "మధ్యస్థ",
    severe: "తీవ్రమైనది",
    affectedArea: "ప్రభావిత ప్రాంతం:",
    loss: "అంచనా దిగుబడి నష్టం:",
    yieldQuantity: "అంచనా దిగుబడి నష్టం పరిమాణం:",
    cost: "అంచనా ఆర్థిక నష్టం:",
    urgency: "అత్యవసరత:",
    low: "తక్కువ",
    medium: "మధ్యస్థ",
    high: "ఎక్కువ",
    critical: "అత్యంత తీవ్రమైనది",
    spread: "వ్యాప్తి ప్రమాదం:",
    treatment: "చికిత్స ప్రణాళిక",
    read: "ఫలితాన్ని చదవండి",
    priority: "ప్రాధాన్యతగా గుర్తించండి",
    treated: "చికిత్స చేసినట్లు గుర్తించండి",
    history: "అంచనా చరిత్ర",
    refresh: "చరిత్రను నవీకరించండి",
    noHistory: "అంచనా చరిత్ర అందుబాటులో లేదు.",
    delete: "తొలగించండి",
    welcomeUser: "స్వాగతం",
    loggingIn: "లాగిన్ అవుతోంది...",
    creating: "ఖాతా సృష్టించబడుతోంది...",
    invalidImage: "దయచేసి సరైన చిత్రాన్ని ఎంచుకోండి.",
    imageSize: "చిత్ర పరిమాణం 10 MB కంటే తక్కువగా ఉండాలి.",
    uploadFirst: "ముందుగా పంట చిత్రాన్ని అప్‌లోడ్ చేయండి.",
    noResult: "అందుబాటులో లేదు",
    priorityDone: "ఈ అంచనా ప్రాధాన్యతగా గుర్తించబడింది.",
    treatedDone: "ఈ పంటకు చికిత్స చేసినట్లు గుర్తించబడింది.",
    speechUnavailable: "వాయిస్ సౌకర్యం అందుబాటులో లేదు.",
    loginError: "మీ ఇమెయిల్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.",
    registerError: "అవసరమైన అన్ని వివరాలను పూరించండి.",
    passwordLength: "పాస్‌వర్డ్ కనీసం 8 అక్షరాలు ఉండాలి.",
    passwordMismatch: "పాస్‌వర్డ్‌లు సరిపోలలేదు.",
    deleteConfirm: "ఈ అంచనాను తొలగించాలా?",
    registrationSuccess: "నమోదు విజయవంతమైంది! దయచేసి లాగిన్ అవ్వండి.",
    serverError: "సర్వర్ నుండి చెల్లని స్పందన వచ్చింది.",
    healthyFarmerMessage:
      "ఈ పంట ఆరోగ్యంగా ఉందని మోడల్ గుర్తించింది. క్రమం తప్పకుండా పంటను పర్యవేక్షించి మంచి వ్యవసాయ పద్ధతులను అనుసరించండి.",
    farmerMessage:
      "పంట చిత్రాన్ని విశ్లేషించాం. గుర్తించిన తెగులును పరిశీలించి, దిగువ చికిత్స సూచనలను అనుసరించండి.",
    treatmentIntro:
      "గుర్తించిన పంట తెగులును నియంత్రించడానికి ఈ సూచనలను అనుసరించండి.",
    treatmentInfo: "చికిత్సకు సంబంధించిన సమాచారం అందుబాటులో లేదు.",
    healthyTreatmentIntro:
      "ఈ ప్రధాన ప్రకారం కొన్ని రోగాలకు చికిత్స అవసరం కాదు.",
    healthyTreatmentPlan:
      "పంటను క్రమం తప్పకుండా పరిశీలించండి.\nసరైన నీటిపారుదల మరియు పొలం పరిశుభ్రతను నిర్వహించండి.\nఏవైనా కొత్త లక్షణాలు కనిపిస్తున్నాయేమో గమనించండి.",
    lowConfidenceWarning:
      "అంచనా విశ్వసనీయత తక్కువగా ఉంది. స్పష్టమైన పంట చిత్రాన్ని అప్‌లోడ్ చేయండి లేదా వ్యవసాయ నిపుణుడిని సంప్రదించండి. ఈ ఫలితంపై మాత్రమే ఆధారపడవద్దు.",
    treatmentInfo: "సిఫార్సు చేసిన చికిత్స సూచనలను అనుసరించండి.",
    networkError: "సర్వర్‌కు కనెక్ట్ కాలేకపోయింది.",
    priorityError: "ప్రాధాన్యతను నవీకరించలేకపోయింది.",
    treatedError: "చికిత్స స్థితిని నవీకరించలేకపోయింది.",
  },

  ml: {
    welcome: "CropCare-ലേക്ക് സ്വാഗതം",
    intro: "തുടരാൻ ലോഗിൻ ചെയ്യുക അല്ലെങ്കിൽ അക്കൗണ്ട് സൃഷ്ടിക്കുക.",
    login: "ലോഗിൻ",
    register: "രജിസ്റ്റർ",
    loginTitle: "നിങ്ങളുടെ അക്കൗണ്ടിൽ ലോഗിൻ ചെയ്യുക",
    email: "ഇമെയിൽ വിലാസം",
    password: "പാസ്‌വേഡ്",
    createTitle: "പുതിയ അക്കൗണ്ട് സൃഷ്ടിക്കുക",
    fullName: "പൂർണ്ണ പേര്",
    confirmPassword: "പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക",
    preferredLanguage: "ഇഷ്ടപ്പെട്ട ഭാഷ",
    createAccount: "അക്കൗണ്ട് സൃഷ്ടിക്കുക",
    dashboard: "വിള രോഗ കണ്ടെത്തൽ ഡാഷ്ബോർഡ്",
    logout: "ലോഗ്ഔട്ട്",
    dashboardLanguage: "ഡാഷ്ബോർഡ് ഭാഷ",
    selectLanguage: "ഭാഷ തിരഞ്ഞെടുക്കുക",
    farm: "കൃഷിയിട വിവരങ്ങൾ",
    area: "കൃഷിയിട വിസ്തീർണ്ണം (ഏക്കർ)",
    yield: "ഒരു ഏക്കറിലെ പ്രതീക്ഷിക്കുന്ന വിളവ്",
    price: "ഒരു കിലോ വിളയുടെ വില",
    humidity: "ഈർപ്പം (%)",
    nearby: "സമീപത്തെ രോഗബാധിത കൃഷിയിടങ്ങൾ",
    upload: "വിളയുടെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുക",
    chooseImage: "നിങ്ങളുടെ ഉപകരണത്തിൽ നിന്ന് ചിത്രം തിരഞ്ഞെടുക്കുക.",
    remove: "ചിത്രം നീക്കം ചെയ്യുക",
    analyze: "വിള പരിശോധിക്കുക",
    analyzing: "പരിശോധിക്കുന്നു. ദയവായി കാത്തിരിക്കുക...",
    results: "പരിശോധനാ ഫലങ്ങൾ",
    crop: "വിള:",
    disease: "രോഗം:",
    confidence: "വിശ്വാസ്യത:",
    severity: "തീവ്രത:",
    healthy: "ആരോഗ്യമുള്ളത്",
    mild: "ലഘുവായത്",
    moderate: "മിതമായത്",
    severe: "ഗുരുതരമായത്",
    affectedArea: "ബാധിത പ്രദേശം:",
    loss: "കണക്കാക്കിയ വിളനഷ്ടം:",
    yieldQuantity: "കണക്കാക്കിയ വിളനഷ്ടത്തിന്റെ അളവ്:",
    cost: "കണക്കാക്കിയ സാമ്പത്തിക നഷ്ടം:",
    urgency: "അടിയന്തരാവസ്ഥ:",
    low: "കുറവ്",
    medium: "മിതമായത്",
    high: "ഉയർന്നത്",
    critical: "അതീവ ഗുരുതരമായത്",
    spread: "രോഗവ്യാപന സാധ്യത:",
    treatment: "ചികിത്സാ പദ്ധതി",
    read: "ഫലം വായിക്കുക",
    priority: "മുൻഗണനയായി അടയാളപ്പെടുത്തുക",
    treated: "ചികിത്സിച്ചതായി അടയാളപ്പെടുത്തുക",
    history: "പ്രവചന ചരിത്രം",
    refresh: "ചരിത്രം പുതുക്കുക",
    noHistory: "പ്രവചന ചരിത്രം ലഭ്യമല്ല.",
    delete: "നീക്കം ചെയ്യുക",
    welcomeUser: "സ്വാഗതം",
    loggingIn: "ലോഗിൻ ചെയ്യുന്നു...",
    creating: "അക്കൗണ്ട് സൃഷ്ടിക്കുന്നു...",
    invalidImage: "ശരിയായ ചിത്രം തിരഞ്ഞെടുക്കുക.",
    imageSize: "ചിത്രത്തിന്റെ വലുപ്പം 10 MB-ൽ താഴെയായിരിക്കണം.",
    uploadFirst: "ആദ്യം വിളയുടെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുക.",
    noResult: "ലഭ്യമല്ല",
    priorityDone: "ഈ പ്രവചനം മുൻഗണനയായി അടയാളപ്പെടുത്തി.",
    treatedDone: "ഈ വിള ചികിത്സിച്ചതായി അടയാളപ്പെടുത്തി.",
    speechUnavailable: "ശബ്ദ സൗകര്യം ലഭ്യമല്ല.",
    loginError: "ഇമെയിലും പാസ്‌വേഡും നൽകുക.",
    registerError: "ആവശ്യമായ എല്ലാ വിവരങ്ങളും പൂരിപ്പിക്കുക.",
    passwordLength: "പാസ്‌വേഡിൽ കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം.",
    passwordMismatch: "പാസ്‌വേഡുകൾ പൊരുത്തപ്പെടുന്നില്ല.",
    deleteConfirm: "ഈ പ്രവചനം നീക്കം ചെയ്യണോ?",
    registrationSuccess: "രജിസ്ട്രേഷൻ വിജയിച്ചു! ദയവായി ലോഗിൻ ചെയ്യുക.",
    serverError: "സെർവറിൽ നിന്ന് അസാധുവായ മറുപടി ലഭിച്ചു.",
    healthyFarmerMessage:
      "ഈ വിള ആരോഗ്യകരമാണെന്ന് മോഡൽ കണ്ടെത്തി. പതിവായി വിള നിരീക്ഷിക്കുകയും നല്ല കൃഷിരീതികൾ പിന്തുടരുകയും ചെയ്യുക.",
    farmerMessage:
      "വിളയുടെ ചിത്രം വിശകലനം ചെയ്തു. കണ്ടെത്തിയ രോഗം പരിശോധിച്ച് താഴെയുള്ള ചികിത്സാ നിർദേശങ്ങൾ പിന്തുടരുക.",
    treatmentIntro:
      "കണ്ടെത്തിയ വിളരോഗം നിയന്ത്രിക്കാൻ ഈ നിർദേശങ്ങൾ പിന്തുടരുക.",
    treatmentInfo: "ചികിത്സയെക്കുറിച്ചുള്ള വിവരങ്ങൾ ലഭ്യമല്ല.",
    healthyTreatmentIntro: "ഈ പ്രവചനമനുസരിച്ച് പ്രത്യേക രോഗചികിത്സ ആവശ്യമില്ല.",
    healthyTreatmentPlan:
      "വിള പതിവായി പരിശോധിക്കുക.\nഉചിതമായ ജലസേചനവും വയലിന്റെ ശുചിത്വവും നിലനിർത്തുക.\nപുതിയ രോഗലക്ഷണങ്ങൾ ഉണ്ടോ എന്ന് നിരീക്ഷിക്കുക.",
    lowConfidenceWarning:
      "പ്രവചനത്തിന്റെ വിശ്വാസ്യത കുറവാണ്. വ്യക്തമായ വിളയുടെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുക അല്ലെങ്കിൽ കാർഷിക വിദഗ്ധനെ സമീപിക്കുക. ഈ ഫലത്തെ മാത്രം ആശ്രയിക്കരുത്.",
    treatmentInfo: "ശുപാർശ ചെയ്ത ചികിത്സാ നിർദ്ദേശങ്ങൾ പാലിക്കുക.",
    networkError: "സെർവറുമായി ബന്ധപ്പെടാൻ കഴിഞ്ഞില്ല.",
    priorityError: "മുൻഗണന പുതുക്കാൻ കഴിഞ്ഞില്ല.",
    treatedError: "ചികിത്സാ നില പുതുക്കാൻ കഴിഞ്ഞില്ല.",
  },

  kn: {
    welcome: "CropCare ಗೆ ಸ್ವಾಗತ",
    intro: "ಮುಂದುವರಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ ಅಥವಾ ಖಾತೆ ರಚಿಸಿ.",
    login: "ಲಾಗಿನ್",
    register: "ನೋಂದಣಿ",
    loginTitle: "ನಿಮ್ಮ ಖಾತೆಗೆ ಲಾಗಿನ್ ಮಾಡಿ",
    email: "ಇಮೇಲ್ ವಿಳಾಸ",
    password: "ಪಾಸ್‌ವರ್ಡ್",
    createTitle: "ಹೊಸ ಖಾತೆ ರಚಿಸಿ",
    fullName: "ಪೂರ್ಣ ಹೆಸರು",
    confirmPassword: "ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
    preferredLanguage: "ಆದ್ಯತೆಯ ಭಾಷೆ",
    createAccount: "ಖಾತೆ ರಚಿಸಿ",
    dashboard: "ಬೆಳೆ ರೋಗ ಪತ್ತೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    logout: "ಲಾಗ್ ಔಟ್",
    dashboardLanguage: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಭಾಷೆ",
    selectLanguage: "ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    farm: "ಕೃಷಿ ವಿವರಗಳು",
    area: "ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)",
    yield: "ಪ್ರತಿ ಎಕರೆಗೆ ನಿರೀಕ್ಷಿತ ಇಳುವರಿ",
    price: "ಪ್ರತಿ ಕೆಜಿ ಬೆಳೆಯ ಬೆಲೆ",
    humidity: "ಆರ್ದ್ರತೆ (%)",
    nearby: "ಹತ್ತಿರದ ಸೋಂಕಿತ ಜಮೀನುಗಳು",
    upload: "ಬೆಳೆ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    chooseImage: "ನಿಮ್ಮ ಸಾಧನದಿಂದ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    remove: "ಚಿತ್ರವನ್ನು ತೆಗೆದುಹಾಕಿ",
    analyze: "ಬೆಳೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ",
    analyzing: "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ. ದಯವಿಟ್ಟು ಕಾಯಿರಿ...",
    results: "ವಿಶ್ಲೇಷಣೆ ಫಲಿತಾಂಶಗಳು",
    crop: "ಬೆಳೆ:",
    disease: "ರೋಗ:",
    confidence: "ವಿಶ್ವಾಸಾರ್ಹತೆ:",
    severity: "ತೀವ್ರತೆ:",
    healthy: "ಆರೋಗ್ಯಕರ",
    mild: "ಸೌಮ್ಯ",
    moderate: "ಮಧ್ಯಮ",
    severe: "ತೀವ್ರ",
    affectedArea: "ಬಾಧಿತ ಪ್ರದೇಶ:",
    loss: "ಅಂದಾಜು ಇಳುವರಿ ನಷ್ಟ:",
    yieldQuantity: "ಅಂದಾಜು ಇಳುವರಿ ನಷ್ಟದ ಪ್ರಮಾಣ:",
    cost: "ಅಂದಾಜು ಆರ್ಥಿಕ ನಷ್ಟ:",
    urgency: "ತುರ್ತು:",
    low: "ಕಡಿಮೆ",
    medium: "ಮಧ್ಯಮ",
    high: "ಹೆಚ್ಚು",
    critical: "ಅತ್ಯಂತ ತೀವ್ರ",
    spread: "ಹರಡುವ ಅಪಾಯ:",
    treatment: "ಚಿಕಿತ್ಸಾ ಯೋಜನೆ",
    read: "ಫಲಿತಾಂಶ ಓದಿ",
    priority: "ಆದ್ಯತೆಯಾಗಿ ಗುರುತಿಸಿ",
    treated: "ಚಿಕಿತ್ಸೆ ನೀಡಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ",
    history: "ಭವಿಷ್ಯವಾಣಿ ಇತಿಹಾಸ",
    refresh: "ಇತಿಹಾಸವನ್ನು ನವೀಕರಿಸಿ",
    noHistory: "ಯಾವುದೇ ಭವಿಷ್ಯವಾಣಿ ಇತಿಹಾಸ ಲಭ್ಯವಿಲ್ಲ.",
    delete: "ಅಳಿಸಿ",
    welcomeUser: "ಸ್ವಾಗತ",
    loggingIn: "ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...",
    creating: "ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...",
    invalidImage: "ದಯವಿಟ್ಟು ಸರಿಯಾದ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    imageSize: "ಚಿತ್ರದ ಗಾತ್ರ 10 MB ಗಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.",
    uploadFirst: "ಮೊದಲು ಬೆಳೆ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    noResult: "ಲಭ್ಯವಿಲ್ಲ",
    priorityDone: "ಈ ಭವಿಷ್ಯವಾಣಿಯನ್ನು ಆದ್ಯತೆಯಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ.",
    treatedDone: "ಈ ಬೆಳೆಗೆ ಚಿಕಿತ್ಸೆ ನೀಡಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ.",
    speechUnavailable: "ಧ್ವನಿ ಸೌಲಭ್ಯ ಲಭ್ಯವಿಲ್ಲ.",
    loginError: "ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.",
    registerError: "ಅಗತ್ಯವಿರುವ ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.",
    passwordLength: "ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು.",
    passwordMismatch: "ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.",
    deleteConfirm: "ಈ ಭವಿಷ್ಯವಾಣಿಯನ್ನು ಅಳಿಸಬೇಕೇ?",
    registrationSuccess: "ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ! ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ.",
    serverError: "ಸರ್ವರ್‌ನಿಂದ ಅಮಾನ್ಯ ಪ್ರತಿಕ್ರಿಯೆ ಬಂದಿದೆ.",
    healthyFarmerMessage:
      "ಈ ಬೆಳೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ ಎಂದು ಮಾದರಿ ಗುರುತಿಸಿದೆ. ನಿಯಮಿತವಾಗಿ ಬೆಳೆ ಪರಿಶೀಲಿಸಿ ಉತ್ತಮ ಕೃಷಿ ಪದ್ಧತಿಗಳನ್ನು ಅನುಸರಿಸಿ.",
    farmerMessage:
      "ಬೆಳೆ ಚಿತ್ರದ ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಪತ್ತೆಯಾದ ರೋಗವನ್ನು ಪರಿಶೀಲಿಸಿ, ಕೆಳಗಿನ ಚಿಕಿತ್ಸಾ ಸಲಹೆಗಳನ್ನು ಅನುಸರಿಸಿ.",
    treatmentIntro: "ಪತ್ತೆಯಾದ ಬೆಳೆ ರೋಗವನ್ನು ನಿಯಂತ್ರಿಸಲು ಈ ಸಲಹೆಗಳನ್ನು ಅನುಸರಿಸಿ.",
    treatmentInfo: "ಚಿಕಿತ್ಸೆಯ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
    healthyTreatmentIntro:
      "ಈ ಮುನ್ಸೂಚನೆಯ ಪ್ರಕಾರ ನಿರ್ದಿಷ್ಟ ರೋಗಕ್ಕೆ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ.",
    healthyTreatmentPlan:
      "ಬೆಳೆಯನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.\nಸೂಕ್ತ ನೀರಾವರಿ ಮತ್ತು ಹೊಲದ ಸ್ವಚ್ಛತೆಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.\nಹೊಸ ಲಕ್ಷಣಗಳು ಕಂಡುಬರುತ್ತಿವೆಯೇ ಎಂದು ಗಮನಿಸಿ.",
    lowConfidenceWarning:
      "ಮುನ್ಸೂಚನೆಯ ವಿಶ್ವಾಸಾರ್ಹತೆ ಕಡಿಮೆಯಾಗಿದೆ. ಸ್ಪಷ್ಟವಾದ ಬೆಳೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ. ಈ ಫಲಿತಾಂಶವನ್ನೇ ಮಾತ್ರ ಅವಲಂಬಿಸಬೇಡಿ.",
    treatmentInfo: "ಶಿಫಾರಸು ಮಾಡಿದ ಚಿಕಿತ್ಸಾ ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಿ.",
    networkError: "ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    priorityError: "ಆದ್ಯತೆಯನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    treatedError: "ಚಿಕಿತ್ಸೆಯ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  },

  ja: {
    welcome: "CropCareへようこそ",
    intro: "続行するにはログインするか、アカウントを作成してください。",
    login: "ログイン",
    register: "登録",
    loginTitle: "アカウントにログイン",
    email: "メールアドレス",
    password: "パスワード",
    createTitle: "新しいアカウントを作成",
    fullName: "氏名",
    confirmPassword: "パスワードの確認",
    preferredLanguage: "優先言語",
    createAccount: "アカウントを作成",
    dashboard: "作物病害検出ダッシュボード",
    logout: "ログアウト",
    dashboardLanguage: "ダッシュボードの言語",
    selectLanguage: "言語を選択",
    farm: "農場の詳細",
    area: "農地面積（エーカー）",
    yield: "1エーカーあたりの予想収穫量",
    price: "作物1kgあたりの価格",
    humidity: "湿度（%）",
    nearby: "近隣の感染した農地",
    upload: "作物の画像をアップロード",
    chooseImage: "デバイスから画像を選択してください。",
    remove: "画像を削除",
    analyze: "作物を分析",
    analyzing: "画像を分析しています。お待ちください...",
    results: "分析結果",
    crop: "作物：",
    disease: "病気：",
    confidence: "信頼度：",
    severity: "深刻度：",
    healthy: "健康",
    mild: "軽度",
    moderate: "中程度",
    severe: "重度",
    affectedArea: "影響を受けた面積：",
    loss: "推定収穫損失：",
    yieldQuantity: "推定収穫損失量：",
    cost: "推定金銭的損失：",
    urgency: "緊急度：",
    low: "低",
    medium: "中",
    high: "高",
    critical: "極めて深刻",
    spread: "感染拡大リスク：",
    treatment: "治療計画",
    read: "結果を読み上げる",
    priority: "優先としてマーク",
    treated: "治療済みとしてマーク",
    history: "予測履歴",
    refresh: "履歴を更新",
    noHistory: "予測履歴はありません。",
    delete: "削除",
    welcomeUser: "ようこそ",
    loggingIn: "ログイン中...",
    creating: "アカウントを作成中...",
    invalidImage: "有効な画像を選択してください。",
    imageSize: "画像サイズは10 MB未満にしてください。",
    uploadFirst: "最初に作物の画像をアップロードしてください。",
    noResult: "利用できません",
    priorityDone: "この予測は優先としてマークされました。",
    treatedDone: "この作物は治療済みとしてマークされました。",
    speechUnavailable: "音声機能は利用できません。",
    loginError: "メールアドレスとパスワードを入力してください。",
    registerError: "必要な項目をすべて入力してください。",
    passwordLength: "パスワードは8文字以上にしてください。",
    passwordMismatch: "パスワードが一致しません。",
    deleteConfirm: "この予測を削除しますか？",
    registrationSuccess: "登録が完了しました。ログインしてください。",
    serverError: "サーバーから無効な応答がありました。",
    healthyFarmerMessage:
      "モデルはこの作物を健康と判定しました。定期的に観察し、適切な農業方法を続けてください。",
    farmerMessage:
      "作物画像の解析が完了しました。検出された病気を確認し、以下の対策を参考にしてください。",
    treatmentIntro:
      "検出された作物の病気を管理するために、以下の対策に従ってください。",
    treatmentInfo: "治療に関する情報はありません。",
    healthyTreatmentIntro:
      "この予測では、特定の病気に対する治療は必要ありません。",
    healthyTreatmentPlan:
      "作物を定期的に点検してください。\n適切な灌漑と圃場の衛生状態を維持してください。\n新しい症状がないか作物を観察してください。",
    lowConfidenceWarning:
      "予測の信頼度が低くなっています。より鮮明な作物の画像をアップロードするか、農業専門家に相談してください。この結果だけに頼らないでください。",
    treatmentInfo: "推奨される治療方法に従ってください。",
    networkError: "サーバーに接続できません。",
    priorityError: "優先状態を更新できませんでした。",
    treatedError: "治療状態を更新できませんでした。",
  },

  zh: {
    welcome: "欢迎来到 CropCare",
    intro: "请登录或创建账户以继续。",
    login: "登录",
    register: "注册",
    loginTitle: "登录您的账户",
    email: "电子邮件地址",
    password: "密码",
    createTitle: "创建新账户",
    fullName: "姓名",
    confirmPassword: "确认密码",
    preferredLanguage: "首选语言",
    createAccount: "创建账户",
    dashboard: "作物病害检测仪表板",
    logout: "退出登录",
    dashboardLanguage: "仪表板语言",
    selectLanguage: "选择语言",
    farm: "农场信息",
    area: "农田面积（英亩）",
    yield: "每英亩预期产量",
    price: "每公斤作物价格",
    humidity: "湿度（%）",
    nearby: "附近受感染的农田",
    upload: "上传作物图片",
    chooseImage: "从您的设备中选择图片。",
    remove: "删除图片",
    analyze: "分析作物",
    analyzing: "正在分析图片，请稍候...",
    results: "分析结果",
    crop: "作物：",
    disease: "病害：",
    confidence: "置信度：",
    severity: "严重程度：",
    healthy: "健康",
    mild: "轻度",
    moderate: "中度",
    severe: "重度",
    affectedArea: "受影响面积：",
    loss: "预计产量损失：",
    yieldQuantity: "预计产量损失数量：",
    cost: "预计经济损失：",
    urgency: "紧急程度：",
    low: "低",
    medium: "中",
    high: "高",
    critical: "极严重",
    spread: "传播风险：",
    treatment: "治疗计划",
    read: "朗读结果",
    priority: "标记为优先",
    treated: "标记为已治疗",
    history: "预测历史",
    refresh: "刷新历史",
    noHistory: "暂无预测历史。",
    delete: "删除",
    welcomeUser: "欢迎",
    loggingIn: "正在登录...",
    creating: "正在创建账户...",
    invalidImage: "请选择有效的图片。",
    imageSize: "图片大小必须小于10 MB。",
    uploadFirst: "请先上传作物图片。",
    noResult: "暂无数据",
    priorityDone: "此预测已标记为优先。",
    treatedDone: "此作物已标记为已治疗。",
    speechUnavailable: "语音功能不可用。",
    loginError: "请输入电子邮件和密码。",
    registerError: "请填写所有必填信息。",
    passwordLength: "密码至少需要8个字符。",
    passwordMismatch: "两次密码不一致。",
    deleteConfirm: "确定删除此预测吗？",
    registrationSuccess: "注册成功！请登录。",
    serverError: "服务器返回了无效响应。",
    healthyFarmerMessage:
      "模型判定该作物健康。请继续定期监测并采用良好的农业管理方法。",
    farmerMessage:
      "作物图像分析已完成。请查看检测到的病害，并参考以下处理建议。",
    treatmentIntro: "请按照以下建议管理检测到的作物病害。",
    treatmentInfo: "暂无治疗信息。",
    healthyTreatmentIntro: "根据此次预测，无需进行针对特定疾病的治疗。",
    healthyTreatmentPlan:
      "继续定期检查作物。\n保持适当灌溉和田间卫生。\n留意作物是否出现任何新症状。",
    lowConfidenceWarning:
      "预测置信度较低。请上传更清晰的作物图片或咨询农业专家。请勿仅依赖此结果。",
    treatmentInfo: "请按照建议的治疗方法进行处理。",
    networkError: "无法连接服务器。",
    priorityError: "无法更新优先状态。",
    treatedError: "无法更新治疗状态。",
  },

  ms: {
    welcome: "Selamat datang ke CropCare",
    intro: "Log masuk atau cipta akaun untuk meneruskan.",
    login: "Log Masuk",
    register: "Daftar",
    loginTitle: "Log masuk ke akaun anda",
    email: "Alamat e-mel",
    password: "Kata laluan",
    createTitle: "Cipta akaun baharu",
    fullName: "Nama penuh",
    confirmPassword: "Sahkan kata laluan",
    preferredLanguage: "Bahasa pilihan",
    createAccount: "Cipta Akaun",
    dashboard: "Papan Pemuka Pengesanan Penyakit Tanaman",
    logout: "Log Keluar",
    dashboardLanguage: "Bahasa papan pemuka",
    selectLanguage: "Pilih bahasa",
    farm: "Butiran Ladang",
    area: "Keluasan ladang (ekar)",
    yield: "Hasil dijangka setiap ekar",
    price: "Harga tanaman sekilogram",
    humidity: "Kelembapan (%)",
    nearby: "Ladang dijangkiti berhampiran",
    upload: "Muat Naik Imej Tanaman",
    chooseImage: "Pilih imej daripada peranti anda.",
    remove: "Buang Imej",
    analyze: "Analisis Tanaman",
    analyzing: "Imej tanaman sedang dianalisis. Sila tunggu...",
    results: "Keputusan Analisis",
    crop: "Tanaman:",
    disease: "Penyakit:",
    confidence: "Keyakinan:",
    severity: "Tahap keterukan:",
    healthy: "Sihat",
    mild: "Ringan",
    moderate: "Sederhana",
    severe: "Teruk",
    affectedArea: "Kawasan terjejas:",
    loss: "Anggaran kehilangan hasil:",
    yieldQuantity: "Anggaran jumlah kehilangan hasil:",
    cost: "Anggaran kerugian kewangan:",
    urgency: "Keutamaan:",
    low: "Rendah",
    medium: "Sederhana",
    high: "Tinggi",
    critical: "Kritikal",
    spread: "Risiko penyebaran:",
    treatment: "Pelan Rawatan",
    read: "Baca Keputusan",
    priority: "Tandakan Keutamaan",
    treated: "Tandakan Sebagai Dirawat",
    history: "Sejarah Ramalan",
    refresh: "Muat Semula Sejarah",
    noHistory: "Tiada sejarah ramalan tersedia.",
    delete: "Padam",
    welcomeUser: "Selamat datang",
    loggingIn: "Sedang log masuk...",
    creating: "Sedang mencipta akaun...",
    invalidImage: "Sila pilih imej yang sah.",
    imageSize: "Saiz imej mestilah kurang daripada 10 MB.",
    uploadFirst: "Sila muat naik imej tanaman terlebih dahulu.",
    noResult: "Tidak tersedia",
    priorityDone: "Ramalan ini telah ditandakan sebagai keutamaan.",
    treatedDone: "Tanaman ini telah ditandakan sebagai dirawat.",
    speechUnavailable: "Kemudahan suara tidak tersedia.",
    loginError: "Sila masukkan e-mel dan kata laluan anda.",
    registerError: "Sila lengkapkan semua maklumat yang diperlukan.",
    passwordLength: "Kata laluan mesti mempunyai sekurang-kurangnya 8 aksara.",
    passwordMismatch: "Kata laluan tidak sepadan.",
    deleteConfirm: "Padam ramalan ini?",
    registrationSuccess: "Pendaftaran berjaya! Sila log masuk.",
    serverError: "Pelayan memberikan respons yang tidak sah.",
    healthyFarmerMessage:
      "Model mengklasifikasikan tanaman ini sebagai sihat. Teruskan pemantauan secara berkala dan amalkan kaedah pertanian yang baik.",
    farmerMessage:
      "Imej tanaman telah dianalisis. Semak penyakit yang dikesan dan ikuti cadangan rawatan di bawah.",
    treatmentIntro:
      "Ikuti cadangan ini untuk mengawal penyakit tanaman yang dikesan.",
    treatmentInfo: "Maklumat rawatan tidak tersedia.",
    healthyTreatmentIntro:
      "Menurut ramalan ini, rawatan khusus untuk penyakit tidak diperlukan.",
    healthyTreatmentPlan:
      "Teruskan pemeriksaan tanaman secara berkala.\nPastikan pengairan yang sesuai dan kebersihan ladang.\nPantau tanaman untuk mengesan sebarang gejala baharu.",
    lowConfidenceWarning:
      "Tahap keyakinan ramalan adalah rendah. Sila muat naik imej tanaman yang lebih jelas atau rujuk pakar pertanian. Jangan bergantung pada keputusan ini sahaja.",
    treatmentInfo: "Ikuti panduan rawatan yang disyorkan.",
    networkError: "Tidak dapat menyambung ke pelayan.",
    priorityError: "Tidak dapat mengemas kini keutamaan.",
    treatedError: "Tidak dapat mengemas kini status rawatan.",
  },
};

function language() {
  return currentUser?.preferred_language || "en";
}

function translateTreatmentPlan(plan) {
  if (!Array.isArray(plan)) {
    return plan || "";
  }

  const translations = {
    en: {},
    ta: {
      "Inspect crops regularly for new symptoms.":
        "புதிய அறிகுறிகளுக்காக பயிர்களைத் தவறாமல் பரிசோதிக்கவும்.",
      "Maintain appropriate irrigation and field hygiene.":
        "சரியான நீர்ப்பாசனம் மற்றும் வயல் சுகாதாரத்தைப் பராமரிக்கவும்.",
      "Use healthy planting material and monitor crop growth.":
        "ஆரோக்கியமான நடவுப் பொருட்களைப் பயன்படுத்தி பயிர் வளர்ச்சியைக் கண்காணிக்கவும்.",
      "Remove fallen infected leaves and plant debris where practical.":
        "முடிந்தவரை கீழே விழுந்த நோயுற்ற இலைகள் மற்றும் தாவரக் கழிவுகளை அகற்றவும்.",
      "Prune appropriately to improve airflow through the canopy.":
        "காற்றோட்டத்தை மேம்படுத்த சரியான முறையில் கிளைகளை வெட்டவும்.",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "இலைகள் நீண்ட நேரம் ஈரமாக இருப்பதைத் தவிர்க்கவும்.",
      "Ask a local agricultural expert about approved disease-management options.":
        "அங்கீகரிக்கப்பட்ட நோய் மேலாண்மை முறைகள் குறித்து உள்ளூர் வேளாண் நிபுணரிடம் ஆலோசனை பெறவும்.",
      "Remove and safely dispose of affected fruit and plant debris.":
        "பாதிக்கப்பட்ட பழங்கள் மற்றும் தாவரக் கழிவுகளை அகற்றி பாதுகாப்பாக அப்புறப்படுத்தவும்.",
      "Prune infected branches where appropriate.":
        "தேவையான இடங்களில் பாதிக்கப்பட்ட கிளைகளை வெட்டவும்.",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "காற்றோட்டத்தை மேம்படுத்தி இலைகள் தேவையின்றி ஈரமாக இருப்பதைத் தவிர்க்கவும்.",
      "Monitor the crop for new lesions and fruit symptoms.":
        "புதிய காயங்கள் மற்றும் பழ அறிகுறிகளுக்காக பயிரைக் கண்காணிக்கவும்.",
      "Inspect leaves and fruit for additional rust symptoms.":
        "கூடுதல் துரு நோய் அறிகுறிகளுக்காக இலைகள் மற்றும் பழங்களைப் பரிசோதிக்கவும்.",
      "Remove severely affected plant material where appropriate.":
        "கடுமையாகப் பாதிக்கப்பட்ட தாவரப் பகுதிகளை அகற்றவும்.",
      "Improve orchard sanitation and monitor nearby host plants.":
        "தோட்டத்தின் சுகாதாரத்தை மேம்படுத்தி அருகிலுள்ள புரவலன் தாவரங்களைக் கண்காணிக்கவும்.",
      "Consult a local horticultural expert about suitable management.":
        "பொருத்தமான மேலாண்மை முறைகளுக்கு உள்ளூர் தோட்டக்கலை நிபுணரை அணுகவும்.",
      "Remove severely affected leaves where appropriate.":
        "கடுமையாகப் பாதிக்கப்பட்ட இலைகளைத் தேவையான இடங்களில் அகற்றவும்.",
      "Improve airflow by maintaining suitable plant spacing.":
        "சரியான தாவர இடைவெளியைப் பராமரித்து காற்றோட்டத்தை மேம்படுத்தவும்.",
      "Avoid excessive nitrogen fertilization.":
        "அதிகப்படியான நைட்ரஜன் உரமிடுவதைத் தவிர்க்கவும்.",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "உள்ளூரில் அங்கீகரிக்கப்பட்ட பூஞ்சை நோய் மேலாண்மை முறைகள் குறித்து வேளாண் நிபுணரிடம் ஆலோசனை பெறவும்.",
      "Remove heavily infected crop residue where practical.":
        "முடிந்தவரை அதிகமாக நோய்த்தொற்றுள்ள பயிர் எச்சங்களை அகற்றவும்.",
      "Rotate crops with suitable non-host crops when possible.":
        "முடிந்தால் பொருத்தமான புரவலன் அல்லாத பயிர்களுடன் பயிர் சுழற்சி செய்யவும்.",
      "Maintain recommended plant spacing for better airflow.":
        "சிறந்த காற்றோட்டத்திற்குப் பரிந்துரைக்கப்பட்ட தாவர இடைவெளியைப் பராமரிக்கவும்.",
      "Monitor lower leaves for increasing lesions.":
        "அதிகரிக்கும் நோய்ப் புள்ளிகளுக்காக கீழ் இலைகளைக் கண்காணிக்கவும்.",
      "Inspect leaves regularly for new rust pustules.":
        "புதிய துரு நோய் கொப்புளங்களுக்காக இலைகளைத் தவறாமல் பரிசோதிக்கவும்.",
      "Monitor disease development across the field.":
        "முழு வயலிலும் நோய் வளர்ச்சியைக் கண்காணிக்கவும்.",
      "Use resistant varieties in future planting where available.":
        "கிடைக்கும்போது எதிர்ப்புத் திறன் கொண்ட ரகங்களை எதிர்கால நடவுக்குப் பயன்படுத்தவும்.",
      "Consult an agricultural expert about locally approved management options.":
        "உள்ளூரில் அங்கீகரிக்கப்பட்ட மேலாண்மை முறைகள் குறித்து வேளாண் நிபுணரிடம் ஆலோசனை பெறவும்.",
      "Monitor leaves for expanding elongated lesions.":
        "நீளமான நோய்ப் புள்ளிகள் விரிவடைகிறதா என இலைகளைக் கண்காணிக்கவும்.",
      "Manage infected crop residue appropriately.":
        "நோய்த்தொற்றுள்ள பயிர் எச்சங்களைச் சரியான முறையில் மேலாண்மை செய்யவும்.",
      "Consider crop rotation and resistant varieties in future seasons.":
        "எதிர்கால பருவங்களில் பயிர் சுழற்சி மற்றும் எதிர்ப்புத் திறன் கொண்ட ரகங்களைப் பயன்படுத்துவதைக் கருத்தில் கொள்ளவும்.",
      "Seek local agricultural advice if symptoms continue spreading.":
        "அறிகுறிகள் தொடர்ந்து பரவினால் உள்ளூர் வேளாண் ஆலோசனையைப் பெறவும்.",
      "Prune affected grapevine parts only where appropriate.":
        "தேவையான இடங்களில் மட்டுமே பாதிக்கப்பட்ட திராட்சைக் கொடிப் பகுதிகளை வெட்டவும்.",
      "Remove severely damaged plant material safely.":
        "கடுமையாகச் சேதமடைந்த தாவரப் பகுதிகளைப் பாதுகாப்பாக அகற்றவும்.",
      "Avoid creating unnecessary pruning wounds.":
        "தேவையற்ற வெட்டுக் காயங்களை ஏற்படுத்துவதைத் தவிர்க்கவும்.",
      "Consult a grapevine specialist for diagnosis and management.":
        "நோயறிதல் மற்றும் மேலாண்மைக்காக திராட்சைத் தோட்ட நிபுணரை அணுகவும்.",
      "Remove severely affected leaves where practical.":
        "முடிந்தவரை கடுமையாகப் பாதிக்கப்பட்ட இலைகளை அகற்றவும்.",
      "Maintain suitable spacing and canopy airflow.":
        "பொருத்தமான இடைவெளி மற்றும் தாவரக் காற்றோட்டத்தைப் பராமரிக்கவும்.",
      "Avoid overhead irrigation where possible.":
        "முடிந்தவரை மேலிருந்து நீர்ப்பாசனம் செய்வதைத் தவிர்க்கவும்.",
      "Monitor nearby grapevines for additional symptoms.":
        "கூடுதல் அறிகுறிகளுக்காக அருகிலுள்ள திராட்சைக் கொடிகளைக் கண்காணிக்கவும்.",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "சந்தேகிக்கப்படும் நோயை வேளாண் நிபுணர் மூலம் உறுதிப்படுத்த ஏற்பாடு செய்யவும்.",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "சிட்ரஸ் மரங்களில் இலை மற்றும் பழங்களின் தனித்துவமான அறிகுறிகளைப் பரிசோதிக்கவும்.",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "உள்ளூரில் பரிந்துரைக்கப்பட்ட முறைகளைப் பயன்படுத்தி சைலிட் பூச்சிகளைக் கண்காணித்து கட்டுப்படுத்தவும்.",
      "Follow local agricultural guidance on affected tree management.":
        "பாதிக்கப்பட்ட மரங்களை மேலாண்மை செய்வதற்கு உள்ளூர் வேளாண் வழிகாட்டுதலைப் பின்பற்றவும்.",
      "Avoid handling plants while leaves are wet.":
        "இலைகள் ஈரமாக இருக்கும்போது தாவரங்களைக் கையாள்வதைத் தவிர்க்கவும்.",
      "Clean tools between affected and healthy plants.":
        "பாதிக்கப்பட்ட மற்றும் ஆரோக்கியமான தாவரங்களுக்கு இடையில் கருவிகளைச் சுத்தம் செய்யவும்.",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "ஆரோக்கியமான விதைகள் அல்லது நடவுப் பொருட்களைப் பயன்படுத்தி வேளாண் நிபுணரை அணுகவும்.",
      "Remove heavily affected lower leaves where appropriate.":
        "கடுமையாகப் பாதிக்கப்பட்ட கீழ் இலைகளைத் தேவையான இடங்களில் அகற்றவும்.",
      "Avoid overhead watering and prolonged leaf wetness.":
        "மேலிருந்து நீர் தெளிப்பதையும் இலைகள் நீண்ட நேரம் ஈரமாக இருப்பதையும் தவிர்க்கவும்.",
      "Maintain adequate plant spacing and field sanitation.":
        "போதுமான தாவர இடைவெளி மற்றும் வயல் சுகாதாரத்தைப் பராமரிக்கவும்.",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "லேட் ப்ளைட் விரைவாகப் பரவக்கூடும் என்பதால் உடனடியாக நோயை உறுதிப்படுத்தவும்.",
      "Avoid handling wet plants and reduce leaf wetness.":
        "ஈரமான தாவரங்களைக் கையாள்வதைத் தவிர்த்து இலை ஈரப்பதத்தைக் குறைக்கவும்.",
      "Remove severely affected plant material safely according to local guidance.":
        "உள்ளூர் வழிகாட்டுதலின்படி கடுமையாகப் பாதிக்கப்பட்ட தாவரப் பகுதிகளைப் பாதுகாப்பாக அகற்றவும்.",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "பொருத்தமான கட்டுப்பாட்டு முறைகள் குறித்து உடனடியாக உள்ளூர் வேளாண் நிபுணரிடம் ஆலோசனை பெறவும்.",
      "Improve ventilation and airflow around plants.":
        "தாவரங்களைச் சுற்றியுள்ள காற்றோட்டத்தை மேம்படுத்தவும்.",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "அதிக ஈரப்பதத்தையும் இலைகள் நீண்ட நேரம் ஈரமாக இருப்பதையும் தவிர்க்கவும்.",
      "Monitor greenhouse or field conditions regularly.":
        "பசுமைக்குடில் அல்லது வயல் நிலைமைகளைத் தவறாமல் கண்காணிக்கவும்.",
      "Remove infected lower leaves and crop debris where practical.":
        "முடிந்தவரை நோய்த்தொற்றுள்ள கீழ் இலைகள் மற்றும் பயிர் எச்சங்களை அகற்றவும்.",
      "Avoid splashing water onto leaves.":
        "இலைகளின் மீது நீர் தெறிப்பதைத் தவிர்க்கவும்.",
      "Maintain suitable spacing for better airflow.":
        "சிறந்த காற்றோட்டத்திற்குப் பொருத்தமான இடைவெளியைப் பராமரிக்கவும்.",
      "Rotate crops and monitor new growth.":
        "பயிர் சுழற்சி செய்து புதிய வளர்ச்சியைக் கண்காணிக்கவும்.",
      "Inspect the undersides of leaves for mites and webbing.":
        "இலைகளின் அடிப்பகுதியில் பூச்சிகள் மற்றும் சிலந்தி வலைகள் உள்ளனவா எனப் பரிசோதிக்கவும்.",
      "Monitor mite populations regularly.":
        "சிலந்திப் பூச்சிகளின் எண்ணிக்கையைத் தவறாமல் கண்காணிக்கவும்.",
      "Protect beneficial predatory insects where possible.":
        "முடிந்தவரை பயனுள்ள இரை உண்ணும் பூச்சிகளைப் பாதுகாக்கவும்.",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "உள்ளூரில் அங்கீகரிக்கப்பட்ட சிலந்திப் பூச்சி மேலாண்மை முறைகள் குறித்து வேளாண் நிபுணரை அணுகவும்.",
      "Improve airflow through suitable plant spacing.":
        "பொருத்தமான தாவர இடைவெளி மூலம் காற்றோட்டத்தை மேம்படுத்தவும்.",
      "Monitor nearby plants for expanding lesions.":
        "விரிவடையும் நோய்ப் புள்ளிகளுக்காக அருகிலுள்ள தாவரங்களைக் கண்காணிக்கவும்.",
      "Inspect plants for yellowing, curling and stunted growth.":
        "இலை மஞ்சளாதல், சுருட்டுதல் மற்றும் வளர்ச்சி குன்றுதல் ஆகிய அறிகுறிகளைப் பரிசோதிக்கவும்.",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "உள்ளூரில் பரிந்துரைக்கப்பட்ட முறைகளைப் பயன்படுத்தி வெள்ளை ஈக்களைக் கண்காணித்து கட்டுப்படுத்தவும்.",
      "Remove severely affected plants when advised by an agricultural expert.":
        "வேளாண் நிபுணரின் ஆலோசனையின்படி கடுமையாகப் பாதிக்கப்பட்ட தாவரங்களை அகற்றவும்.",
      "Use healthy planting material and suitable resistant varieties where available.":
        "கிடைக்கும்போது ஆரோக்கியமான நடவுப் பொருட்கள் மற்றும் எதிர்ப்புத் திறன் கொண்ட ரகங்களைப் பயன்படுத்தவும்.",
      "Clean tools and hands after handling suspected infected plants.":
        "நோய்த்தொற்று இருக்கலாம் எனச் சந்தேகிக்கப்படும் தாவரங்களைக் கையாண்ட பிறகு கருவிகளையும் கைகளையும் சுத்தம் செய்யவும்.",
      "Avoid reusing contaminated plant material.":
        "மாசுபட்ட தாவரப் பொருட்களை மீண்டும் பயன்படுத்துவதைத் தவிர்க்கவும்.",
      "Use certified healthy seeds and monitor nearby plants.":
        "சான்றளிக்கப்பட்ட ஆரோக்கியமான விதைகளைப் பயன்படுத்தி அருகிலுள்ள தாவரங்களைக் கண்காணிக்கவும்.",
      "Inspect the affected crop and confirm the symptoms.":
        "பாதிக்கப்பட்ட பயிரைப் பரிசோதித்து அறிகுறிகளை உறுதிப்படுத்தவும்.",
      "Remove severely damaged plant material where appropriate.":
        "தேவையான இடங்களில் கடுமையாகச் சேதமடைந்த தாவரப் பகுதிகளை அகற்றவும்.",
      "Maintain field hygiene and monitor nearby plants.":
        "வயல் சுகாதாரத்தைப் பராமரித்து அருகிலுள்ள தாவரங்களைக் கண்காணிக்கவும்.",
      "Consult a local agricultural expert before selecting treatment.":
        "சிகிச்சையைத் தேர்ந்தெடுப்பதற்கு முன் உள்ளூர் வேளாண் நிபுணரை அணுகவும்.",
    },

    hi: {
      "Inspect crops regularly for new symptoms.":
        "नए लक्षणों के लिए फसलों की नियमित जाँच करें।",
      "Maintain appropriate irrigation and field hygiene.":
        "उचित सिंचाई और खेत की स्वच्छता बनाए रखें।",
      "Use healthy planting material and monitor crop growth.":
        "स्वस्थ रोपण सामग्री का उपयोग करें और फसल की वृद्धि पर नज़र रखें।",
      "Remove fallen infected leaves and plant debris where practical.":
        "जहाँ संभव हो, गिरी हुई संक्रमित पत्तियों और पौधों के अवशेषों को हटाएँ।",
      "Prune appropriately to improve airflow through the canopy.":
        "पौधों में हवा का प्रवाह बेहतर बनाने के लिए उचित छँटाई करें।",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "जहाँ संभव हो, पत्तियों को लंबे समय तक गीला रहने से बचाएँ।",
      "Ask a local agricultural expert about approved disease-management options.":
        "स्वीकृत रोग प्रबंधन विकल्पों के लिए स्थानीय कृषि विशेषज्ञ से सलाह लें।",
      "Remove and safely dispose of affected fruit and plant debris.":
        "प्रभावित फलों और पौधों के अवशेषों को हटाकर सुरक्षित रूप से नष्ट करें।",
      "Prune infected branches where appropriate.":
        "जहाँ आवश्यक हो, संक्रमित शाखाओं की छँटाई करें।",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "पौधों में हवा का प्रवाह बेहतर बनाएँ और पत्तियों को अनावश्यक रूप से गीला होने से बचाएँ।",
      "Monitor the crop for new lesions and fruit symptoms.":
        "नए घावों और फलों के लक्षणों के लिए फसल की निगरानी करें।",
      "Inspect leaves and fruit for additional rust symptoms.":
        "जंग रोग के अतिरिक्त लक्षणों के लिए पत्तियों और फलों की जाँच करें।",
      "Remove severely affected plant material where appropriate.":
        "गंभीर रूप से प्रभावित पौधों के हिस्सों को हटाएँ।",
      "Improve orchard sanitation and monitor nearby host plants.":
        "बाग की स्वच्छता सुधारें और आसपास के मेजबान पौधों की निगरानी करें।",
      "Consult a local horticultural expert about suitable management.":
        "उचित प्रबंधन के लिए स्थानीय बागवानी विशेषज्ञ से सलाह लें।",
      "Remove severely affected leaves where appropriate.":
        "गंभीर रूप से प्रभावित पत्तियों को हटाएँ।",
      "Improve airflow by maintaining suitable plant spacing.":
        "उचित पौधों की दूरी बनाए रखकर हवा का प्रवाह बेहतर करें।",
      "Avoid excessive nitrogen fertilization.":
        "अत्यधिक नाइट्रोजन उर्वरक का उपयोग न करें।",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "स्थानीय रूप से स्वीकृत फफूंदी प्रबंधन विकल्पों के लिए कृषि विशेषज्ञ से सलाह लें।",
      "Remove heavily infected crop residue where practical.":
        "जहाँ संभव हो, अधिक संक्रमित फसल अवशेषों को हटाएँ।",
      "Rotate crops with suitable non-host crops when possible.":
        "संभव हो तो उपयुक्त गैर-मेजबान फसलों के साथ फसल चक्र अपनाएँ।",
      "Maintain recommended plant spacing for better airflow.":
        "बेहतर हवा के प्रवाह के लिए अनुशंसित पौधों की दूरी बनाए रखें।",
      "Monitor lower leaves for increasing lesions.":
        "बढ़ते घावों के लिए निचली पत्तियों की निगरानी करें।",
      "Inspect leaves regularly for new rust pustules.":
        "जंग रोग के नए फफोलों के लिए पत्तियों की नियमित जाँच करें।",
      "Monitor disease development across the field.":
        "पूरे खेत में रोग के विकास की निगरानी करें।",
      "Use resistant varieties in future planting where available.":
        "उपलब्ध होने पर भविष्य में रोग-प्रतिरोधी किस्मों का उपयोग करें।",
      "Consult an agricultural expert about locally approved management options.":
        "स्थानीय रूप से स्वीकृत प्रबंधन विकल्पों के लिए कृषि विशेषज्ञ से सलाह लें।",
      "Monitor leaves for expanding elongated lesions.":
        "बढ़ते हुए लंबे घावों के लिए पत्तियों की निगरानी करें।",
      "Manage infected crop residue appropriately.":
        "संक्रमित फसल अवशेषों का उचित प्रबंधन करें।",
      "Consider crop rotation and resistant varieties in future seasons.":
        "भविष्य के मौसमों में फसल चक्र और रोग-प्रतिरोधी किस्मों पर विचार करें।",
      "Seek local agricultural advice if symptoms continue spreading.":
        "यदि लक्षण फैलते रहें तो स्थानीय कृषि सलाह लें।",
      "Prune affected grapevine parts only where appropriate.":
        "जहाँ आवश्यक हो, केवल प्रभावित अंगूर की बेल के हिस्सों की छँटाई करें।",
      "Remove severely damaged plant material safely.":
        "गंभीर रूप से क्षतिग्रस्त पौधों के हिस्सों को सुरक्षित रूप से हटाएँ।",
      "Avoid creating unnecessary pruning wounds.":
        "अनावश्यक छँटाई के घाव बनाने से बचें।",
      "Consult a grapevine specialist for diagnosis and management.":
        "रोग की पहचान और प्रबंधन के लिए अंगूर की बेल के विशेषज्ञ से सलाह लें।",
      "Maintain suitable spacing and canopy airflow.":
        "उचित दूरी और पौधों में हवा का प्रवाह बनाए रखें।",
      "Avoid overhead irrigation where possible.":
        "जहाँ संभव हो, ऊपर से सिंचाई करने से बचें।",
      "Monitor nearby grapevines for additional symptoms.":
        "अतिरिक्त लक्षणों के लिए आसपास की अंगूर की बेलों की निगरानी करें।",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "संदिग्ध रोग की पुष्टि कृषि विशेषज्ञ से करवाएँ।",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "खट्टे फलों के पेड़ों में पत्तियों और फलों के विशिष्ट लक्षणों की जाँच करें।",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "स्थानीय रूप से अनुशंसित तरीकों से साइलिड कीटों की निगरानी और नियंत्रण करें।",
      "Follow local agricultural guidance on affected tree management.":
        "प्रभावित पेड़ों के प्रबंधन के लिए स्थानीय कृषि मार्गदर्शन का पालन करें।",
      "Avoid handling plants while leaves are wet.":
        "पत्तियाँ गीली होने पर पौधों को छूने से बचें।",
      "Clean tools between affected and healthy plants.":
        "प्रभावित और स्वस्थ पौधों के बीच औजारों को साफ करें।",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "स्वस्थ बीज या रोपण सामग्री का उपयोग करें और कृषि विशेषज्ञ से सलाह लें।",
      "Remove heavily affected lower leaves where appropriate.":
        "जहाँ आवश्यक हो, गंभीर रूप से प्रभावित निचली पत्तियों को हटाएँ।",
      "Avoid overhead watering and prolonged leaf wetness.":
        "ऊपर से पानी देने और पत्तियों को लंबे समय तक गीला रखने से बचें।",
      "Maintain adequate plant spacing and field sanitation.":
        "पर्याप्त पौधों की दूरी और खेत की स्वच्छता बनाए रखें।",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "लेट ब्लाइट तेजी से फैल सकता है, इसलिए तुरंत इसकी पुष्टि करवाएँ।",
      "Avoid handling wet plants and reduce leaf wetness.":
        "गीले पौधों को छूने से बचें और पत्तियों की नमी कम करें।",
      "Remove severely affected plant material safely according to local guidance.":
        "स्थानीय मार्गदर्शन के अनुसार गंभीर रूप से प्रभावित पौधों के हिस्सों को सुरक्षित रूप से हटाएँ।",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "उपयुक्त नियंत्रण उपायों के लिए तुरंत स्थानीय कृषि विशेषज्ञ से सलाह लें।",
      "Improve ventilation and airflow around plants.":
        "पौधों के आसपास वायु संचार और हवा का प्रवाह बेहतर करें।",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "अत्यधिक नमी और पत्तियों को लंबे समय तक गीला रखने से बचें।",
      "Monitor greenhouse or field conditions regularly.":
        "ग्रीनहाउस या खेत की स्थितियों की नियमित निगरानी करें।",
      "Remove infected lower leaves and crop debris where practical.":
        "जहाँ संभव हो, संक्रमित निचली पत्तियों और फसल अवशेषों को हटाएँ।",
      "Avoid splashing water onto leaves.":
        "पत्तियों पर पानी के छींटे पड़ने से बचाएँ।",
      "Maintain suitable spacing for better airflow.":
        "बेहतर हवा के प्रवाह के लिए उचित दूरी बनाए रखें।",
      "Rotate crops and monitor new growth.":
        "फसल चक्र अपनाएँ और नई वृद्धि की निगरानी करें।",
      "Inspect the undersides of leaves for mites and webbing.":
        "पत्तियों की निचली सतह पर माइट्स और जाल की जाँच करें।",
      "Monitor mite populations regularly.":
        "माइट्स की संख्या की नियमित निगरानी करें।",
      "Protect beneficial predatory insects where possible.":
        "जहाँ संभव हो, लाभकारी शिकारी कीटों की रक्षा करें।",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "स्थानीय रूप से स्वीकृत माइट नियंत्रण विकल्पों के लिए कृषि विशेषज्ञ से सलाह लें।",
      "Improve airflow through suitable plant spacing.":
        "उचित पौधों की दूरी से हवा का प्रवाह बेहतर करें।",
      "Monitor nearby plants for expanding lesions.":
        "बढ़ते घावों के लिए आसपास के पौधों की निगरानी करें।",
      "Inspect plants for yellowing, curling and stunted growth.":
        "पत्तियों के पीलेपन, मुड़ने और पौधों की रुकी हुई वृद्धि की जाँच करें।",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "स्थानीय रूप से अनुशंसित तरीकों से सफेद मक्खियों की निगरानी और नियंत्रण करें।",
      "Remove severely affected plants when advised by an agricultural expert.":
        "कृषि विशेषज्ञ की सलाह पर गंभीर रूप से प्रभावित पौधों को हटाएँ।",
      "Use healthy planting material and suitable resistant varieties where available.":
        "जहाँ उपलब्ध हों, स्वस्थ रोपण सामग्री और रोग-प्रतिरोधी किस्मों का उपयोग करें।",
      "Clean tools and hands after handling suspected infected plants.":
        "संक्रमित पौधों को छूने के बाद औजारों और हाथों को साफ करें।",
      "Avoid reusing contaminated plant material.":
        "दूषित पौधों की सामग्री का दोबारा उपयोग न करें।",
      "Use certified healthy seeds and monitor nearby plants.":
        "प्रमाणित स्वस्थ बीजों का उपयोग करें और आसपास के पौधों की निगरानी करें।",
      "Inspect the affected crop and confirm the symptoms.":
        "प्रभावित फसल की जाँच करें और लक्षणों की पुष्टि करें।",
      "Remove severely damaged plant material where appropriate.":
        "जहाँ आवश्यक हो, गंभीर रूप से क्षतिग्रस्त पौधों के हिस्सों को हटाएँ।",
      "Maintain field hygiene and monitor nearby plants.":
        "खेत की स्वच्छता बनाए रखें और आसपास के पौधों की निगरानी करें।",
      "Consult a local agricultural expert before selecting treatment.":
        "उपचार चुनने से पहले स्थानीय कृषि विशेषज्ञ से सलाह लें।",
    },

    te: {
      "Inspect crops regularly for new symptoms.":
        "కొత్త లక్షణాల కోసం పంటలను క్రమం తప్పకుండా పరిశీలించండి.",
      "Maintain appropriate irrigation and field hygiene.":
        "సరైన నీటిపారుదల మరియు పొలం పరిశుభ్రతను నిర్వహించండి.",
      "Use healthy planting material and monitor crop growth.":
        "ఆరోగ్యకరమైన నాటే పదార్థాలను ఉపయోగించి పంట పెరుగుదలను గమనించండి.",
      "Remove fallen infected leaves and plant debris where practical.":
        "సాధ్యమైన చోట పడిపోయిన వ్యాధిగ్రస్త ఆకులు మరియు మొక్కల వ్యర్థాలను తొలగించండి.",
      "Prune appropriately to improve airflow through the canopy.":
        "మొక్కల మధ్య గాలి ప్రసరణ మెరుగుపడేలా తగిన కొమ్మల కత్తిరింపు చేయండి.",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "సాధ్యమైన చోట ఆకులు ఎక్కువసేపు తడిగా ఉండకుండా చూడండి.",
      "Ask a local agricultural expert about approved disease-management options.":
        "ఆమోదించబడిన వ్యాధి నిర్వహణ పద్ధతుల కోసం స్థానిక వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
      "Remove and safely dispose of affected fruit and plant debris.":
        "ప్రభావిత పండ్లు మరియు మొక్కల వ్యర్థాలను తొలగించి సురక్షితంగా పారవేయండి.",
      "Prune infected branches where appropriate.":
        "అవసరమైన చోట వ్యాధిగ్రస్త కొమ్మలను కత్తిరించండి.",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "మొక్కల మధ్య గాలి ప్రసరణను మెరుగుపరచి ఆకులు అనవసరంగా తడిగా ఉండకుండా చూడండి.",
      "Monitor the crop for new lesions and fruit symptoms.":
        "కొత్త మచ్చలు మరియు పండ్ల లక్షణాల కోసం పంటను గమనించండి.",
      "Inspect leaves and fruit for additional rust symptoms.":
        "అదనపు తుప్పు వ్యాధి లక్షణాల కోసం ఆకులు మరియు పండ్లను పరిశీలించండి.",
      "Remove severely affected plant material where appropriate.":
        "తీవ్రంగా ప్రభావితమైన మొక్కల భాగాలను అవసరమైన చోట తొలగించండి.",
      "Improve orchard sanitation and monitor nearby host plants.":
        "తోట పరిశుభ్రతను మెరుగుపరచి సమీపంలోని ఆతిథ్య మొక్కలను గమనించండి.",
      "Consult a local horticultural expert about suitable management.":
        "తగిన నిర్వహణ కోసం స్థానిక ఉద్యాన నిపుణుడిని సంప్రదించండి.",
      "Remove severely affected leaves where appropriate.":
        "తీవ్రంగా ప్రభావితమైన ఆకులను అవసరమైన చోట తొలగించండి.",
      "Improve airflow by maintaining suitable plant spacing.":
        "తగిన మొక్కల మధ్య దూరాన్ని పాటించి గాలి ప్రసరణను మెరుగుపరచండి.",
      "Avoid excessive nitrogen fertilization.":
        "అధిక నత్రజని ఎరువుల వినియోగాన్ని నివారించండి.",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "స్థానికంగా ఆమోదించబడిన బూజు వ్యాధి నిర్వహణ పద్ధతుల కోసం వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
      "Remove heavily infected crop residue where practical.":
        "సాధ్యమైన చోట అధికంగా వ్యాధి సోకిన పంట అవశేషాలను తొలగించండి.",
      "Rotate crops with suitable non-host crops when possible.":
        "సాధ్యమైనప్పుడు తగిన ఆతిథ్య పంటలు కాని పంటలతో పంట మార్పిడి చేయండి.",
      "Maintain recommended plant spacing for better airflow.":
        "మెరుగైన గాలి ప్రసరణ కోసం సిఫార్సు చేసిన మొక్కల దూరాన్ని పాటించండి.",
      "Monitor lower leaves for increasing lesions.":
        "పెరుగుతున్న మచ్చల కోసం దిగువ ఆకులను గమనించండి.",
      "Inspect leaves regularly for new rust pustules.":
        "కొత్త తుప్పు వ్యాధి పొక్కుల కోసం ఆకులను క్రమం తప్పకుండా పరిశీలించండి.",
      "Monitor disease development across the field.":
        "పొలం అంతటా వ్యాధి అభివృద్ధిని గమనించండి.",
      "Use resistant varieties in future planting where available.":
        "అందుబాటులో ఉన్నప్పుడు భవిష్యత్తు నాట్లలో వ్యాధి నిరోధక రకాలను ఉపయోగించండి.",
      "Consult an agricultural expert about locally approved management options.":
        "స్థానికంగా ఆమోదించబడిన నిర్వహణ పద్ధతుల కోసం వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
      "Monitor leaves for expanding elongated lesions.":
        "పొడవైన మచ్చలు విస్తరిస్తున్నాయా అని ఆకులను గమనించండి.",
      "Manage infected crop residue appropriately.":
        "వ్యాధి సోకిన పంట అవశేషాలను తగిన విధంగా నిర్వహించండి.",
      "Consider crop rotation and resistant varieties in future seasons.":
        "భవిష్యత్తు పంటకాలంలో పంట మార్పిడి మరియు నిరోధక రకాలను పరిగణించండి.",
      "Seek local agricultural advice if symptoms continue spreading.":
        "లక్షణాలు వ్యాప్తి చెందుతూనే ఉంటే స్థానిక వ్యవసాయ సలహా పొందండి.",
      "Prune affected grapevine parts only where appropriate.":
        "అవసరమైన చోట మాత్రమే ప్రభావిత ద్రాక్ష తీగ భాగాలను కత్తిరించండి.",
      "Remove severely damaged plant material safely.":
        "తీవ్రంగా దెబ్బతిన్న మొక్కల భాగాలను సురక్షితంగా తొలగించండి.",
      "Avoid creating unnecessary pruning wounds.":
        "అవసరం లేని కత్తిరింపు గాయాలను నివారించండి.",
      "Consult a grapevine specialist for diagnosis and management.":
        "వ్యాధి నిర్ధారణ మరియు నిర్వహణ కోసం ద్రాక్ష నిపుణుడిని సంప్రదించండి.",
      "Maintain suitable spacing and canopy airflow.":
        "తగిన మొక్కల దూరం మరియు గాలి ప్రసరణను నిర్వహించండి.",
      "Avoid overhead irrigation where possible.":
        "సాధ్యమైన చోట పై నుంచి నీటిపారుదల చేయడాన్ని నివారించండి.",
      "Monitor nearby grapevines for additional symptoms.":
        "అదనపు లక్షణాల కోసం సమీపంలోని ద్రాక్ష తీగలను గమనించండి.",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "సందేహాస్పద వ్యాధిని వ్యవసాయ నిపుణుడితో నిర్ధారించుకోండి.",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "సిట్రస్ చెట్లలో ప్రత్యేకమైన ఆకు మరియు పండు లక్షణాలను పరిశీలించండి.",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "స్థానికంగా సిఫార్సు చేసిన పద్ధతులతో సైలిడ్ పురుగులను గమనించి నియంత్రించండి.",
      "Follow local agricultural guidance on affected tree management.":
        "ప్రభావిత చెట్ల నిర్వహణకు స్థానిక వ్యవసాయ మార్గదర్శకాలను అనుసరించండి.",
      "Avoid handling plants while leaves are wet.":
        "ఆకులు తడిగా ఉన్నప్పుడు మొక్కలను తాకడం నివారించండి.",
      "Clean tools between affected and healthy plants.":
        "ప్రభావిత మరియు ఆరోగ్యకరమైన మొక్కల మధ్య పనిముట్లను శుభ్రం చేయండి.",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "ఆరోగ్యకరమైన విత్తనాలు లేదా నాటే పదార్థాలను ఉపయోగించి వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
      "Remove heavily affected lower leaves where appropriate.":
        "తీవ్రంగా ప్రభావితమైన దిగువ ఆకులను అవసరమైన చోట తొలగించండి.",
      "Avoid overhead watering and prolonged leaf wetness.":
        "పై నుంచి నీరు పోయడం మరియు ఆకులు ఎక్కువసేపు తడిగా ఉండడాన్ని నివారించండి.",
      "Maintain adequate plant spacing and field sanitation.":
        "తగిన మొక్కల దూరం మరియు పొలం పరిశుభ్రతను నిర్వహించండి.",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "లేట్ బ్లైట్ వేగంగా వ్యాపించవచ్చు కాబట్టి వెంటనే వ్యాధిని నిర్ధారించుకోండి.",
      "Avoid handling wet plants and reduce leaf wetness.":
        "తడి మొక్కలను తాకడం నివారించి ఆకుల తేమను తగ్గించండి.",
      "Remove severely affected plant material safely according to local guidance.":
        "స్థానిక మార్గదర్శకాల ప్రకారం తీవ్రంగా ప్రభావితమైన మొక్కల భాగాలను సురక్షితంగా తొలగించండి.",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "తగిన నియంత్రణ చర్యల కోసం వెంటనే స్థానిక వ్యవసాయ నిపుణుడి సలహా పొందండి.",
      "Improve ventilation and airflow around plants.":
        "మొక్కల చుట్టూ గాలి ప్రసరణను మెరుగుపరచండి.",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "అధిక తేమ మరియు ఆకులు ఎక్కువసేపు తడిగా ఉండడాన్ని నివారించండి.",
      "Monitor greenhouse or field conditions regularly.":
        "గ్రీన్‌హౌస్ లేదా పొలం పరిస్థితులను క్రమం తప్పకుండా గమనించండి.",
      "Remove infected lower leaves and crop debris where practical.":
        "సాధ్యమైన చోట వ్యాధి సోకిన దిగువ ఆకులు మరియు పంట అవశేషాలను తొలగించండి.",
      "Avoid splashing water onto leaves.": "ఆకులపై నీరు చిమ్మకుండా చూడండి.",
      "Maintain suitable spacing for better airflow.":
        "మెరుగైన గాలి ప్రసరణ కోసం తగిన దూరాన్ని పాటించండి.",
      "Rotate crops and monitor new growth.":
        "పంట మార్పిడి చేసి కొత్త పెరుగుదలను గమనించండి.",
      "Inspect the undersides of leaves for mites and webbing.":
        "ఆకుల అడుగు భాగంలో పురుగులు మరియు సాలెగూడు వంటి నిర్మాణాలు ఉన్నాయా చూడండి.",
      "Monitor mite populations regularly.":
        "మైట్ పురుగుల సంఖ్యను క్రమం తప్పకుండా గమనించండి.",
      "Protect beneficial predatory insects where possible.":
        "సాధ్యమైన చోట ఉపయోగకరమైన వేటాడే కీటకాలను రక్షించండి.",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "స్థానికంగా ఆమోదించబడిన మైట్ నియంత్రణ పద్ధతుల కోసం వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
      "Improve airflow through suitable plant spacing.":
        "తగిన మొక్కల దూరం ద్వారా గాలి ప్రసరణను మెరుగుపరచండి.",
      "Monitor nearby plants for expanding lesions.":
        "విస్తరిస్తున్న మచ్చల కోసం సమీపంలోని మొక్కలను గమనించండి.",
      "Inspect plants for yellowing, curling and stunted growth.":
        "ఆకులు పసుపు రంగులోకి మారడం, ముడుచుకోవడం మరియు పెరుగుదల తగ్గడం వంటి లక్షణాలను పరిశీలించండి.",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "స్థానికంగా సిఫార్సు చేసిన పద్ధతులతో తెల్లదోమలను గమనించి నియంత్రించండి.",
      "Remove severely affected plants when advised by an agricultural expert.":
        "వ్యవసాయ నిపుణుడి సలహా మేరకు తీవ్రంగా ప్రభావితమైన మొక్కలను తొలగించండి.",
      "Use healthy planting material and suitable resistant varieties where available.":
        "అందుబాటులో ఉన్నప్పుడు ఆరోగ్యకరమైన నాటే పదార్థాలు మరియు నిరోధక రకాలను ఉపయోగించండి.",
      "Clean tools and hands after handling suspected infected plants.":
        "వ్యాధి సోకినట్లు అనుమానించిన మొక్కలను తాకిన తర్వాత చేతులు మరియు పనిముట్లను శుభ్రం చేయండి.",
      "Avoid reusing contaminated plant material.":
        "కలుషితమైన మొక్కల పదార్థాలను మళ్లీ ఉపయోగించవద్దు.",
      "Use certified healthy seeds and monitor nearby plants.":
        "ధృవీకరించబడిన ఆరోగ్యకరమైన విత్తనాలను ఉపయోగించి సమీపంలోని మొక్కలను గమనించండి.",
      "Inspect the affected crop and confirm the symptoms.":
        "ప్రభావిత పంటను పరిశీలించి లక్షణాలను నిర్ధారించండి.",
      "Remove severely damaged plant material where appropriate.":
        "అవసరమైన చోట తీవ్రంగా దెబ్బతిన్న మొక్కల భాగాలను తొలగించండి.",
      "Maintain field hygiene and monitor nearby plants.":
        "పొలం పరిశుభ్రతను నిర్వహించి సమీపంలోని మొక్కలను గమనించండి.",
      "Consult a local agricultural expert before selecting treatment.":
        "చికిత్సను ఎంచుకునే ముందు స్థానిక వ్యవసాయ నిపుణుడిని సంప్రదించండి.",
    },

    ml: {
      "Inspect crops regularly for new symptoms.":
        "പുതിയ രോഗലക്ഷണങ്ങൾക്കായി വിളകൾ പതിവായി പരിശോധിക്കുക.",
      "Maintain appropriate irrigation and field hygiene.":
        "ഉചിതമായ ജലസേചനവും കൃഷിയിട ശുചിത്വവും പാലിക്കുക.",
      "Use healthy planting material and monitor crop growth.":
        "ആരോഗ്യമുള്ള നടീൽ വസ്തുക്കൾ ഉപയോഗിക്കുകയും വിളയുടെ വളർച്ച നിരീക്ഷിക്കുകയും ചെയ്യുക.",
      "Remove fallen infected leaves and plant debris where practical.":
        "സാധ്യമെങ്കിൽ വീണുകിടക്കുന്ന രോഗബാധിത ഇലകളും സസ്യാവശിഷ്ടങ്ങളും നീക്കം ചെയ്യുക.",
      "Prune appropriately to improve airflow through the canopy.":
        "ചെടികളിലൂടെ വായുസഞ്ചാരം മെച്ചപ്പെടുത്താൻ ആവശ്യമായ രീതിയിൽ കൊമ്പുകൾ മുറിക്കുക.",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "സാധ്യമെങ്കിൽ ഇലകൾ ദീർഘനേരം നനഞ്ഞിരിക്കുന്നത് ഒഴിവാക്കുക.",
      "Ask a local agricultural expert about approved disease-management options.":
        "അംഗീകൃത രോഗനിയന്ത്രണ മാർഗങ്ങളെക്കുറിച്ച് പ്രാദേശിക കാർഷിക വിദഗ്ധനോട് ചോദിക്കുക.",
      "Remove and safely dispose of affected fruit and plant debris.":
        "രോഗബാധിതമായ പഴങ്ങളും സസ്യാവശിഷ്ടങ്ങളും നീക്കം ചെയ്ത് സുരക്ഷിതമായി സംസ്കരിക്കുക.",
      "Prune infected branches where appropriate.":
        "ആവശ്യമായിടത്ത് രോഗബാധിതമായ കൊമ്പുകൾ മുറിച്ചുമാറ്റുക.",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "ചെടികൾക്കിടയിലെ വായുസഞ്ചാരം മെച്ചപ്പെടുത്തുകയും ഇലകൾ അനാവശ്യമായി നനയുന്നത് ഒഴിവാക്കുകയും ചെയ്യുക.",
      "Monitor the crop for new lesions and fruit symptoms.":
        "പുതിയ പാടുകളും പഴങ്ങളിലെ ലക്ഷണങ്ങളും നിരീക്ഷിക്കുക.",
      "Inspect leaves and fruit for additional rust symptoms.":
        "കൂടുതൽ തുരുമ്പ് രോഗലക്ഷണങ്ങൾക്കായി ഇലകളും പഴങ്ങളും പരിശോധിക്കുക.",
      "Remove severely affected plant material where appropriate.":
        "ഗുരുതരമായി ബാധിച്ച സസ്യഭാഗങ്ങൾ ആവശ്യമായിടത്ത് നീക്കം ചെയ്യുക.",
      "Improve orchard sanitation and monitor nearby host plants.":
        "തോട്ടത്തിലെ ശുചിത്വം മെച്ചപ്പെടുത്തുകയും സമീപത്തെ ആതിഥേയ സസ്യങ്ങളെ നിരീക്ഷിക്കുകയും ചെയ്യുക.",
      "Consult a local horticultural expert about suitable management.":
        "ഉചിതമായ പരിപാലനത്തിനായി പ്രാദേശിക ഉദ്യാനവിദഗ്ധനെ സമീപിക്കുക.",
      "Remove severely affected leaves where appropriate.":
        "ഗുരുതരമായി ബാധിച്ച ഇലകൾ ആവശ്യമായിടത്ത് നീക്കം ചെയ്യുക.",
      "Improve airflow by maintaining suitable plant spacing.":
        "ചെടികൾക്കിടയിൽ ഉചിതമായ അകലം പാലിച്ച് വായുസഞ്ചാരം മെച്ചപ്പെടുത്തുക.",
      "Avoid excessive nitrogen fertilization.":
        "അമിതമായ നൈട്രജൻ വളപ്രയോഗം ഒഴിവാക്കുക.",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "പ്രാദേശികമായി അംഗീകരിച്ച പൂപ്പൽ രോഗനിയന്ത്രണ മാർഗങ്ങളെക്കുറിച്ച് കാർഷിക വിദഗ്ധനോട് ചോദിക്കുക.",
      "Remove heavily infected crop residue where practical.":
        "സാധ്യമെങ്കിൽ രോഗബാധിതമായ വിളാവശിഷ്ടങ്ങൾ നീക്കം ചെയ്യുക.",
      "Rotate crops with suitable non-host crops when possible.":
        "സാധ്യമെങ്കിൽ അനുയോജ്യമായ ആതിഥേയമല്ലാത്ത വിളകളുമായി വിളമാറ്റം നടത്തുക.",
      "Maintain recommended plant spacing for better airflow.":
        "മെച്ചപ്പെട്ട വായുസഞ്ചാരത്തിനായി ശുപാർശ ചെയ്ത ചെടിയകലം പാലിക്കുക.",
      "Monitor lower leaves for increasing lesions.":
        "കൂടിവരുന്ന പാടുകൾക്കായി താഴത്തെ ഇലകൾ നിരീക്ഷിക്കുക.",
      "Inspect leaves regularly for new rust pustules.":
        "പുതിയ തുരുമ്പ് രോഗക്കുരുക്കൾക്കായി ഇലകൾ പതിവായി പരിശോധിക്കുക.",
      "Monitor disease development across the field.":
        "കൃഷിയിടത്തിലുടനീളം രോഗവ്യാപനം നിരീക്ഷിക്കുക.",
      "Use resistant varieties in future planting where available.":
        "ലഭ്യമെങ്കിൽ ഭാവിയിലെ കൃഷിയിൽ രോഗപ്രതിരോധശേഷിയുള്ള ഇനങ്ങൾ ഉപയോഗിക്കുക.",
      "Consult an agricultural expert about locally approved management options.":
        "പ്രാദേശികമായി അംഗീകരിച്ച പരിപാലന മാർഗങ്ങളെക്കുറിച്ച് കാർഷിക വിദഗ്ധനോട് ചോദിക്കുക.",
      "Monitor leaves for expanding elongated lesions.":
        "വലുതാകുന്ന നീളമുള്ള പാടുകൾക്കായി ഇലകൾ നിരീക്ഷിക്കുക.",
      "Manage infected crop residue appropriately.":
        "രോഗബാധിതമായ വിളാവശിഷ്ടങ്ങൾ ഉചിതമായി കൈകാര്യം ചെയ്യുക.",
      "Consider crop rotation and resistant varieties in future seasons.":
        "ഭാവിയിലെ കൃഷിക്കാലങ്ങളിൽ വിളമാറ്റവും പ്രതിരോധശേഷിയുള്ള ഇനങ്ങളും പരിഗണിക്കുക.",
      "Seek local agricultural advice if symptoms continue spreading.":
        "ലക്ഷണങ്ങൾ തുടർന്നും വ്യാപിക്കുകയാണെങ്കിൽ പ്രാദേശിക കാർഷിക ഉപദേശം തേടുക.",
      "Prune affected grapevine parts only where appropriate.":
        "ആവശ്യമായിടത്ത് മാത്രം ബാധിച്ച മുന്തിരിവള്ളിയുടെ ഭാഗങ്ങൾ മുറിക്കുക.",
      "Remove severely damaged plant material safely.":
        "ഗുരുതരമായി കേടായ സസ്യഭാഗങ്ങൾ സുരക്ഷിതമായി നീക്കം ചെയ്യുക.",
      "Avoid creating unnecessary pruning wounds.":
        "ആവശ്യമില്ലാത്ത മുറിവുകൾ ഉണ്ടാകുന്നത് ഒഴിവാക്കുക.",
      "Consult a grapevine specialist for diagnosis and management.":
        "രോഗനിർണയത്തിനും പരിപാലനത്തിനുമായി മുന്തിരിവള്ളി വിദഗ്ധനെ സമീപിക്കുക.",
      "Maintain suitable spacing and canopy airflow.":
        "ഉചിതമായ അകലവും ചെടികൾക്കിടയിലെ വായുസഞ്ചാരവും നിലനിർത്തുക.",
      "Avoid overhead irrigation where possible.":
        "സാധ്യമെങ്കിൽ മുകളിൽനിന്നുള്ള ജലസേചനം ഒഴിവാക്കുക.",
      "Monitor nearby grapevines for additional symptoms.":
        "കൂടുതൽ ലക്ഷണങ്ങൾക്കായി സമീപത്തെ മുന്തിരിവള്ളികൾ നിരീക്ഷിക്കുക.",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "സംശയിക്കുന്ന രോഗം കാർഷിക വിദഗ്ധനെക്കൊണ്ട് സ്ഥിരീകരിക്കുക.",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "സിട്രസ് മരങ്ങളിൽ ഇലകളിലും പഴങ്ങളിലും കാണുന്ന പ്രത്യേക ലക്ഷണങ്ങൾ പരിശോധിക്കുക.",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "പ്രാദേശികമായി ശുപാർശ ചെയ്യുന്ന മാർഗങ്ങളിലൂടെ സൈലിഡ് കീടങ്ങളെ നിരീക്ഷിക്കുകയും നിയന്ത്രിക്കുകയും ചെയ്യുക.",
      "Follow local agricultural guidance on affected tree management.":
        "ബാധിച്ച മരങ്ങളുടെ പരിപാലനത്തിന് പ്രാദേശിക കാർഷിക മാർഗനിർദേശങ്ങൾ പാലിക്കുക.",
      "Avoid handling plants while leaves are wet.":
        "ഇലകൾ നനഞ്ഞിരിക്കുമ്പോൾ ചെടികൾ കൈകാര്യം ചെയ്യുന്നത് ഒഴിവാക്കുക.",
      "Clean tools between affected and healthy plants.":
        "രോഗബാധിതവും ആരോഗ്യകരവുമായ ചെടികൾക്കിടയിൽ ഉപകരണങ്ങൾ വൃത്തിയാക്കുക.",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "ആരോഗ്യമുള്ള വിത്തുകളോ നടീൽ വസ്തുക്കളോ ഉപയോഗിച്ച് കാർഷിക വിദഗ്ധനെ സമീപിക്കുക.",
      "Remove heavily affected lower leaves where appropriate.":
        "ഗുരുതരമായി ബാധിച്ച താഴത്തെ ഇലകൾ ആവശ്യമായിടത്ത് നീക്കം ചെയ്യുക.",
      "Avoid overhead watering and prolonged leaf wetness.":
        "മുകളിൽനിന്നുള്ള നനയ്ക്കലും ഇലകൾ ദീർഘനേരം നനഞ്ഞിരിക്കുന്നതും ഒഴിവാക്കുക.",
      "Maintain adequate plant spacing and field sanitation.":
        "മതിയായ ചെടിയകലവും കൃഷിയിട ശുചിത്വവും പാലിക്കുക.",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "ലേറ്റ് ബ്ലൈറ്റ് വേഗത്തിൽ പടരാൻ സാധ്യതയുള്ളതിനാൽ ഉടൻ രോഗം സ്ഥിരീകരിക്കുക.",
      "Avoid handling wet plants and reduce leaf wetness.":
        "നനഞ്ഞ ചെടികൾ കൈകാര്യം ചെയ്യുന്നത് ഒഴിവാക്കി ഇലകളിലെ ഈർപ്പം കുറയ്ക്കുക.",
      "Remove severely affected plant material safely according to local guidance.":
        "പ്രാദേശിക മാർഗനിർദേശമനുസരിച്ച് ഗുരുതരമായി ബാധിച്ച സസ്യഭാഗങ്ങൾ സുരക്ഷിതമായി നീക്കം ചെയ്യുക.",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "ഉചിതമായ നിയന്ത്രണ നടപടികൾക്കായി ഉടൻ പ്രാദേശിക കാർഷിക വിദഗ്ധന്റെ ഉപദേശം തേടുക.",
      "Improve ventilation and airflow around plants.":
        "ചെടികൾക്ക് ചുറ്റുമുള്ള വായുസഞ്ചാരം മെച്ചപ്പെടുത്തുക.",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "അമിതമായ ഈർപ്പവും ഇലകൾ ദീർഘനേരം നനഞ്ഞിരിക്കുന്നതും ഒഴിവാക്കുക.",
      "Monitor greenhouse or field conditions regularly.":
        "ഹരിതഗൃഹത്തിലെയോ കൃഷിയിടത്തിലെയോ സാഹചര്യങ്ങൾ പതിവായി നിരീക്ഷിക്കുക.",
      "Remove infected lower leaves and crop debris where practical.":
        "സാധ്യമെങ്കിൽ രോഗബാധിതമായ താഴത്തെ ഇലകളും വിളാവശിഷ്ടങ്ങളും നീക്കം ചെയ്യുക.",
      "Avoid splashing water onto leaves.":
        "ഇലകളിലേക്ക് വെള്ളം തെറിക്കുന്നത് ഒഴിവാക്കുക.",
      "Maintain suitable spacing for better airflow.":
        "മെച്ചപ്പെട്ട വായുസഞ്ചാരത്തിനായി ഉചിതമായ അകലം പാലിക്കുക.",
      "Rotate crops and monitor new growth.":
        "വിളമാറ്റം നടത്തുകയും പുതിയ വളർച്ച നിരീക്ഷിക്കുകയും ചെയ്യുക.",
      "Inspect the undersides of leaves for mites and webbing.":
        "ഇലകളുടെ അടിഭാഗത്ത് കീടങ്ങളും വലകളും ഉണ്ടോയെന്ന് പരിശോധിക്കുക.",
      "Monitor mite populations regularly.":
        "മൈറ്റുകളുടെ എണ്ണം പതിവായി നിരീക്ഷിക്കുക.",
      "Protect beneficial predatory insects where possible.":
        "സാധ്യമെങ്കിൽ ഉപകാരപ്രദമായ ഇരപിടിയൻ കീടങ്ങളെ സംരക്ഷിക്കുക.",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "പ്രാദേശികമായി അംഗീകരിച്ച മൈറ്റ് നിയന്ത്രണ മാർഗങ്ങളെക്കുറിച്ച് കാർഷിക വിദഗ്ധനെ സമീപിക്കുക.",
      "Improve airflow through suitable plant spacing.":
        "ഉചിതമായ ചെടിയകലം പാലിച്ച് വായുസഞ്ചാരം മെച്ചപ്പെടുത്തുക.",
      "Monitor nearby plants for expanding lesions.":
        "വ്യാപിക്കുന്ന പാടുകൾക്കായി സമീപത്തെ ചെടികൾ നിരീക്ഷിക്കുക.",
      "Inspect plants for yellowing, curling and stunted growth.":
        "ഇലകൾ മഞ്ഞനിറമാകൽ, ചുരുളൽ, വളർച്ച മുരടിക്കൽ എന്നിവ പരിശോധിക്കുക.",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "പ്രാദേശികമായി ശുപാർശ ചെയ്യുന്ന മാർഗങ്ങളിലൂടെ വെള്ളീച്ചകളെ നിരീക്ഷിക്കുകയും നിയന്ത്രിക്കുകയും ചെയ്യുക.",
      "Remove severely affected plants when advised by an agricultural expert.":
        "കാർഷിക വിദഗ്ധന്റെ നിർദേശപ്രകാരം ഗുരുതരമായി ബാധിച്ച ചെടികൾ നീക്കം ചെയ്യുക.",
      "Use healthy planting material and suitable resistant varieties where available.":
        "ലഭ്യമെങ്കിൽ ആരോഗ്യമുള്ള നടീൽ വസ്തുക്കളും പ്രതിരോധശേഷിയുള്ള ഇനങ്ങളും ഉപയോഗിക്കുക.",
      "Clean tools and hands after handling suspected infected plants.":
        "രോഗബാധയുണ്ടെന്ന് സംശയിക്കുന്ന ചെടികൾ കൈകാര്യം ചെയ്തശേഷം കൈകളും ഉപകരണങ്ങളും വൃത്തിയാക്കുക.",
      "Avoid reusing contaminated plant material.":
        "മലിനമായ സസ്യവസ്തുക്കൾ വീണ്ടും ഉപയോഗിക്കുന്നത് ഒഴിവാക്കുക.",
      "Use certified healthy seeds and monitor nearby plants.":
        "സാക്ഷ്യപ്പെടുത്തിയ ആരോഗ്യമുള്ള വിത്തുകൾ ഉപയോഗിക്കുകയും സമീപത്തെ ചെടികൾ നിരീക്ഷിക്കുകയും ചെയ്യുക.",
      "Inspect the affected crop and confirm the symptoms.":
        "ബാധിച്ച വിള പരിശോധിച്ച് ലക്ഷണങ്ങൾ സ്ഥിരീകരിക്കുക.",
      "Remove severely damaged plant material where appropriate.":
        "ആവശ്യമായിടത്ത് ഗുരുതരമായി കേടായ സസ്യഭാഗങ്ങൾ നീക്കം ചെയ്യുക.",
      "Maintain field hygiene and monitor nearby plants.":
        "കൃഷിയിട ശുചിത്വം പാലിക്കുകയും സമീപത്തെ ചെടികൾ നിരീക്ഷിക്കുകയും ചെയ്യുക.",
      "Consult a local agricultural expert before selecting treatment.":
        "ചികിത്സ തിരഞ്ഞെടുക്കുന്നതിന് മുമ്പ് പ്രാദേശിക കാർഷിക വിദഗ്ധനെ സമീപിക്കുക.",
    },

    kn: {
      "Inspect crops regularly for new symptoms.":
        "ಹೊಸ ಲಕ್ಷಣಗಳಿಗಾಗಿ ಬೆಳೆಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.",
      "Maintain appropriate irrigation and field hygiene.":
        "ಸೂಕ್ತ ನೀರಾವರಿ ಮತ್ತು ಹೊಲದ ಸ್ವಚ್ಛತೆಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
      "Use healthy planting material and monitor crop growth.":
        "ಆರೋಗ್ಯಕರ ನೆಡುವ ಸಾಮಗ್ರಿಗಳನ್ನು ಬಳಸಿ ಮತ್ತು ಬೆಳೆ ಬೆಳವಣಿಗೆಯನ್ನು ಗಮನಿಸಿ.",
      "Remove fallen infected leaves and plant debris where practical.":
        "ಸಾಧ್ಯವಾದಲ್ಲಿ ಬಿದ್ದಿರುವ ಸೋಂಕಿತ ಎಲೆಗಳು ಮತ್ತು ಸಸ್ಯದ ಅವಶೇಷಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.",
      "Prune appropriately to improve airflow through the canopy.":
        "ಗಾಳಿಯ ಹರಿವನ್ನು ಸುಧಾರಿಸಲು ಸೂಕ್ತವಾಗಿ ಕೊಂಬೆಗಳನ್ನು ಕತ್ತರಿಸಿ.",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "ಸಾಧ್ಯವಾದಲ್ಲಿ ಎಲೆಗಳು ದೀರ್ಘಕಾಲ ಒದ್ದೆಯಾಗಿರುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Ask a local agricultural expert about approved disease-management options.":
        "ಅನುಮೋದಿತ ರೋಗ ನಿರ್ವಹಣಾ ವಿಧಾನಗಳಿಗಾಗಿ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "Remove and safely dispose of affected fruit and plant debris.":
        "ಬಾಧಿತ ಹಣ್ಣುಗಳು ಮತ್ತು ಸಸ್ಯದ ಅವಶೇಷಗಳನ್ನು ತೆಗೆದು ಸುರಕ್ಷಿತವಾಗಿ ವಿಲೇವಾರಿ ಮಾಡಿ.",
      "Prune infected branches where appropriate.":
        "ಅಗತ್ಯವಿದ್ದಲ್ಲಿ ಸೋಂಕಿತ ಕೊಂಬೆಗಳನ್ನು ಕತ್ತರಿಸಿ.",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "ಗಾಳಿಯ ಹರಿವನ್ನು ಸುಧಾರಿಸಿ ಮತ್ತು ಎಲೆಗಳು ಅನಗತ್ಯವಾಗಿ ಒದ್ದೆಯಾಗುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Monitor the crop for new lesions and fruit symptoms.":
        "ಹೊಸ ಕಲೆಗಳು ಮತ್ತು ಹಣ್ಣಿನ ಲಕ್ಷಣಗಳಿಗಾಗಿ ಬೆಳೆಯನ್ನು ಗಮನಿಸಿ.",
      "Inspect leaves and fruit for additional rust symptoms.":
        "ಹೆಚ್ಚುವರಿ ತುಕ್ಕು ರೋಗದ ಲಕ್ಷಣಗಳಿಗಾಗಿ ಎಲೆಗಳು ಮತ್ತು ಹಣ್ಣುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
      "Remove severely affected plant material where appropriate.":
        "ತೀವ್ರವಾಗಿ ಬಾಧಿತ ಸಸ್ಯದ ಭಾಗಗಳನ್ನು ಅಗತ್ಯವಿದ್ದಲ್ಲಿ ತೆಗೆದುಹಾಕಿ.",
      "Improve orchard sanitation and monitor nearby host plants.":
        "ತೋಟದ ಸ್ವಚ್ಛತೆಯನ್ನು ಸುಧಾರಿಸಿ ಮತ್ತು ಹತ್ತಿರದ ಆತಿಥೇಯ ಸಸ್ಯಗಳನ್ನು ಗಮನಿಸಿ.",
      "Consult a local horticultural expert about suitable management.":
        "ಸೂಕ್ತ ನಿರ್ವಹಣೆಗಾಗಿ ಸ್ಥಳೀಯ ತೋಟಗಾರಿಕೆ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "Remove severely affected leaves where appropriate.":
        "ತೀವ್ರವಾಗಿ ಬಾಧಿತ ಎಲೆಗಳನ್ನು ಅಗತ್ಯವಿದ್ದಲ್ಲಿ ತೆಗೆದುಹಾಕಿ.",
      "Improve airflow by maintaining suitable plant spacing.":
        "ಸೂಕ್ತ ಸಸ್ಯ ಅಂತರವನ್ನು ಕಾಯ್ದುಕೊಂಡು ಗಾಳಿಯ ಹರಿವನ್ನು ಸುಧಾರಿಸಿ.",
      "Avoid excessive nitrogen fertilization.":
        "ಅತಿಯಾದ ಸಾರಜನಕ ಗೊಬ್ಬರ ಬಳಕೆಯನ್ನು ತಪ್ಪಿಸಿ.",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "ಸ್ಥಳೀಯವಾಗಿ ಅನುಮೋದಿತ ಶಿಲೀಂಧ್ರ ನಿರ್ವಹಣಾ ವಿಧಾನಗಳಿಗಾಗಿ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "Remove heavily infected crop residue where practical.":
        "ಸಾಧ್ಯವಾದಲ್ಲಿ ಹೆಚ್ಚು ಸೋಂಕಿತ ಬೆಳೆ ಅವಶೇಷಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.",
      "Rotate crops with suitable non-host crops when possible.":
        "ಸಾಧ್ಯವಾದಾಗ ಸೂಕ್ತ ಆತಿಥೇಯವಲ್ಲದ ಬೆಳೆಗಳೊಂದಿಗೆ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.",
      "Maintain recommended plant spacing for better airflow.":
        "ಉತ್ತಮ ಗಾಳಿಯ ಹರಿವಿಗಾಗಿ ಶಿಫಾರಸು ಮಾಡಿದ ಸಸ್ಯ ಅಂತರವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
      "Monitor lower leaves for increasing lesions.":
        "ಹೆಚ್ಚಾಗುತ್ತಿರುವ ಕಲೆಗಳಿಗಾಗಿ ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಗಮನಿಸಿ.",
      "Inspect leaves regularly for new rust pustules.":
        "ಹೊಸ ತುಕ್ಕು ರೋಗದ ಗುಳ್ಳೆಗಳಿಗಾಗಿ ಎಲೆಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.",
      "Monitor disease development across the field.":
        "ಹೊಲದಾದ್ಯಂತ ರೋಗದ ಬೆಳವಣಿಗೆಯನ್ನು ಗಮನಿಸಿ.",
      "Use resistant varieties in future planting where available.":
        "ಲಭ್ಯವಿದ್ದಲ್ಲಿ ಮುಂದಿನ ನಾಟಿಯಲ್ಲಿ ರೋಗನಿರೋಧಕ ತಳಿಗಳನ್ನು ಬಳಸಿ.",
      "Consult an agricultural expert about locally approved management options.":
        "ಸ್ಥಳೀಯವಾಗಿ ಅನುಮೋದಿತ ನಿರ್ವಹಣಾ ವಿಧಾನಗಳಿಗಾಗಿ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "Monitor leaves for expanding elongated lesions.":
        "ವಿಸ್ತರಿಸುತ್ತಿರುವ ಉದ್ದನೆಯ ಕಲೆಗಳಿಗಾಗಿ ಎಲೆಗಳನ್ನು ಗಮನಿಸಿ.",
      "Manage infected crop residue appropriately.":
        "ಸೋಂಕಿತ ಬೆಳೆ ಅವಶೇಷಗಳನ್ನು ಸೂಕ್ತವಾಗಿ ನಿರ್ವಹಿಸಿ.",
      "Consider crop rotation and resistant varieties in future seasons.":
        "ಮುಂದಿನ ಋತುಗಳಲ್ಲಿ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮತ್ತು ರೋಗನಿರೋಧಕ ತಳಿಗಳನ್ನು ಪರಿಗಣಿಸಿ.",
      "Seek local agricultural advice if symptoms continue spreading.":
        "ಲಕ್ಷಣಗಳು ಹರಡುವುದನ್ನು ಮುಂದುವರಿಸಿದರೆ ಸ್ಥಳೀಯ ಕೃಷಿ ಸಲಹೆ ಪಡೆಯಿರಿ.",
      "Prune affected grapevine parts only where appropriate.":
        "ಅಗತ್ಯವಿದ್ದಲ್ಲಿ ಮಾತ್ರ ಬಾಧಿತ ದ್ರಾಕ್ಷಿ ಬಳ್ಳಿಯ ಭಾಗಗಳನ್ನು ಕತ್ತರಿಸಿ.",
      "Remove severely damaged plant material safely.":
        "ತೀವ್ರವಾಗಿ ಹಾನಿಗೊಳಗಾದ ಸಸ್ಯದ ಭಾಗಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ತೆಗೆದುಹಾಕಿ.",
      "Avoid creating unnecessary pruning wounds.":
        "ಅನಗತ್ಯ ಕತ್ತರಿಸುವ ಗಾಯಗಳನ್ನು ಉಂಟುಮಾಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Consult a grapevine specialist for diagnosis and management.":
        "ರೋಗನಿರ್ಣಯ ಮತ್ತು ನಿರ್ವಹಣೆಗಾಗಿ ದ್ರಾಕ್ಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "Maintain suitable spacing and canopy airflow.":
        "ಸೂಕ್ತ ಅಂತರ ಮತ್ತು ಗಾಳಿಯ ಹರಿವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
      "Avoid overhead irrigation where possible.":
        "ಸಾಧ್ಯವಾದಲ್ಲಿ ಮೇಲಿನಿಂದ ನೀರಾವರಿ ಮಾಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Monitor nearby grapevines for additional symptoms.":
        "ಹೆಚ್ಚುವರಿ ಲಕ್ಷಣಗಳಿಗಾಗಿ ಹತ್ತಿರದ ದ್ರಾಕ್ಷಿ ಬಳ್ಳಿಗಳನ್ನು ಗಮನಿಸಿ.",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "ಶಂಕಿತ ರೋಗವನ್ನು ಕೃಷಿ ತಜ್ಞರಿಂದ ದೃಢಪಡಿಸಿಕೊಳ್ಳಿ.",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "ಸಿಟ್ರಸ್ ಮರಗಳಲ್ಲಿ ಎಲೆ ಮತ್ತು ಹಣ್ಣುಗಳ ವಿಶಿಷ್ಟ ಲಕ್ಷಣಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "ಸ್ಥಳೀಯವಾಗಿ ಶಿಫಾರಸು ಮಾಡಿದ ವಿಧಾನಗಳಿಂದ ಸೈಲಿಡ್ ಕೀಟಗಳನ್ನು ಗಮನಿಸಿ ಮತ್ತು ನಿಯಂತ್ರಿಸಿ.",
      "Follow local agricultural guidance on affected tree management.":
        "ಬಾಧಿತ ಮರಗಳ ನಿರ್ವಹಣೆಗೆ ಸ್ಥಳೀಯ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನವನ್ನು ಅನುಸರಿಸಿ.",
      "Avoid handling plants while leaves are wet.":
        "ಎಲೆಗಳು ಒದ್ದೆಯಾಗಿರುವಾಗ ಸಸ್ಯಗಳನ್ನು ಮುಟ್ಟುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Clean tools between affected and healthy plants.":
        "ಬಾಧಿತ ಮತ್ತು ಆರೋಗ್ಯಕರ ಸಸ್ಯಗಳ ನಡುವೆ ಉಪಕರಣಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "ಆರೋಗ್ಯಕರ ಬೀಜಗಳು ಅಥವಾ ನೆಡುವ ಸಾಮಗ್ರಿಗಳನ್ನು ಬಳಸಿ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "Remove heavily affected lower leaves where appropriate.":
        "ತೀವ್ರವಾಗಿ ಬಾಧಿತ ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಅಗತ್ಯವಿದ್ದಲ್ಲಿ ತೆಗೆದುಹಾಕಿ.",
      "Avoid overhead watering and prolonged leaf wetness.":
        "ಮೇಲಿನಿಂದ ನೀರು ಹಾಕುವುದನ್ನು ಮತ್ತು ಎಲೆಗಳು ದೀರ್ಘಕಾಲ ಒದ್ದೆಯಾಗಿರುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Maintain adequate plant spacing and field sanitation.":
        "ಸಾಕಷ್ಟು ಸಸ್ಯ ಅಂತರ ಮತ್ತು ಹೊಲದ ಸ್ವಚ್ಛತೆಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "ಲೇಟ್ ಬ್ಲೈಟ್ ವೇಗವಾಗಿ ಹರಡಬಹುದಾದ್ದರಿಂದ ತಕ್ಷಣ ರೋಗವನ್ನು ದೃಢಪಡಿಸಿಕೊಳ್ಳಿ.",
      "Avoid handling wet plants and reduce leaf wetness.":
        "ಒದ್ದೆಯಾದ ಸಸ್ಯಗಳನ್ನು ಮುಟ್ಟುವುದನ್ನು ತಪ್ಪಿಸಿ ಮತ್ತು ಎಲೆಗಳ ತೇವಾಂಶವನ್ನು ಕಡಿಮೆ ಮಾಡಿ.",
      "Remove severely affected plant material safely according to local guidance.":
        "ಸ್ಥಳೀಯ ಮಾರ್ಗದರ್ಶನದಂತೆ ತೀವ್ರವಾಗಿ ಬಾಧಿತ ಸಸ್ಯದ ಭಾಗಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ತೆಗೆದುಹಾಕಿ.",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "ಸೂಕ್ತ ನಿಯಂತ್ರಣ ಕ್ರಮಗಳಿಗಾಗಿ ತಕ್ಷಣ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.",
      "Improve ventilation and airflow around plants.":
        "ಸಸ್ಯಗಳ ಸುತ್ತಲಿನ ಗಾಳಿ ಸಂಚಾರವನ್ನು ಸುಧಾರಿಸಿ.",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "ಅತಿಯಾದ ತೇವಾಂಶ ಮತ್ತು ಎಲೆಗಳು ದೀರ್ಘಕಾಲ ಒದ್ದೆಯಾಗಿರುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Monitor greenhouse or field conditions regularly.":
        "ಹಸಿರುಮನೆ ಅಥವಾ ಹೊಲದ ಪರಿಸ್ಥಿತಿಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಗಮನಿಸಿ.",
      "Remove infected lower leaves and crop debris where practical.":
        "ಸಾಧ್ಯವಾದಲ್ಲಿ ಸೋಂಕಿತ ಕೆಳಗಿನ ಎಲೆಗಳು ಮತ್ತು ಬೆಳೆ ಅವಶೇಷಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.",
      "Avoid splashing water onto leaves.":
        "ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಚಿಮುಕುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Maintain suitable spacing for better airflow.":
        "ಉತ್ತಮ ಗಾಳಿಯ ಹರಿವಿಗಾಗಿ ಸೂಕ್ತ ಅಂತರವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
      "Rotate crops and monitor new growth.":
        "ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ ಮತ್ತು ಹೊಸ ಬೆಳವಣಿಗೆಯನ್ನು ಗಮನಿಸಿ.",
      "Inspect the undersides of leaves for mites and webbing.":
        "ಎಲೆಗಳ ಕೆಳಭಾಗದಲ್ಲಿ ಹುಳಗಳು ಮತ್ತು ಜಾಲಗಳಿವೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.",
      "Monitor mite populations regularly.":
        "ಹುಳಗಳ ಸಂಖ್ಯೆಯನ್ನು ನಿಯಮಿತವಾಗಿ ಗಮನಿಸಿ.",
      "Protect beneficial predatory insects where possible.":
        "ಸಾಧ್ಯವಾದಲ್ಲಿ ಉಪಯುಕ್ತ ಬೇಟೆಯಾಡುವ ಕೀಟಗಳನ್ನು ರಕ್ಷಿಸಿ.",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "ಸ್ಥಳೀಯವಾಗಿ ಅನುಮೋದಿತ ಹುಳ ನಿಯಂತ್ರಣ ವಿಧಾನಗಳಿಗಾಗಿ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "Improve airflow through suitable plant spacing.":
        "ಸೂಕ್ತ ಸಸ್ಯ ಅಂತರದ ಮೂಲಕ ಗಾಳಿಯ ಹರಿವನ್ನು ಸುಧಾರಿಸಿ.",
      "Monitor nearby plants for expanding lesions.":
        "ವಿಸ್ತರಿಸುತ್ತಿರುವ ಕಲೆಗಳಿಗಾಗಿ ಹತ್ತಿರದ ಸಸ್ಯಗಳನ್ನು ಗಮನಿಸಿ.",
      "Inspect plants for yellowing, curling and stunted growth.":
        "ಎಲೆ ಹಳದಿಯಾಗುವುದು, ಸುರುಳಿಯಾಗುವುದು ಮತ್ತು ಬೆಳವಣಿಗೆ ಕುಂಠಿತವಾಗುವುದನ್ನು ಪರಿಶೀಲಿಸಿ.",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "ಸ್ಥಳೀಯವಾಗಿ ಶಿಫಾರಸು ಮಾಡಿದ ವಿಧಾನಗಳಿಂದ ಬಿಳಿ ನೊಣಗಳನ್ನು ಗಮನಿಸಿ ಮತ್ತು ನಿಯಂತ್ರಿಸಿ.",
      "Remove severely affected plants when advised by an agricultural expert.":
        "ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆಯ ಮೇರೆಗೆ ತೀವ್ರವಾಗಿ ಬಾಧಿತ ಸಸ್ಯಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.",
      "Use healthy planting material and suitable resistant varieties where available.":
        "ಲಭ್ಯವಿದ್ದಲ್ಲಿ ಆರೋಗ್ಯಕರ ನೆಡುವ ಸಾಮಗ್ರಿ ಮತ್ತು ಸೂಕ್ತ ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಬಳಸಿ.",
      "Clean tools and hands after handling suspected infected plants.":
        "ಸೋಂಕಿತವೆಂದು ಶಂಕಿಸಲಾದ ಸಸ್ಯಗಳನ್ನು ಮುಟ್ಟಿದ ನಂತರ ಕೈಗಳು ಮತ್ತು ಉಪಕರಣಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
      "Avoid reusing contaminated plant material.":
        "ಕಲುಷಿತ ಸಸ್ಯ ಸಾಮಗ್ರಿಯನ್ನು ಮರುಬಳಕೆ ಮಾಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      "Use certified healthy seeds and monitor nearby plants.":
        "ಪ್ರಮಾಣೀಕೃತ ಆರೋಗ್ಯಕರ ಬೀಜಗಳನ್ನು ಬಳಸಿ ಮತ್ತು ಹತ್ತಿರದ ಸಸ್ಯಗಳನ್ನು ಗಮನಿಸಿ.",
      "Inspect the affected crop and confirm the symptoms.":
        "ಬಾಧಿತ ಬೆಳೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಲಕ್ಷಣಗಳನ್ನು ದೃಢಪಡಿಸಿ.",
      "Remove severely damaged plant material where appropriate.":
        "ಅಗತ್ಯವಿದ್ದಲ್ಲಿ ತೀವ್ರವಾಗಿ ಹಾನಿಗೊಳಗಾದ ಸಸ್ಯದ ಭಾಗಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.",
      "Maintain field hygiene and monitor nearby plants.":
        "ಹೊಲದ ಸ್ವಚ್ಛತೆಯನ್ನು ಕಾಪಾಡಿಕೊಂಡು ಹತ್ತಿರದ ಸಸ್ಯಗಳನ್ನು ಗಮನಿಸಿ.",
      "Consult a local agricultural expert before selecting treatment.":
        "ಚಿಕಿತ್ಸೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡುವ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    },

    ja: {
      "Inspect crops regularly for new symptoms.":
        "新しい症状がないか、作物を定期的に確認してください。",
      "Maintain appropriate irrigation and field hygiene.":
        "適切な灌漑と圃場の衛生管理を維持してください。",
      "Use healthy planting material and monitor crop growth.":
        "健康な栽培材料を使用し、作物の成長を観察してください。",
      "Remove fallen infected leaves and plant debris where practical.":
        "可能な場合は、落ちた感染葉や植物の残骸を取り除いてください。",
      "Prune appropriately to improve airflow through the canopy.":
        "樹冠内の通気性を改善するため、適切に剪定してください。",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "可能な場合は、葉が長時間濡れた状態になるのを避けてください。",
      "Ask a local agricultural expert about approved disease-management options.":
        "承認された病害管理方法について、地域の農業専門家に相談してください。",
      "Remove and safely dispose of affected fruit and plant debris.":
        "感染した果実や植物残渣を取り除き、安全に処分してください。",
      "Prune infected branches where appropriate.":
        "必要に応じて感染した枝を剪定してください。",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "樹冠内の通気性を改善し、不要な葉の濡れを避けてください。",
      "Monitor the crop for new lesions and fruit symptoms.":
        "新しい病斑や果実の症状がないか作物を観察してください。",
      "Inspect leaves and fruit for additional rust symptoms.":
        "さび病の追加症状がないか葉や果実を確認してください。",
      "Remove severely affected plant material where appropriate.":
        "重度に感染した植物部分を必要に応じて取り除いてください。",
      "Improve orchard sanitation and monitor nearby host plants.":
        "果樹園の衛生状態を改善し、近くの宿主植物を観察してください。",
      "Consult a local horticultural expert about suitable management.":
        "適切な管理方法について地域の園芸専門家に相談してください。",
      "Remove severely affected leaves where appropriate.":
        "重度に感染した葉を必要に応じて取り除いてください。",
      "Improve airflow by maintaining suitable plant spacing.":
        "適切な株間を保ち、通気性を改善してください。",
      "Avoid excessive nitrogen fertilization.":
        "窒素肥料の過剰な使用を避けてください。",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "地域で承認されたうどんこ病の管理方法について農業専門家に相談してください。",
      "Remove heavily infected crop residue where practical.":
        "可能な場合は、感染のひどい作物残渣を取り除いてください。",
      "Rotate crops with suitable non-host crops when possible.":
        "可能であれば、適切な非宿主作物と輪作してください。",
      "Maintain recommended plant spacing for better airflow.":
        "通気性を高めるため、推奨される株間を維持してください。",
      "Monitor lower leaves for increasing lesions.":
        "病斑が増えていないか下葉を観察してください。",
      "Inspect leaves regularly for new rust pustules.":
        "新しいさび病の胞子堆積がないか葉を定期的に確認してください。",
      "Monitor disease development across the field.":
        "圃場全体の病気の進行を観察してください。",
      "Use resistant varieties in future planting where available.":
        "入手可能な場合は、今後の栽培に耐病性品種を使用してください。",
      "Consult an agricultural expert about locally approved management options.":
        "地域で承認された管理方法について農業専門家に相談してください。",
      "Monitor leaves for expanding elongated lesions.":
        "細長い病斑が広がっていないか葉を観察してください。",
      "Manage infected crop residue appropriately.":
        "感染した作物残渣を適切に管理してください。",
      "Consider crop rotation and resistant varieties in future seasons.":
        "今後の作期では輪作と耐病性品種を検討してください。",
      "Seek local agricultural advice if symptoms continue spreading.":
        "症状が広がり続ける場合は地域の農業指導を受けてください。",
      "Prune affected grapevine parts only where appropriate.":
        "必要な場合に限り、感染したブドウの部分を剪定してください。",
      "Remove severely damaged plant material safely.":
        "ひどく損傷した植物部分を安全に取り除いてください。",
      "Avoid creating unnecessary pruning wounds.":
        "不要な剪定傷を作らないようにしてください。",
      "Consult a grapevine specialist for diagnosis and management.":
        "診断と管理についてブドウ栽培の専門家に相談してください。",
      "Maintain suitable spacing and canopy airflow.":
        "適切な株間と樹冠内の通気性を維持してください。",
      "Avoid overhead irrigation where possible.":
        "可能な場合は頭上からの灌漑を避けてください。",
      "Monitor nearby grapevines for additional symptoms.":
        "追加の症状がないか近くのブドウの木を観察してください。",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "疑われる病気について農業専門家による確認を受けてください。",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "柑橘類の木に特徴的な葉や果実の症状がないか確認してください。",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "地域で推奨される方法でキジラミ類を監視し管理してください。",
      "Follow local agricultural guidance on affected tree management.":
        "感染した木の管理について地域の農業指導に従ってください。",
      "Avoid handling plants while leaves are wet.":
        "葉が濡れている間は植物に触れないでください。",
      "Clean tools between affected and healthy plants.":
        "感染した植物と健康な植物の間で道具を清掃してください。",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "健康な種子や栽培材料を使用し、農業専門家に相談してください。",
      "Remove heavily affected lower leaves where appropriate.":
        "重度に感染した下葉を必要に応じて取り除いてください。",
      "Avoid overhead watering and prolonged leaf wetness.":
        "頭上からの散水と葉が長時間濡れることを避けてください。",
      "Maintain adequate plant spacing and field sanitation.":
        "十分な株間と圃場の衛生状態を維持してください。",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "疫病は急速に広がる可能性があるため、速やかに確認してください。",
      "Avoid handling wet plants and reduce leaf wetness.":
        "濡れた植物に触れず、葉の濡れを減らしてください。",
      "Remove severely affected plant material safely according to local guidance.":
        "地域の指導に従い、重度に感染した植物部分を安全に取り除いてください。",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "適切な防除方法について、直ちに地域の農業専門家に相談してください。",
      "Improve ventilation and airflow around plants.":
        "植物の周囲の換気と通気性を改善してください。",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "過度の湿度と葉が長時間濡れる状態を避けてください。",
      "Monitor greenhouse or field conditions regularly.":
        "温室や圃場の状態を定期的に確認してください。",
      "Remove infected lower leaves and crop debris where practical.":
        "可能な場合は感染した下葉や作物残渣を取り除いてください。",
      "Avoid splashing water onto leaves.":
        "葉に水が飛び散らないようにしてください。",
      "Maintain suitable spacing for better airflow.":
        "通気性を高めるため適切な間隔を保ってください。",
      "Rotate crops and monitor new growth.":
        "輪作を行い、新しい成長を観察してください。",
      "Inspect the undersides of leaves for mites and webbing.":
        "葉の裏側にダニや糸状の巣がないか確認してください。",
      "Monitor mite populations regularly.":
        "ダニの発生数を定期的に監視してください。",
      "Protect beneficial predatory insects where possible.":
        "可能な場合は有益な捕食性昆虫を保護してください。",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "地域で承認されたダニ管理方法について農業専門家に相談してください。",
      "Improve airflow through suitable plant spacing.":
        "適切な株間を保って通気性を改善してください。",
      "Monitor nearby plants for expanding lesions.":
        "病斑が広がっていないか近くの植物を観察してください。",
      "Inspect plants for yellowing, curling and stunted growth.":
        "黄化、葉の巻き込み、生育不良の症状を確認してください。",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "地域で推奨される方法でコナジラミを監視し管理してください。",
      "Remove severely affected plants when advised by an agricultural expert.":
        "農業専門家の助言がある場合は、重度に感染した植物を取り除いてください。",
      "Use healthy planting material and suitable resistant varieties where available.":
        "入手可能な場合は健康な栽培材料と適切な耐病性品種を使用してください。",
      "Clean tools and hands after handling suspected infected plants.":
        "感染が疑われる植物を扱った後は、道具と手を清潔にしてください。",
      "Avoid reusing contaminated plant material.":
        "汚染された植物材料の再利用を避けてください。",
      "Use certified healthy seeds and monitor nearby plants.":
        "認証された健康な種子を使用し、近くの植物を観察してください。",
      "Inspect the affected crop and confirm the symptoms.":
        "感染した作物を確認し、症状を確かめてください。",
      "Remove severely damaged plant material where appropriate.":
        "必要に応じて重度に損傷した植物部分を取り除いてください。",
      "Maintain field hygiene and monitor nearby plants.":
        "圃場の衛生状態を保ち、近くの植物を観察してください。",
      "Consult a local agricultural expert before selecting treatment.":
        "処置を選ぶ前に地域の農業専門家に相談してください。",
    },

    zh: {
      "Inspect crops regularly for new symptoms.":
        "定期检查作物是否出现新的症状。",
      "Maintain appropriate irrigation and field hygiene.":
        "保持适当的灌溉和田间卫生。",
      "Use healthy planting material and monitor crop growth.":
        "使用健康的种植材料，并监测作物生长情况。",
      "Remove fallen infected leaves and plant debris where practical.":
        "在条件允许的情况下，清除掉落的病叶和植物残留物。",
      "Prune appropriately to improve airflow through the canopy.":
        "适当修剪，以改善植株冠层的空气流通。",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "在条件允许的情况下，避免叶片长时间保持潮湿。",
      "Ask a local agricultural expert about approved disease-management options.":
        "请咨询当地农业专家，了解经批准的病害管理方法。",
      "Remove and safely dispose of affected fruit and plant debris.":
        "清除受影响的果实和植物残留物，并进行安全处理。",
      "Prune infected branches where appropriate.":
        "在适当情况下修剪受感染的枝条。",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "改善植株冠层的空气流通，避免叶片不必要地潮湿。",
      "Monitor the crop for new lesions and fruit symptoms.":
        "监测作物是否出现新的病斑和果实症状。",
      "Inspect leaves and fruit for additional rust symptoms.":
        "检查叶片和果实是否出现其他锈病症状。",
      "Remove severely affected plant material where appropriate.":
        "在适当情况下清除严重受感染的植物部分。",
      "Improve orchard sanitation and monitor nearby host plants.":
        "改善果园卫生，并监测附近的寄主植物。",
      "Consult a local horticultural expert about suitable management.":
        "请咨询当地园艺专家，了解合适的管理方法。",
      "Remove severely affected leaves where appropriate.":
        "在适当情况下清除严重受感染的叶片。",
      "Improve airflow by maintaining suitable plant spacing.":
        "保持适当的植株间距，以改善空气流通。",
      "Avoid excessive nitrogen fertilization.": "避免过量施用氮肥。",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "请咨询农业专家，了解当地批准的霉菌病害管理方法。",
      "Remove heavily infected crop residue where practical.":
        "在条件允许的情况下清除严重受感染的作物残留物。",
      "Rotate crops with suitable non-host crops when possible.":
        "条件允许时，与适当的非寄主作物进行轮作。",
      "Maintain recommended plant spacing for better airflow.":
        "保持建议的植株间距，以改善空气流通。",
      "Monitor lower leaves for increasing lesions.":
        "监测下部叶片上的病斑是否增加。",
      "Inspect leaves regularly for new rust pustules.":
        "定期检查叶片是否出现新的锈病孢子堆。",
      "Monitor disease development across the field.":
        "监测整个田间的病害发展情况。",
      "Use resistant varieties in future planting where available.":
        "如果有条件，未来种植时使用抗病品种。",
      "Consult an agricultural expert about locally approved management options.":
        "请咨询农业专家，了解当地批准的管理方法。",
      "Monitor leaves for expanding elongated lesions.":
        "监测叶片上的长形病斑是否扩大。",
      "Manage infected crop residue appropriately.":
        "妥善处理受感染的作物残留物。",
      "Consider crop rotation and resistant varieties in future seasons.":
        "考虑在未来种植季节采用轮作和抗病品种。",
      "Seek local agricultural advice if symptoms continue spreading.":
        "如果症状继续扩散，请寻求当地农业指导。",
      "Prune affected grapevine parts only where appropriate.":
        "仅在适当情况下修剪受影响的葡萄藤部分。",
      "Remove severely damaged plant material safely.":
        "安全清除严重受损的植物材料。",
      "Avoid creating unnecessary pruning wounds.":
        "避免造成不必要的修剪伤口。",
      "Consult a grapevine specialist for diagnosis and management.":
        "请咨询葡萄种植专家以进行诊断和管理。",
      "Maintain suitable spacing and canopy airflow.":
        "保持适当的间距和植株冠层通风。",
      "Avoid overhead irrigation where possible.": "尽可能避免顶部灌溉。",
      "Monitor nearby grapevines for additional symptoms.":
        "监测附近葡萄藤是否出现其他症状。",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "请农业专家确认疑似病害。",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "检查柑橘树是否出现典型的叶片和果实症状。",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "采用当地推荐的方法监测和管理木虱传播媒介。",
      "Follow local agricultural guidance on affected tree management.":
        "按照当地农业指导管理受影响的树木。",
      "Avoid handling plants while leaves are wet.": "叶片潮湿时避免接触植物。",
      "Clean tools between affected and healthy plants.":
        "在处理受感染和健康植物之间清洁工具。",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "使用健康的种子或种植材料，并咨询农业专家。",
      "Remove heavily affected lower leaves where appropriate.":
        "在适当情况下清除严重受感染的下部叶片。",
      "Avoid overhead watering and prolonged leaf wetness.":
        "避免顶部浇水和叶片长时间潮湿。",
      "Maintain adequate plant spacing and field sanitation.":
        "保持足够的植株间距和田间卫生。",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "晚疫病可能迅速传播，因此请及时确认病害。",
      "Avoid handling wet plants and reduce leaf wetness.":
        "避免接触潮湿的植物，并减少叶片湿润时间。",
      "Remove severely affected plant material safely according to local guidance.":
        "按照当地指导安全清除严重受感染的植物材料。",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "立即咨询当地农业专家，了解适当的防治措施。",
      "Improve ventilation and airflow around plants.":
        "改善植物周围的通风和空气流通。",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "避免湿度过高和叶片长时间潮湿。",
      "Monitor greenhouse or field conditions regularly.":
        "定期监测温室或田间状况。",
      "Remove infected lower leaves and crop debris where practical.":
        "在条件允许的情况下清除受感染的下部叶片和作物残留物。",
      "Avoid splashing water onto leaves.": "避免水溅到叶片上。",
      "Maintain suitable spacing for better airflow.":
        "保持适当的间距，以改善空气流通。",
      "Rotate crops and monitor new growth.": "实行轮作并监测新生长部分。",
      "Inspect the undersides of leaves for mites and webbing.":
        "检查叶片背面是否有螨虫和蛛网。",
      "Monitor mite populations regularly.": "定期监测螨虫数量。",
      "Protect beneficial predatory insects where possible.":
        "尽可能保护有益的捕食性昆虫。",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "请咨询农业专家，了解当地批准的螨虫管理方法。",
      "Improve airflow through suitable plant spacing.":
        "通过适当的植株间距改善空气流通。",
      "Monitor nearby plants for expanding lesions.":
        "监测附近植物是否出现扩大的病斑。",
      "Inspect plants for yellowing, curling and stunted growth.":
        "检查植物是否出现黄化、卷叶和生长受阻。",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "采用当地推荐的方法监测和管理粉虱传播媒介。",
      "Remove severely affected plants when advised by an agricultural expert.":
        "根据农业专家的建议清除严重受感染的植物。",
      "Use healthy planting material and suitable resistant varieties where available.":
        "在条件允许的情况下使用健康的种植材料和适当的抗病品种。",
      "Clean tools and hands after handling suspected infected plants.":
        "接触疑似受感染植物后清洁工具和双手。",
      "Avoid reusing contaminated plant material.":
        "避免重复使用受污染的植物材料。",
      "Use certified healthy seeds and monitor nearby plants.":
        "使用经过认证的健康种子，并监测附近的植物。",
      "Inspect the affected crop and confirm the symptoms.":
        "检查受影响的作物并确认症状。",
      "Remove severely damaged plant material where appropriate.":
        "在适当情况下清除严重受损的植物材料。",
      "Maintain field hygiene and monitor nearby plants.":
        "保持田间卫生并监测附近的植物。",
      "Consult a local agricultural expert before selecting treatment.":
        "选择治疗方法之前，请咨询当地农业专家。",
    },

    ms: {
      "Inspect crops regularly for new symptoms.":
        "Periksa tanaman secara berkala untuk mengesan gejala baharu.",
      "Maintain appropriate irrigation and field hygiene.":
        "Kekalkan pengairan yang sesuai dan kebersihan ladang.",
      "Use healthy planting material and monitor crop growth.":
        "Gunakan bahan tanaman yang sihat dan pantau pertumbuhan tanaman.",
      "Remove fallen infected leaves and plant debris where practical.":
        "Buang daun yang dijangkiti dan sisa tumbuhan yang gugur jika boleh.",
      "Prune appropriately to improve airflow through the canopy.":
        "Pangkas tanaman dengan sesuai untuk meningkatkan aliran udara.",
      "Avoid prolonged leaf wetness where irrigation practices allow.":
        "Elakkan daun kekal basah terlalu lama jika keadaan pengairan mengizinkan.",
      "Ask a local agricultural expert about approved disease-management options.":
        "Dapatkan nasihat pakar pertanian tempatan tentang kaedah pengurusan penyakit yang diluluskan.",
      "Remove and safely dispose of affected fruit and plant debris.":
        "Buang buah yang terjejas dan sisa tumbuhan dengan selamat.",
      "Prune infected branches where appropriate.":
        "Pangkas dahan yang dijangkiti jika sesuai.",
      "Improve canopy airflow and avoid unnecessary leaf wetness.":
        "Tingkatkan aliran udara pada kanopi dan elakkan daun daripada terlalu basah.",
      "Monitor the crop for new lesions and fruit symptoms.":
        "Pantau tanaman untuk mengesan luka baharu dan gejala pada buah.",
      "Inspect leaves and fruit for additional rust symptoms.":
        "Periksa daun dan buah untuk mengesan gejala karat tambahan.",
      "Remove severely affected plant material where appropriate.":
        "Buang bahagian tumbuhan yang terjejas teruk jika sesuai.",
      "Improve orchard sanitation and monitor nearby host plants.":
        "Tingkatkan kebersihan kebun dan pantau tumbuhan perumah yang berdekatan.",
      "Consult a local horticultural expert about suitable management.":
        "Dapatkan nasihat pakar hortikultur tempatan tentang pengurusan yang sesuai.",
      "Remove severely affected leaves where appropriate.":
        "Buang daun yang terjejas teruk jika sesuai.",
      "Improve airflow by maintaining suitable plant spacing.":
        "Tingkatkan aliran udara dengan mengekalkan jarak tanaman yang sesuai.",
      "Avoid excessive nitrogen fertilization.":
        "Elakkan penggunaan baja nitrogen secara berlebihan.",
      "Ask an agricultural expert about locally approved mildew-management options.":
        "Dapatkan nasihat pakar pertanian tentang kaedah pengurusan kulapuk yang diluluskan di kawasan setempat.",
      "Remove heavily infected crop residue where practical.":
        "Buang sisa tanaman yang dijangkiti teruk jika boleh.",
      "Rotate crops with suitable non-host crops when possible.":
        "Amalkan penggiliran tanaman dengan tanaman bukan perumah yang sesuai jika boleh.",
      "Maintain recommended plant spacing for better airflow.":
        "Kekalkan jarak tanaman yang disyorkan untuk aliran udara yang lebih baik.",
      "Monitor lower leaves for increasing lesions.":
        "Pantau daun bawah untuk mengesan pertambahan tompok penyakit.",
      "Inspect leaves regularly for new rust pustules.":
        "Periksa daun secara berkala untuk mengesan pustul karat baharu.",
      "Monitor disease development across the field.":
        "Pantau perkembangan penyakit di seluruh ladang.",
      "Use resistant varieties in future planting where available.":
        "Gunakan varieti tahan penyakit untuk penanaman akan datang jika tersedia.",
      "Consult an agricultural expert about locally approved management options.":
        "Dapatkan nasihat pakar pertanian tentang kaedah pengurusan yang diluluskan di kawasan setempat.",
      "Monitor leaves for expanding elongated lesions.":
        "Pantau daun untuk mengesan tompok memanjang yang semakin membesar.",
      "Manage infected crop residue appropriately.":
        "Urus sisa tanaman yang dijangkiti dengan sewajarnya.",
      "Consider crop rotation and resistant varieties in future seasons.":
        "Pertimbangkan penggiliran tanaman dan varieti tahan penyakit pada musim akan datang.",
      "Seek local agricultural advice if symptoms continue spreading.":
        "Dapatkan nasihat pertanian tempatan jika gejala terus merebak.",
      "Prune affected grapevine parts only where appropriate.":
        "Pangkas bahagian pokok anggur yang terjejas hanya jika sesuai.",
      "Remove severely damaged plant material safely.":
        "Buang bahan tumbuhan yang rosak teruk dengan selamat.",
      "Avoid creating unnecessary pruning wounds.":
        "Elakkan daripada menghasilkan luka pemangkasan yang tidak diperlukan.",
      "Consult a grapevine specialist for diagnosis and management.":
        "Dapatkan nasihat pakar tanaman anggur untuk diagnosis dan pengurusan.",
      "Maintain suitable spacing and canopy airflow.":
        "Kekalkan jarak tanaman dan aliran udara kanopi yang sesuai.",
      "Avoid overhead irrigation where possible.":
        "Elakkan pengairan dari atas jika boleh.",
      "Monitor nearby grapevines for additional symptoms.":
        "Pantau pokok anggur berdekatan untuk mengesan gejala tambahan.",
      "Arrange confirmation of the suspected disease with an agricultural expert.":
        "Dapatkan pengesahan penyakit yang disyaki daripada pakar pertanian.",
      "Inspect citrus trees for characteristic leaf and fruit symptoms.":
        "Periksa pokok sitrus untuk mengesan gejala khusus pada daun dan buah.",
      "Monitor and manage psyllid insect vectors using locally recommended methods.":
        "Pantau dan kawal serangga pembawa psyllid menggunakan kaedah yang disyorkan di kawasan setempat.",
      "Follow local agricultural guidance on affected tree management.":
        "Ikuti panduan pertanian tempatan untuk mengurus pokok yang terjejas.",
      "Avoid handling plants while leaves are wet.":
        "Elakkan mengendalikan tanaman semasa daunnya basah.",
      "Clean tools between affected and healthy plants.":
        "Bersihkan peralatan selepas mengendalikan tanaman yang terjejas dan sebelum mengendalikan tanaman sihat.",
      "Use healthy seeds or planting material and consult an agricultural expert.":
        "Gunakan benih atau bahan tanaman yang sihat dan dapatkan nasihat pakar pertanian.",
      "Remove heavily affected lower leaves where appropriate.":
        "Buang daun bawah yang terjejas teruk jika sesuai.",
      "Avoid overhead watering and prolonged leaf wetness.":
        "Elakkan penyiraman dari atas dan keadaan daun yang basah terlalu lama.",
      "Maintain adequate plant spacing and field sanitation.":
        "Kekalkan jarak tanaman yang mencukupi dan kebersihan ladang.",
      "Arrange prompt confirmation because late blight can spread rapidly.":
        "Dapatkan pengesahan segera kerana hawar lewat boleh merebak dengan cepat.",
      "Avoid handling wet plants and reduce leaf wetness.":
        "Elakkan mengendalikan tanaman basah dan kurangkan kelembapan daun.",
      "Remove severely affected plant material safely according to local guidance.":
        "Buang bahagian tumbuhan yang terjejas teruk dengan selamat mengikut panduan tempatan.",
      "Seek immediate advice from a local agricultural expert about suitable control measures.":
        "Dapatkan nasihat segera daripada pakar pertanian tempatan tentang langkah kawalan yang sesuai.",
      "Improve ventilation and airflow around plants.":
        "Tingkatkan pengudaraan dan aliran udara di sekitar tanaman.",
      "Avoid excessive humidity and prolonged leaf wetness.":
        "Elakkan kelembapan berlebihan dan keadaan daun yang basah terlalu lama.",
      "Monitor greenhouse or field conditions regularly.":
        "Pantau keadaan rumah hijau atau ladang secara berkala.",
      "Remove infected lower leaves and crop debris where practical.":
        "Buang daun bawah yang dijangkiti dan sisa tanaman jika boleh.",
      "Avoid splashing water onto leaves.":
        "Elakkan air daripada terpercik ke daun.",
      "Maintain suitable spacing for better airflow.":
        "Kekalkan jarak yang sesuai untuk aliran udara yang lebih baik.",
      "Rotate crops and monitor new growth.":
        "Amalkan penggiliran tanaman dan pantau pertumbuhan baharu.",
      "Inspect the undersides of leaves for mites and webbing.":
        "Periksa bahagian bawah daun untuk mengesan hama dan jaringan halus.",
      "Monitor mite populations regularly.":
        "Pantau populasi hama secara berkala.",
      "Protect beneficial predatory insects where possible.":
        "Lindungi serangga pemangsa yang bermanfaat jika boleh.",
      "Consult an agricultural expert about appropriate locally approved mite-management options.":
        "Dapatkan nasihat pakar pertanian tentang kaedah pengurusan hama yang diluluskan di kawasan setempat.",
      "Improve airflow through suitable plant spacing.":
        "Tingkatkan aliran udara melalui jarak tanaman yang sesuai.",
      "Monitor nearby plants for expanding lesions.":
        "Pantau tanaman berdekatan untuk mengesan tompok penyakit yang semakin membesar.",
      "Inspect plants for yellowing, curling and stunted growth.":
        "Periksa tanaman untuk mengesan daun menguning, menggulung dan pertumbuhan terbantut.",
      "Monitor and manage whitefly vectors using locally recommended methods.":
        "Pantau dan kawal lalat putih menggunakan kaedah yang disyorkan di kawasan setempat.",
      "Remove severely affected plants when advised by an agricultural expert.":
        "Buang tanaman yang terjejas teruk apabila dinasihatkan oleh pakar pertanian.",
      "Use healthy planting material and suitable resistant varieties where available.":
        "Gunakan bahan tanaman yang sihat dan varieti tahan penyakit yang sesuai jika tersedia.",
      "Clean tools and hands after handling suspected infected plants.":
        "Bersihkan peralatan dan tangan selepas mengendalikan tanaman yang disyaki dijangkiti.",
      "Avoid reusing contaminated plant material.":
        "Elakkan menggunakan semula bahan tumbuhan yang tercemar.",
      "Use certified healthy seeds and monitor nearby plants.":
        "Gunakan benih sihat yang diperakui dan pantau tanaman berdekatan.",
      "Inspect the affected crop and confirm the symptoms.":
        "Periksa tanaman yang terjejas dan sahkan gejalanya.",
      "Remove severely damaged plant material where appropriate.":
        "Buang bahagian tumbuhan yang rosak teruk jika sesuai.",
      "Maintain field hygiene and monitor nearby plants.":
        "Kekalkan kebersihan ladang dan pantau tanaman berdekatan.",
      "Consult a local agricultural expert before selecting treatment.":
        "Dapatkan nasihat pakar pertanian tempatan sebelum memilih rawatan.",
    },
  };

  const selectedTranslations = translations[language()] || translations.en;

  return plan.map((item) => selectedTranslations[item] || item);
}

function t(key) {
  return translations[language()]?.[key] || translations.en[key] || key;
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = value;
}

function setLabel(id, value) {
  const label = document.querySelector(`label[for="${id}"]`);
  if (label) label.textContent = value;
}

function showMessage(message, isError = true) {
  const element = $("authMessage");
  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#b42318" : "#247545";
}

function showError(message) {
  const errorBox = $("errorMessage");
  const errorText = $("errorText");

  if (errorText) errorText.textContent = message;
  if (errorBox) errorBox.hidden = false;
}

function clearError() {
  if ($("errorMessage")) $("errorMessage").hidden = true;
}

async function api(url, options = {}) {
  let response;

  try {
    const headers = { ...(options.headers || {}) };

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers,
    });
  } catch {
    throw new Error(t("networkError"));
  }

  let data;

  try {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text };
    }
  } catch {
    throw new Error(t("serverError"));
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.error || data.message || `Request failed (${response.status})`,
    );
  }

  return data;
}

/* TRANSLATIONS */

function applyTranslations() {
  const d = translations[language()];
  if (!d) return;

  document.documentElement.lang = language();

  setText(".auth-card > h2", d.welcome);
  setText(".auth-card > p", d.intro);

  setText("#loginTab", d.login);
  setText("#registerTab", d.register);
  setText("#loginForm h3", d.loginTitle);
  setText("#registerForm h3", d.createTitle);

  [
    ["loginEmail", d.email],
    ["loginPassword", d.password],
    ["registerName", d.fullName],
    ["registerEmail", d.email],
    ["registerPassword", d.password],
    ["confirmPassword", d.confirmPassword],
    ["registerLanguage", d.preferredLanguage],
    ["fieldArea", d.area],
    ["expectedYield", d.yield],
    ["cropPrice", d.price],
    ["humidity", d.humidity],
    ["nearbyInfectedFields", d.nearby],
  ].forEach(([id, text]) => setLabel(id, text));

  setText("#logoutButton", d.logout);
  setText("#dashboardSection .dashboard-header h2", d.dashboard);

  setText("#uploadArea p", d.chooseImage);
  setText("#removeButton", d.remove);
  setText("#analyzeButton", d.analyze);
  setText("#loading p", d.analyzing);

  setText("#resultCard h2", d.results);
  setText("#resultCard h3", d.treatment);

  setText("#speakButton", d.read);
  setText("#priorityButton", d.priority);
  setText("#treatedButton", d.treated);

  setText("#historyHeadingText", d.history);
  setText("#refreshHistory", d.refresh);

  const welcome = $("welcomeUser");

  if (welcome && currentUser) {
    welcome.textContent = `${d.welcomeUser}, ${currentUser.full_name || currentUser.name || "Farmer"}!`;
  }

  const loginButton = $("loginForm")?.querySelector('button[type="submit"]');

  const registerButton = $("registerForm")?.querySelector(
    'button[type="submit"]',
  );

  if (loginButton && !loginButton.disabled) {
    loginButton.textContent = d.login;
  }

  if (registerButton && !registerButton.disabled) {
    registerButton.textContent = d.createAccount;
  }

  if ($("dashboardLanguage")) {
    $("dashboardLanguage").value = language();
  }

  if ($("languageSelect")) {
    $("languageSelect").value = language();
  }

  updateResultLabels();
}

function updateResultLabels() {
  const ids = [
    ["resultCrop", "crop"],
    ["resultDisease", "disease"],
    ["resultConfidence", "confidence"],
    ["resultSeverity", "severity"],
    ["resultAffectedArea", "affectedArea"],
    ["resultLoss", "loss"],
    ["resultFinancialLoss", "cost"],
    ["resultUrgency", "urgency"],
    ["resultSpread", "spread"],
  ];

  ids.forEach(([id, key]) => {
    const valueElement = $(id);
    const parent = valueElement?.parentElement;

    if (!parent || !valueElement) return;

    const label = parent.querySelector(".result-label");

    if (label) {
      label.textContent = t(key);
    }
  });
}
/* AUTHENTICATION */

function showAuth() {
  if ($("authSection")) $("authSection").hidden = false;
  if ($("dashboardSection")) $("dashboardSection").hidden = true;
  if ($("loginForm")) $("loginForm").hidden = false;
  if ($("registerForm")) $("registerForm").hidden = true;

  $("loginTab")?.classList.add("active");
  $("registerTab")?.classList.remove("active");

  showMessage("");
}

function showRegister() {
  if ($("authSection")) $("authSection").hidden = false;
  if ($("dashboardSection")) $("dashboardSection").hidden = true;
  if ($("loginForm")) $("loginForm").hidden = true;
  if ($("registerForm")) $("registerForm").hidden = false;

  $("registerTab")?.classList.add("active");
  $("loginTab")?.classList.remove("active");

  showMessage("");
}

function showDashboard(user) {
  currentUser = user || {};
  currentUser.preferred_language = currentUser.preferred_language || "en";

  if ($("authSection")) $("authSection").hidden = true;
  if ($("dashboardSection")) $("dashboardSection").hidden = false;

  applyTranslations();
  loadHistory();
}

async function checkSession() {
  try {
    const data = await api("/api/me");

    if (data.authenticated && data.user) {
      showDashboard(data.user);
    } else {
      showAuth();
    }
  } catch (error) {
    console.error("Session check failed:", error);
    showAuth();
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const email = $("loginEmail")?.value.trim();
  const password = $("loginPassword")?.value;

  if (!email || !password) {
    showMessage(t("loginError"));
    return;
  }

  const button = $("loginForm")?.querySelector('button[type="submit"]');

  if (button) {
    button.disabled = true;
    button.textContent = t("loggingIn");
  }

  try {
    const data = await api("/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (!data.user) {
      throw new Error(t("serverError"));
    }

    $("loginForm")?.reset();
    showDashboard(data.user);
  } catch (error) {
    showMessage(error.message);
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = t("login");
    }
  }
}

async function handleRegister(event) {
  event.preventDefault();

  const full_name = $("registerName")?.value.trim();
  const email = $("registerEmail")?.value.trim();
  const password = $("registerPassword")?.value;
  const confirmPassword = $("confirmPassword")?.value;
  const preferred_language = $("registerLanguage")?.value || "en";

  if (!full_name || !email || !password || !confirmPassword) {
    showMessage(t("registerError"));
    return;
  }

  if (password.length < 8) {
    showMessage(t("passwordLength"));
    return;
  }

  if (password !== confirmPassword) {
    showMessage(t("passwordMismatch"));
    return;
  }

  const button = $("registerForm")?.querySelector('button[type="submit"]');

  if (button) {
    button.disabled = true;
    button.textContent = t("creating");
  }

  try {
    const data = await api("/api/register", {
      method: "POST",
      body: JSON.stringify({
        full_name,
        email,
        password,
        language: preferred_language,
        preferred_language,
      }),
    });

    $("registerForm")?.reset();

    showMessage(data.message || t("registrationSuccess"), false);

    setTimeout(() => {
      if ($("loginEmail")) $("loginEmail").value = email;
      if ($("loginPassword")) $("loginPassword").value = "";

      showAuth();
    }, 1000);
  } catch (error) {
    showMessage(error.message);
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = t("createAccount");
    }
  }
}

async function handleLogout() {
  try {
    await api("/api/logout", {
      method: "POST",
      body: JSON.stringify({}),
    });
  } catch (error) {
    console.error("Logout request failed:", error);
  }

  currentUser = null;
  selectedImage = null;
  currentPrediction = null;

  if ($("imageInput")) $("imageInput").value = "";
  if ($("previewContainer")) $("previewContainer").hidden = true;
  if ($("resultCard")) $("resultCard").hidden = true;

  if (currentSpeechAudio) {
    currentSpeechAudio.pause();
    currentSpeechAudio = null;
  }

  showAuth();
}

/* LANGUAGE */

async function changeLanguage(event) {
  const newLanguage = event.target.value;

  if (!translations[newLanguage]) return;

  const previousLanguage = language();

  if (currentUser) {
    currentUser.preferred_language = newLanguage;
  }

  applyTranslations();

  try {
    await api("/api/language", {
      method: "POST",
      body: JSON.stringify({
        language: newLanguage,
        preferred_language: newLanguage,
      }),
    });
  } catch (error) {
    if (currentUser) {
      currentUser.preferred_language = previousLanguage;
    }

    applyTranslations();

    console.error("Language save failed:", error);
    alert(error.message);
  }
}

/* IMAGE UPLOAD */

function handleImageSelect(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert(t("invalidImage"));
    event.target.value = "";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    alert(t("imageSize"));
    event.target.value = "";
    return;
  }

  selectedImage = file;

  const reader = new FileReader();

  reader.onload = () => {
    if ($("imagePreview")) {
      $("imagePreview").src = reader.result;
    }

    if ($("previewContainer")) {
      $("previewContainer").hidden = false;
    }
  };

  reader.onerror = () => {
    alert(t("invalidImage"));
  };

  reader.readAsDataURL(file);

  if ($("resultCard")) $("resultCard").hidden = true;

  clearError();
}

function removeImage() {
  selectedImage = null;

  if ($("imageInput")) $("imageInput").value = "";

  $("imagePreview")?.removeAttribute("src");

  if ($("previewContainer")) {
    $("previewContainer").hidden = true;
  }

  if ($("resultCard")) {
    $("resultCard").hidden = true;
  }

  currentPrediction = null;
}

/* PREDICTION */

async function analyzeCrop() {
  if (!selectedImage) {
    alert(t("uploadFirst"));
    return;
  }

  const formData = new FormData();

  formData.append("image", selectedImage);

  formData.append("field_area_acres", $("fieldArea")?.value || "");
  formData.append("expected_yield_per_acre", $("expectedYield")?.value || "");
  formData.append("crop_price_per_kg", $("cropPrice")?.value || "");
  formData.append("humidity_percent", $("humidity")?.value || "");
  formData.append(
    "nearby_infected_fields",
    $("nearbyInfectedFields")?.value || "",
  );

  if ($("loading")) $("loading").hidden = false;
  if ($("analyzeButton")) $("analyzeButton").disabled = true;

  clearError();

  if ($("resultCard")) $("resultCard").hidden = true;

  try {
    const data = await api("/predict", {
      method: "POST",
      body: formData,
    });

    // Support common Flask response formats.
    const result = data.result || data.prediction || data.data || data;

    if (!result || typeof result !== "object") {
      throw new Error(t("serverError"));
    }

    currentPrediction = {
      ...result,
      id: data.prediction_id || result.id || result.prediction_id,
    };

    displayPrediction(currentPrediction);

    if ($("resultCard")) $("resultCard").hidden = false;

    await loadHistory();
  } catch (error) {
    console.error("Prediction error:", error);
    showError(error.message);
  } finally {
    if ($("loading")) $("loading").hidden = true;
    if ($("analyzeButton")) $("analyzeButton").disabled = false;
  }
}

function getResultValue(result, keys) {
  for (const key of keys) {
    const value = result?.[key];

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return null;
}

function formatNumber(value, decimals = 2) {
  const number = Number(value);

  if (!Number.isFinite(number)) return value;

  return number.toFixed(decimals).replace(/\.?0+$/, "");
}

function displayPrediction(result) {
  const r = result || {};
  const unavailable = t("noResult");

  const rawDisease = String(
    getResultValue(r, [
      "disease",
      "disease_name",
      "predicted_class",
      "prediction",
    ]) || "",
  );

  const parts = rawDisease.split("___");

  const cropName =
    getResultValue(r, ["crop", "crop_name"]) ||
    (parts.length > 1 ? parts[0].replace(/_/g, " ") : unavailable);

  const diseaseName =
    parts.length > 1
      ? parts.slice(1).join(" ").replace(/_/g, " ")
      : rawDisease.replace(/_/g, " ") || unavailable;

  const diseaseTranslations = {
    "apple scab": {
      en: "Apple scab",
      ta: "ஆப்பிள் இலை சிரங்கு நோய்",
      hi: "सेब का स्कैब रोग",
      te: "ఆపిల్ స్కాబ్ వ్యాధి",
      ml: "ആപ്പിൾ സ്കാബ് രോഗം",
      kn: "ಸೇಬಿನ ಸ್ಕ್ಯಾಬ್ ರೋಗ",
      ja: "リンゴ黒星病",
      zh: "苹果黑星病",
      ms: "Penyakit kudis epal",
    },

    "black rot": {
      en: "Black rot",
      ta: "கருப்பு அழுகல் நோய்",
      hi: "काला सड़न रोग",
      te: "నల్ల కుళ్ళు తెగులు",
      ml: "കറുത്ത ചീയൽ രോഗം",
      kn: "ಕಪ್ಪು ಕೊಳೆತ ರೋಗ",
      ja: "黒腐病",
      zh: "黑腐病",
      ms: "Penyakit reput hitam",
    },

    "cedar apple rust": {
      en: "Cedar apple rust",
      ta: "சீடர் ஆப்பிள் துரு நோய்",
      hi: "सीडर-सेब रतुआ रोग",
      te: "సీడర్ ఆపిల్ తుప్పు తెగులు",
      ml: "സീഡർ ആപ്പിൾ തുരുമ്പ് രോഗം",
      kn: "ಸೀಡರ್ ಆಪಲ್ ತುಕ್ಕು ರೋಗ",
      ja: "リンゴ赤星病",
      zh: "桧柏苹果锈病",
      ms: "Penyakit karat epal cedar",
    },

    "powdery mildew": {
      en: "Powdery mildew",
      ta: "சாம்பல் பூஞ்சை நோய்",
      hi: "चूर्णिल आसिता रोग",
      te: "బూడిద తెగులు",
      ml: "പൊടിപൂപ്പൽ രോഗം",
      kn: "ಬೂದಿ ಶಿಲೀಂಧ್ರ ರೋಗ",
      ja: "うどんこ病",
      zh: "白粉病",
      ms: "Penyakit kulapuk berdebu",
    },

    "cercospora leaf spot gray leaf spot": {
      en: "Cercospora leaf spot / Gray leaf spot",
      ta: "செர்கோஸ்போரா இலைப்புள்ளி நோய்",
      hi: "सर्कोस्पोरा पत्ती धब्बा रोग",
      te: "సెర్కోస్పోరా ఆకు మచ్చ తెగులు",
      ml: "സെർകോസ്പോറ ഇലപ്പുള്ളി രോഗം",
      kn: "ಸೆರ್ಕೋಸ್ಪೋರಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
      ja: "灰色斑点病",
      zh: "灰斑病",
      ms: "Penyakit bintik daun Cercospora",
    },

    "common rust": {
      en: "Common rust",
      ta: "பொதுவான துரு நோய்",
      hi: "सामान्य रतुआ रोग",
      te: "సాధారణ తుప్పు తెగులు",
      ml: "സാധാരണ തുരുമ്പ് രോഗം",
      kn: "ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ",
      ja: "南方さび病",
      zh: "普通锈病",
      ms: "Penyakit karat biasa",
    },

    "northern leaf blight": {
      en: "Northern Leaf Blight",
      ta: "வடக்கு இலை கருகல் நோய்",
      hi: "उत्तरी पत्ती झुलसा रोग",
      te: "ఉత్తర ఆకు ఎండు తెగులు",
      ml: "വടക്കൻ ഇലപ്പൊള്ളൽ രോഗം",
      kn: "ಉತ್ತರ ಎಲೆ ಅಂಗಮಾರಿ ರೋಗ",
      ja: "北方すす紋病",
      zh: "北方叶枯病",
      ms: "Penyakit hawar daun utara",
    },

    "esca (black measles)": {
      en: "Esca (Black Measles)",
      ta: "எஸ்கா (கருப்பு தட்டம்மை நோய்)",
      hi: "एस्का (ब्लैक मीज़ल्स) रोग",
      te: "ఎస్కా (బ్లాక్ మీజిల్స్) తెగులు",
      ml: "എസ്ക (ബ്ലാക്ക് മീസിൽസ്) രോഗം",
      kn: "ಎಸ್ಕಾ (ಬ್ಲ್ಯಾಕ್ ಮീസಲ್ಸ್) ರೋಗ",
      ja: "エスカ病",
      zh: "葡萄埃斯卡病",
      ms: "Penyakit Esca (Black Measles)",
    },

    "leaf blight (isariopsis leaf spot)": {
      en: "Leaf blight (Isariopsis Leaf Spot)",
      ta: "இலை கருகல் (இசாரியோப்சிஸ் இலைப்புள்ளி)",
      hi: "पत्ती झुलसा (इसारियोप्सिस पत्ती धब्बा)",
      te: "ఆకు ఎండు తెగులు (ఇసారియోప్సిస్ ఆకు మచ్చ)",
      ml: "ഇലപ്പൊള്ളൽ (ഇസാരിയോപ്സിസ് ഇലപ്പുള്ളി)",
      kn: "ಎಲೆ ಅಂಗಮಾರಿ (ಇಸಾರಿಯೋಪ್ಸಿಸ್ ಎಲೆ ಚುಕ್ಕೆ)",
      ja: "イサリオプシス葉斑病",
      zh: "葡萄叶枯病（叶斑病）",
      ms: "Penyakit hawar daun (bintik daun Isariopsis)",
    },

    "haunglongbing (citrus greening)": {
      en: "Huanglongbing (Citrus greening)",
      ta: "சிட்ரஸ் பசுமை நோய்",
      hi: "सिट्रस ग्रीनिंग रोग",
      te: "సిట్రస్ గ్రీనింగ్ వ్యాధి",
      ml: "സിട്രസ് ഗ്രീനിംഗ് രോഗം",
      kn: "ಸಿಟ್ರಸ್ ಗ್ರೀನಿಂಗ್ ರೋಗ",
      ja: "カンキツグリーニング病",
      zh: "柑橘黄龙病",
      ms: "Penyakit penghijauan sitrus",
    },

    "bacterial spot": {
      en: "Bacterial spot",
      ta: "பாக்டீரியா இலைப்புள்ளி நோய்",
      hi: "जीवाणु धब्बा रोग",
      te: "బాక్టీరియా మచ్చ తెగులు",
      ml: "ബാക്ടീരിയൽ പുള്ളി രോഗം",
      kn: "ಬ್ಯಾಕ್ಟೀರಿಯಾ ಚುಕ್ಕೆ ರೋಗ",
      ja: "細菌斑点病",
      zh: "细菌性斑点病",
      ms: "Penyakit bintik bakteria",
    },

    "early blight": {
      en: "Early blight",
      ta: "ஆரம்பகால கருகல் நோய்",
      hi: "अगेती झुलसा रोग",
      te: "ముందస్తు ఎండు తెగులు",
      ml: "ആദ്യകാല ഇലപ്പൊള്ളൽ രോഗം",
      kn: "ಆರಂಭಿಕ ಅಂಗಮಾರಿ ರೋಗ",
      ja: "早期疫病",
      zh: "早疫病",
      ms: "Penyakit hawar awal",
    },

    "late blight": {
      en: "Late blight",
      ta: "தாமதகால கருகல் நோய்",
      hi: "पछेती झुलसा रोग",
      te: "ఆలస్యపు ఎండు తెగులు",
      ml: "വൈകിയുള്ള ഇലപ്പൊള്ളൽ രോഗം",
      kn: "ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ",
      ja: "疫病",
      zh: "晚疫病",
      ms: "Penyakit hawar lewat",
    },

    "leaf mold": {
      en: "Leaf Mold",
      ta: "இலை பூஞ்சை நோய்",
      hi: "पत्ती फफूंद रोग",
      te: "ఆకు బూజు తెగులు",
      ml: "ഇലപ്പൂപ്പൽ രോഗം",
      kn: "ಎಲೆ ಅಚ್ಚು ರೋಗ",
      ja: "葉かび病",
      zh: "叶霉病",
      ms: "Penyakit kulapuk daun",
    },

    "septoria leaf spot": {
      en: "Septoria leaf spot",
      ta: "செப்டோரியா இலைப்புள்ளி நோய்",
      hi: "सेप्टोरिया पत्ती धब्बा रोग",
      te: "సెప్టోరియా ఆకు మచ్చ తెగులు",
      ml: "സെപ്റ്റോറിയ ഇലപ്പുള്ളി രോഗം",
      kn: "ಸೆಪ್ಟೋರಿಯಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
      ja: "セプトリア葉斑病",
      zh: "壳针孢叶斑病",
      ms: "Penyakit bintik daun Septoria",
    },

    "spider mites two-spotted spider mite": {
      en: "Spider mites (Two-spotted spider mite)",
      ta: "சிலந்திப் பூச்சிகள் (இரு புள்ளி சிலந்திப் பூச்சி)",
      hi: "मकड़ी घुन (दो धब्बों वाला मकड़ी घुन)",
      te: "సాలీడు పురుగులు (రెండు మచ్చల సాలీడు పురుగు)",
      ml: "ചിലന്തി മൈറ്റുകൾ (രണ്ട് പുള്ളിയുള്ള ചിലന്തി മൈറ്റ്)",
      kn: "ಜೇಡ ಹುಳಗಳು (ಎರಡು ಚುಕ್ಕೆಗಳ ಜೇಡ ಹುಳ)",
      ja: "ハダニ（ナミハダニ）",
      zh: "叶螨（双斑叶螨）",
      ms: "Hama labah-labah (hama labah-labah berbintik dua)",
    },

    "target spot": {
      en: "Target Spot",
      ta: "இலக்கு வடிவ இலைப்புள்ளி நோய்",
      hi: "लक्ष्य धब्बा रोग",
      te: "లక్ష్య ఆకారపు మచ్చ తెగులు",
      ml: "ടാർഗറ്റ് സ്പോട്ട് രോഗം",
      kn: "ಟಾರ್ಗೆಟ್ ಸ್ಪಾಟ್ ರೋಗ",
      ja: "ターゲット斑点病",
      zh: "靶斑病",
      ms: "Penyakit bintik sasaran",
    },

    "tomato yellow leaf curl virus": {
      en: "Tomato Yellow Leaf Curl Virus",
      ta: "தக்காளி மஞ்சள் இலை சுருள் வைரஸ் நோய்",
      hi: "टमाटर पीली पत्ती कुंचन विषाणु रोग",
      te: "టమాటా పసుపు ఆకు ముడత వైరస్ వ్యాధి",
      ml: "തക്കാളി മഞ്ഞ ഇലച്ചുരുളൽ വൈറസ് രോഗം",
      kn: "ಟೊಮೇಟೊ ಹಳದಿ ಎಲೆ ಮುದುಡುವ ವೈರಸ್ ರೋಗ",
      ja: "トマト黄化葉巻ウイルス病",
      zh: "番茄黄化曲叶病毒病",
      ms: "Virus kerinting daun kuning tomato",
    },

    "tomato mosaic virus": {
      en: "Tomato mosaic virus",
      ta: "தக்காளி மொசைக் வைரஸ் நோய்",
      hi: "टमाटर मोज़ेक विषाणु रोग",
      te: "టమాటా మొజాయిక్ వైరస్ వ్యాధి",
      ml: "തക്കാളി മൊസൈക് വൈറസ് രോഗം",
      kn: "ಟೊಮೇಟೊ ಮೊಸಾಯಿಕ್ ವೈರಸ್ ರೋಗ",
      ja: "トマトモザイクウイルス病",
      zh: "番茄花叶病毒病",
      ms: "Virus mozek tomato",
    },

    "leaf scorch": {
      en: "Leaf scorch",
      ta: "இலை கருகல் நோய்",
      hi: "पत्ती झुलसन रोग",
      te: "ఆకు మాడిపోవు తెగులు",
      ml: "ഇല കരിച്ചിൽ രോഗം",
      kn: "ಎಲೆ ಸುಡುವ ರೋಗ",
      ja: "葉焼病",
      zh: "叶焦病",
      ms: "Penyakit daun terbakar",
    },

    healthy: {
      en: "Healthy",
      ta: "ஆரோக்கியமானது",
      hi: "स्वस्थ",
      te: "ఆరోగ్యకరమైనది",
      ml: "ആരോഗ്യമുള്ളത്",
      kn: "ಆರೋಗ್ಯಕರ",
      ja: "健康",
      zh: "健康",
      ms: "Sihat",
    },
  };

  const cropTranslations = {
    en: {
      apple: "Apple",
      blueberry: "Blueberry",
      cherry: "Cherry",
      corn: "Corn (maize)",
      grape: "Grape",
      orange: "Orange",
      peach: "Peach",
      pepper: "Bell pepper",
      potato: "Potato",
      raspberry: "Raspberry",
      soybean: "Soybean",
      squash: "Squash",
      strawberry: "Strawberry",
      tomato: "Tomato",
    },

    ta: {
      apple: "ஆப்பிள்",
      blueberry: "புளூபெர்ரி",
      cherry: "செர்ரி",
      corn: "மக்காச்சோளம்",
      grape: "திராட்சை",
      orange: "ஆரஞ்சு",
      peach: "பீச்",
      pepper: "குடைமிளகாய்",
      potato: "உருளைக்கிழங்கு",
      raspberry: "ராஸ்பெர்ரி",
      soybean: "சோயாபீன்",
      squash: "ஸ்குவாஷ்",
      strawberry: "ஸ்ட்ராபெர்ரி",
      tomato: "தக்காளி",
    },

    hi: {
      apple: "सेब",
      blueberry: "ब्लूबेरी",
      cherry: "चेरी",
      corn: "मक्का",
      grape: "अंगूर",
      orange: "संतरा",
      peach: "आड़ू",
      pepper: "शिमला मिर्च",
      potato: "आलू",
      raspberry: "रसभरी",
      soybean: "सोयाबीन",
      squash: "स्क्वैश",
      strawberry: "स्ट्रॉबेरी",
      tomato: "टमाटर",
    },

    te: {
      apple: "ఆపిల్",
      blueberry: "బ్లూబెర్రీ",
      cherry: "చెర్రీ",
      corn: "మొక్కజొన్న",
      grape: "ద్రాక్ష",
      orange: "నారింజ",
      peach: "పీచ్",
      pepper: "క్యాప్సికమ్",
      potato: "బంగాళాదుంప",
      raspberry: "రాస్ప్‌బెర్రీ",
      soybean: "సోయాబీన్",
      squash: "సమ్మర్ స్క్వాష్",
      strawberry: "స్ట్రాబెర్రీ",
      tomato: "టమాటా",
    },

    ml: {
      apple: "ആപ്പിൾ",
      blueberry: "ബ്ലൂബെറി",
      cherry: "ചെറി",
      corn: "ചോളം",
      grape: "മുന്തിരി",
      orange: "ഓറഞ്ച്",
      peach: "പീച്ച്",
      pepper: "ക്യാപ്സിക്കം",
      potato: "ഉരുളക്കിഴങ്ങ്",
      raspberry: "റാസ്ബെറി",
      soybean: "സോയാബീൻ",
      squash: "സ്ക്വാഷ്",
      strawberry: "സ്ട്രോബെറി",
      tomato: "തക്കാളി",
    },

    kn: {
      apple: "ಸೇಬು",
      blueberry: "ಬ್ಲೂಬೆರ್ರಿ",
      cherry: "ಚೆರ್ರಿ",
      corn: "ಮೆಕ್ಕೆಜೋಳ",
      grape: "ದ್ರಾಕ್ಷಿ",
      orange: "ಕಿತ್ತಳೆ",
      peach: "ಪೀಚ್",
      pepper: "ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ",
      potato: "ಆಲೂಗಡ್ಡೆ",
      raspberry: "ರಾಸ್ಪ್ಬೆರಿ",
      soybean: "ಸೋಯಾಬೀನ್",
      squash: "ಸ್ಕ್ವ್ಯಾಷ್",
      strawberry: "ಸ್ಟ್ರಾಬೆರಿ",
      tomato: "ಟೊಮೇಟೊ",
    },

    ja: {
      apple: "りんご",
      blueberry: "ブルーベリー",
      cherry: "さくらんぼ",
      corn: "トウモロコシ",
      grape: "ぶどう",
      orange: "オレンジ",
      peach: "桃",
      pepper: "ピーマン",
      potato: "じゃがいも",
      raspberry: "ラズベリー",
      soybean: "大豆",
      squash: "カボチャ",
      strawberry: "いちご",
      tomato: "トマト",
    },

    zh: {
      apple: "苹果",
      blueberry: "蓝莓",
      cherry: "樱桃",
      corn: "玉米",
      grape: "葡萄",
      orange: "橙子",
      peach: "桃子",
      pepper: "甜椒",
      potato: "土豆",
      raspberry: "覆盆子",
      soybean: "大豆",
      squash: "南瓜",
      strawberry: "草莓",
      tomato: "番茄",
    },

    ms: {
      apple: "Epal",
      blueberry: "Blueberi",
      cherry: "Ceri",
      corn: "Jagung",
      grape: "Anggur",
      orange: "Oren",
      peach: "Pic",
      pepper: "Lada benggala",
      potato: "Kentang",
      raspberry: "Raspberi",
      soybean: "Kacang soya",
      squash: "Skuasy",
      strawberry: "Strawberi",
      tomato: "Tomato",
    },
  };

  if ($("resultCrop")) {
    const cropPrefix = rawDisease
      .split("___")[0]
      .toLowerCase()
      .replace(/[^a-z]/g, "");

    const cropAliases = {
      apple: "apple",
      blueberry: "blueberry",
      cherry: "cherry",
      cornmaize: "corn",
      grape: "grape",
      orange: "orange",
      peach: "peach",
      pepperbell: "pepper",
      potato: "potato",
      raspberry: "raspberry",
      soybean: "soybean",
      squash: "squash",
      strawberry: "strawberry",
      tomato: "tomato",
    };

    const cropKey = cropAliases[cropPrefix];

    $("resultCrop").textContent =
      cropTranslations[language()]?.[cropKey] || cropName;
  }

  if ($("resultDisease")) {
    const diseaseKey = diseaseName.trim().toLowerCase().replace(/\s+/g, " ");

    $("resultDisease").textContent =
      diseaseTranslations[diseaseKey]?.[language()] ||
      translateValue(diseaseName);
  }
  const confidence = getResultValue(r, ["confidence", "confidence_percent"]);

  if ($("resultConfidence")) {
    $("resultConfidence").textContent =
      confidence !== null ? `${formatNumber(confidence)}%` : unavailable;
  }

  function translateValue(value) {
    if (!value) return unavailable;

    const key = String(value).trim().toLowerCase();

    return translations[language()]?.[key] || value;
  }

  if ($("resultSeverity")) {
    $("resultSeverity").textContent = translateValue(
      getResultValue(r, ["severity"]),
    );
  }
  const affectedArea = getResultValue(r, ["affected_area_percent"]);

  if ($("resultAffectedArea")) {
    $("resultAffectedArea").textContent =
      affectedArea !== null ? `${formatNumber(affectedArea)}%` : unavailable;
  }
  const lossPercent = getResultValue(r, [
    "yield_loss_percent",
    "estimated_loss_percent",
  ]);

  const lossQuantity = getResultValue(r, [
    "yield_loss_quantity",
    "estimated_loss_quantity",
  ]);

  if ($("resultLoss")) {
    if (lossPercent !== null && lossQuantity !== null) {
      $("resultLoss").textContent =
        `${formatNumber(lossPercent)}% (${formatNumber(lossQuantity)} kg)`;
    } else if (lossPercent !== null) {
      $("resultLoss").textContent = `${formatNumber(lossPercent)}%`;
    } else {
      $("resultLoss").textContent =
        getResultValue(r, ["estimated_loss", "loss"]) ?? unavailable;
    }
  }

  const financialLoss = getResultValue(r, ["financial_loss"]);

  if ($("resultFinancialLoss")) {
    $("resultFinancialLoss").textContent =
      financialLoss !== null ? `₹${formatNumber(financialLoss)}` : unavailable;
  }

  if ($("resultUrgency")) {
    $("resultUrgency").textContent = translateValue(
      getResultValue(r, ["urgency"]),
    );
  }

  const riskLevel = getResultValue(r, ["spread_risk_level"]);

  const riskScore = getResultValue(r, ["spread_risk_score"]);

  if ($("resultSpread")) {
    if (riskLevel !== null && riskScore !== null) {
      $("resultSpread").textContent =
        `${translateValue(riskLevel)} (${formatNumber(riskScore)})`;
    } else {
      $("resultSpread").textContent =
        getResultValue(r, ["spread_risk", "risk"]) ?? unavailable;
    }
  }

  if ($("farmerMessage")) {
    const isHealthy = rawDisease.toLowerCase().includes("healthy");
    const message = isHealthy ? t("healthyFarmerMessage") : t("farmerMessage");

    const confidenceWarning =
      Number(confidence) < 60 ? t("lowConfidenceWarning") : "";

    $("farmerMessage").textContent = [message, confidenceWarning]
      .filter(Boolean)
      .join("\n\n");
  }

  if ($("treatmentIntro")) {
    const isHealthy = rawDisease.toLowerCase().includes("healthy");

    $("treatmentIntro").textContent = isHealthy
      ? t("healthyTreatmentIntro")
      : t("treatmentIntro");
  }

  if ($("treatmentPlan")) {
    const isHealthy = rawDisease.toLowerCase().includes("healthy");
    const plan = getResultValue(r, ["treatment_plan"]);

    if (isHealthy) {
      $("treatmentPlan").textContent = t("healthyTreatmentPlan");
    } else if (Array.isArray(plan)) {
      $("treatmentPlan").textContent = translateTreatmentPlan(plan).join("\n");
    } else if (typeof plan === "string") {
      $("treatmentPlan").textContent = translateTreatmentPlan(
        plan.split("\n"),
      ).join("\n");
    } else {
      $("treatmentPlan").textContent = t("treatmentInfo");
    }
  }

  if ($("phaseList")) {
    const phases = Array.isArray(r.phases) ? r.phases : [];

    $("phaseList").textContent = phases
      .map((phase) =>
        typeof phase === "string" ? phase : JSON.stringify(phase),
      )
      .join("\n");
  }

  if ($("resultAction")) {
    $("resultAction").textContent = "";
  }

  currentPrediction = r;

  updateResultLabels();
}

/* HISTORY */

async function loadHistory() {
  const container = $("predictionHistory");

  if (!container || !currentUser) return;

  try {
    const data = await api("/api/predictions");

    const records = data.predictions || data.history || [];

    container.innerHTML = "";

    if (!Array.isArray(records) || records.length === 0) {
      container.textContent = t("noHistory");
      return;
    }

    records.forEach((record) => {
      const item = document.createElement("div");
      item.className = "history-item";

      const title = document.createElement("h3");

      const disease = record.disease || "Crop prediction";
      title.textContent = disease.replace(/_/g, " ");

      const date = document.createElement("p");
      date.textContent = record.created_at || "";

      const confidence = document.createElement("p");
      confidence.textContent = `${t("confidence")} ${record.confidence ?? t("noResult")}`;

      const status = document.createElement("p");

      if (record.is_priority || record.priority) {
        status.textContent = t("priority");
      } else if (record.is_treated || record.treated) {
        status.textContent = t("treated");
      }

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = t("delete");

      deleteButton.addEventListener("click", async () => {
        if (!confirm(t("deleteConfirm"))) return;

        try {
          await api(`/api/predictions/${encodeURIComponent(record.id)}`, {
            method: "DELETE",
          });

          await loadHistory();
        } catch (error) {
          alert(error.message);
        }
      });

      item.append(title, date, confidence);

      if (status.textContent) {
        item.appendChild(status);
      }

      item.appendChild(deleteButton);
      container.appendChild(item);
    });
  } catch (error) {
    console.error("History loading failed:", error);
    container.textContent = error.message;
  }
}

/* PRIORITY AND TREATED STATUS */

async function updatePredictionStatus(status) {
  if (!currentPrediction) {
    alert(t("noResult"));
    return;
  }

  const predictionId = currentPrediction.id || currentPrediction.prediction_id;

  if (!predictionId) {
    alert(
      "The prediction ID is missing. Backend support is required to save this status.",
    );
    return;
  }

  /*
    This request uses a conventional endpoint.
    The exact route must be confirmed against backend/app.py.
  */

  const endpoint =
    status === "priority"
      ? `/api/predictions/${predictionId}/priority`
      : `/api/predictions/${predictionId}/treated`;

  try {
    await api(endpoint, {
      method: "POST",
      body: JSON.stringify({
        value: true,
      }),
    });

    if (status === "priority") {
      currentPrediction.is_priority = true;
      alert(t("priorityDone"));
    } else {
      currentPrediction.is_treated = true;
      alert(t("treatedDone"));
    }

    await loadHistory();
  } catch (error) {
    console.error("Status update failed:", error);

    alert(
      status === "priority"
        ? t("priorityError") + " " + error.message
        : t("treatedError") + " " + error.message,
    );
  }
}

function markPriority() {
  updatePredictionStatus("priority");
}

function markTreated() {
  updatePredictionStatus("treated");
}

/* SPEECH */

function stopSpeech() {
  if (currentSpeechAudio) {
    currentSpeechAudio.pause();
    currentSpeechAudio = null;
  }

  if (currentSpeechUrl) {
    URL.revokeObjectURL(currentSpeechUrl);
    currentSpeechUrl = null;
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function buildSpeechText(r) {
  const crop = getResultValue(r, ["crop", "crop_name"]);
  const disease = getResultValue(r, [
    "disease",
    "disease_name",
    "predicted_class",
  ]);

  const confidence = getResultValue(r, ["confidence"]);
  const severity = getResultValue(r, ["severity"]);
  const loss = getResultValue(r, ["yield_loss_percent"]);
  const financialLoss = getResultValue(r, ["financial_loss"]);
  const spread = getResultValue(r, ["spread_risk_level"]);

  const speechTranslations = {
    en: {
      crop: "Crop",
      disease: "Disease",
      confidence: "Confidence",
      severity: "Severity",
      loss: "Estimated yield loss",
      financial: "Estimated financial loss",
      spread: "Spread risk",
      percent: "percent",
      rupees: "rupees",
    },
    ta: {
      crop: "பயிர்",
      disease: "நோய்",
      confidence: "நம்பகத்தன்மை",
      severity: "தீவிரம்",
      loss: "மதிப்பிடப்பட்ட மகசூல் இழப்பு",
      financial: "மதிப்பிடப்பட்ட நிதி இழப்பு",
      spread: "நோய் பரவும் அபாயம்",
      percent: "சதவீதம்",
      rupees: "ரூபாய்",
    },
    hi: {
      crop: "फसल",
      disease: "रोग",
      confidence: "विश्वसनीयता",
      severity: "गंभीरता",
      loss: "अनुमानित उपज हानि",
      financial: "अनुमानित वित्तीय नुकसान",
      spread: "फैलने का जोखिम",
      percent: "प्रतिशत",
      rupees: "रुपये",
    },
    te: {
      crop: "పంట",
      disease: "వ్యాధి",
      confidence: "నమ్మక స్థాయి",
      severity: "తీవ్రత",
      loss: "అంచనా దిగుబడి నష్టం",
      financial: "అంచనా ఆర్థిక నష్టం",
      spread: "వ్యాప్తి ప్రమాదం",
      percent: "శాతం",
      rupees: "రూపాయలు",
    },
    ml: {
      crop: "വിള",
      disease: "രോഗം",
      confidence: "വിശ്വാസ്യത",
      severity: "തീവ്രത",
      loss: "കണക്കാക്കിയ വിളവ് നഷ്ടം",
      financial: "കണക്കാക്കിയ സാമ്പത്തിക നഷ്ടം",
      spread: "രോഗവ്യാപന സാധ്യത",
      percent: "ശതമാനം",
      rupees: "രൂപ",
    },
    kn: {
      crop: "ಬೆಳೆ",
      disease: "ರೋಗ",
      confidence: "ವಿಶ್ವಾಸಾರ್ಹತೆ",
      severity: "ತೀವ್ರತೆ",
      loss: "ಅಂದಾಜು ಇಳುವರಿ ನಷ್ಟ",
      financial: "ಅಂದಾಜು ಆರ್ಥಿಕ ನಷ್ಟ",
      spread: "ಹರಡುವ ಅಪಾಯ",
      percent: "ಶೇಕಡಾ",
      rupees: "ರೂಪಾಯಿ",
    },
    ja: {
      crop: "作物",
      disease: "病気",
      confidence: "信頼度",
      severity: "深刻度",
      loss: "推定収穫量の損失",
      financial: "推定金銭的損失",
      spread: "感染拡大リスク",
      percent: "パーセント",
      rupees: "ルピー",
    },
    zh: {
      crop: "作物",
      disease: "病害",
      confidence: "置信度",
      severity: "严重程度",
      loss: "预计产量损失",
      financial: "预计经济损失",
      spread: "传播风险",
      percent: "百分比",
      rupees: "卢比",
    },
    ms: {
      crop: "Tanaman",
      disease: "Penyakit",
      confidence: "Tahap keyakinan",
      severity: "Tahap keterukan",
      loss: "Anggaran kehilangan hasil",
      financial: "Anggaran kerugian kewangan",
      spread: "Risiko penyebaran",
      percent: "peratus",
      rupees: "rupee",
    },
  };

  const lang = language();
  const words = speechTranslations[lang] || speechTranslations.en;

  return [
    crop ? `${words.crop}: ${crop}` : "",
    disease ? `${words.disease}: ${disease.replace(/_/g, " ")}` : "",
    confidence !== null
      ? `${words.confidence}: ${confidence} ${words.percent}`
      : "",
    severity ? `${words.severity}: ${severity}` : "",
    loss !== null ? `${words.loss}: ${loss} ${words.percent}` : "",
    financialLoss !== null
      ? `${words.financial}: ${financialLoss} ${words.rupees}`
      : "",
    spread ? `${words.spread}: ${spread}` : "",
  ]
    .filter(Boolean)
    .join(". ");
}

function speakUsingBrowser(text) {
  if (!("speechSynthesis" in window)) {
    throw new Error(t("speechUnavailable"));
  }

  const utterance = new SpeechSynthesisUtterance(text);

  const languageCodes = {
    en: "en-IN",
    ta: "ta-IN",
    hi: "hi-IN",
    te: "te-IN",
    ml: "ml-IN",
    kn: "kn-IN",
    ja: "ja-JP",
    zh: "zh-CN",
    ms: "ms-MY",
  };

  const selectedLanguage = language();
  const languageCode = languageCodes[selectedLanguage] || "en-IN";

  const voices = window.speechSynthesis.getVoices();

  const selectedVoice =
    voices.find(
      (voice) => voice.lang.toLowerCase() === languageCode.toLowerCase(),
    ) ||
    voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(selectedLanguage.toLowerCase()),
    );

  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
  } else {
    utterance.lang = languageCode;
    console.warn("Tamil or selected language voice is not installed.");
  }

  utterance.rate = 0.85;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

async function speakResult() {
  if (!currentPrediction) {
    alert(t("speechUnavailable"));
    return;
  }

  const button = $("speakButton");
  const text = buildSpeechText(currentPrediction);

  if (!text) {
    alert(t("speechUnavailable"));
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Preparing speech...";
  }

  stopSpeech();

  try {
    /*
      Browser speech is the default reliable fallback.
      A server-generated audio endpoint can be added after
      confirming its implementation in app.py.
    */

    speakUsingBrowser(text);
  } catch (error) {
    console.error("Speech error:", error);
    alert(error.message || t("speechUnavailable"));
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = t("read");
    }
  }
}

/* APPLICATION STARTUP */

document.addEventListener("DOMContentLoaded", () => {
  const bind = (id, event, callback) => {
    const element = $(id);

    if (element) {
      element.addEventListener(event, callback);
    } else {
      console.warn(`HTML element not found: #${id}`);
    }
  };

  bind("loginTab", "click", showAuth);
  bind("registerTab", "click", showRegister);

  bind("loginForm", "submit", handleLogin);
  bind("registerForm", "submit", handleRegister);

  bind("logoutButton", "click", handleLogout);

  bind("dashboardLanguage", "change", changeLanguage);
  bind("languageSelect", "change", changeLanguage);

  bind("imageInput", "change", handleImageSelect);
  bind("removeButton", "click", removeImage);

  bind("analyzeButton", "click", analyzeCrop);
  bind("refreshHistory", "click", loadHistory);

  bind("speakButton", "click", speakResult);
  bind("priorityButton", "click", markPriority);
  bind("treatedButton", "click", markTreated);

  console.log("CropCare event listeners initialized");

  checkSession();
});
