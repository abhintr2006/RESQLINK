from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any


def haversine_meters(a_lat: float, a_lng: float, b_lat: float, b_lng: float) -> float:
    """Return great-circle distance in metres between two WGS-84 coordinates."""
    R = 6_371_000
    d_lat = math.radians(b_lat - a_lat)
    d_lng = math.radians(b_lng - a_lng)
    a = math.sin(d_lat / 2) ** 2 + math.cos(math.radians(a_lat)) * math.cos(math.radians(b_lat)) * math.sin(d_lng / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


_ALS_CATEGORIES = frozenset({"CARDIAC", "STROKE", "TRAUMA_ACCIDENT", "MATERNAL_CRITICAL"})

# First-aid guidance per category
GUIDANCE: dict[str, dict[str, Any]] = {
    "CARDIAC": {
        "urgencyLevel": "CRITICAL_RED", "triageScore": 98, "suggestedALS": True,
        "firstAidInstructions": [
            "Keep patient calm, resting comfortably in sitting position.",
            "Loosen tight clothing around neck and chest.",
            "If patient becomes unresponsive, begin CPR: 100-120 chest compressions per minute.",
            "Do NOT give solid foods or water.",
        ],
        "speechSummary": {
            "en": "Help is dispatched! Keep patient sitting comfortably. If unconscious, begin chest compressions immediately.",
            "kn": "ತುರ್ತು ವಾಹನ ರವಾನಿಸಲಾಗಿದೆ! ರೋಗಿಯನ್ನು ಆರಾಮವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಲು ಬಿಡಿ.",
            "hi": "एम्बुलेंस रवाना हो चुकी है! मरीज को आराम से बैठाएं।",
            "bn": "সাহায্য পাঠানো হয়েছে। রোগীকে আরাম করে বসিয়ে রাখুন। অজ্ঞান হলে বুকে চাপ দেওয়া শুরু করুন।",
            "mr": "मदत रवाना झाली आहे. रुग्णाला आरामात बसवा. बेशुद्ध असल्यास ताबडतोब छातीवर दाब देणे सुरू करा.",
            "te": "సహాయం బయలుదేరింది. రోగిని సౌకర్యవంతంగా కూర్చోబెట్టండి. స్పృహ తప్పితే వెంటనే ఛాతీ నొక్కుడు ప్రారంభించండి.",
            "ta": "உதவி அனுப்பப்பட்டுள்ளது. நோயாளியை வசதியாக உட்கார வைக்கவும். மயக்கமடைந்தால் உடனே மார்பு அழுத்தம் தொடங்கவும்.",
            "gu": "મદદ રવાના થઈ ગઈ છે. દર્દીને આરામથી બેસાડો. બેભાન હોય તો તરત છાતી પર દબાણ આપવું શરૂ કરો.",
            "ur": "مدد روانہ کر دی گئی ہے۔ مریض کو آرام سے بٹھائیں۔ بے ہوش ہونے کی صورت میں فوراً سینے کو دبانا شروع کریں۔",
            "or": "ସହାୟତା ପଠାଯାଇଛି। ରୋଗୀଙ୍କୁ ଆରାମରେ ବସାନ୍ତୁ। ଅଚେତ ହେଲେ ତୁରନ୍ତ ଛାତି ଦବାଇବା ଆରମ୍ଭ କରନ୍ତୁ।",
            "ml": "സഹായം അയച്ചിട്ടുണ്ട്. രോഗിയെ സൗകര്യപ്രദമായി ഇരുത്തുക. ബോധരഹിതനാണെങ്കിൽ ഉടൻ സിപിആർ ആരംഭിക്കുക.",
            "pa": "ਮਦਦ ਰਵਾਨਾ ਹੋ ਗਈ ਹੈ। ਮਰੀਜ਼ ਨੂੰ ਆਰਾਮ ਨਾਲ ਬਿਠਾਓ। ਬੇਹੋਸ਼ ਹੋਣ ਤੇ ਤੁਰੰਤ ਛਾਤੀ ਦਬਾਉਣਾ ਸ਼ੁਰੂ ਕਰੋ।",
            "as": "সহায় পঠোৱা হৈছে। ৰোগীক আৰামত বহুৱাওক। অচেতন হ’লে তৎক্ষণাত বুকুত চাপ দিয়া আৰম্ভ কৰক।",
            "mai": "मदद पठाओल गेल अछि। रोगी केँ आराम सं बैसाउ। बेहोश भेला पर तुरंत छाती दाबब शुरू करू।",
            "sa": "साहाय्यं प्रेषितम्। रुग्णम् आरामेण उपवेशयतु। संज्ञाहीने सति तत्क्षणं वक्षःपीडनम् आरभताम्।",
            "kok": "मजत धाडल्या. रुग्णाक आरामांत बसयात. बेशुद्ध जाल्यार रोखडेंच हड्ड्यार दाब दिवप सुरू करात.",
            "ne": "सहायता पठाइएको छ। बिरामीलाई आरामसँग बसाउनुहोस्। अचेत भएमा तुरुन्तै छाती थिच्न सुरु गर्नुहोस्।",
            "sd": "مدد رواني ڪئي وئي آهي. مريض کي آرام سان ويهاريو. بيهوش هجي ته فوري سيني تي دٻاءُ شروع ڪريو.",
            "doi": "मदद भेजी गेई ऐ। रोगी गी अराम कन्नै ब्हाओ। बेहोश होने पर फौरन छाती दबाना शुरू करो।",
            "mni": "মতেং থাখ্রে। অনাবাবু নুংঙাইনা ফমহল্লু। পুক্নিং থোংবা লৈত্রবদি খুদক্তা থম্বোইদা নম্বা হৌরো।",
            "brx": "मदद दैथायहरबाय। लोमजानायखौ आरामेन जिरायना दोन। सांग्रांथि गैयि जायोब्ला थाबैनो बिखा नारनाय जागाय।",
            "sat": "ᱜᱚᱲᱚ ᱵᱷᱮᱡᱟ ᱟᱠᱟᱱᱟ। ᱨᱩᱜᱤ ᱟᱨᱟᱢ ᱛᱮ ᱫᱩᱲᱩᱵ ᱠᱟᱭ ᱢᱮ। ᱵᱟᱝ ᱦᱩᱥ ᱞᱮᱱᱠᱷᱟᱱ ᱛᱩᱨᱟᱹᱱᱛ ᱠᱚᱲᱟᱢ ᱞᱤᱱ ᱮᱛᱚᱦᱚᱵ ᱢᱮ।",
            "ks": "مَدَت چھُ سوزنہٕ آمُت۔ مٔریٖضَس تھٲوِو آرام سان بیٖہِتھ۔ بیہوش گَژھنہٕ وِزِ کٔرِو فورَن سیٖنہٕ دَباوُن شُروع۔",
        },
    },
    "TRAUMA_ACCIDENT": {
        "urgencyLevel": "CRITICAL_RED", "triageScore": 92, "suggestedALS": True,
        "firstAidInstructions": [
            "Apply firm, direct pressure to any active bleeding wound.",
            "Do NOT move patient if neck or spinal injury is suspected.",
            "Keep patient warm to prevent trauma shock.",
        ],
        "speechSummary": {
            "en": "Ambulance is en route! Apply firm pressure on bleeding areas. Do not move patient neck or spine.",
            "kn": "ಆಂಬ್ಯುಲೆನ್ಸ್ ಬರುತ್ತಿದೆ! ರಕ್ತಸ್ರಾವದ ಜಾಗಕ್ಕೆ ಗಟ್ಟಿಯಾಗಿ ಒತ್ತಿ ಹಿಡಿಯಿರಿ.",
            "hi": "एम्बुलेंस आ रही है! खून रोकने के लिए कपड़े से दबाव बनाएं।",
            "bn": "অ্যাম্বুলেন্স আসছে। রক্তপাতের জায়গায় শক্ত করে চাপ দিয়ে ধরুন। ঘাড় বা মেরুদণ্ড নাড়াবেন না।",
            "mr": "ॲम्ब्युलन्स येत आहे. रक्तस्त्राव होणाऱ्या भागावर घट्ट दाब द्या. मान किंवा पाठीचा कणा हलवू नका.",
            "te": "అంబులెన్స్ వస్తోంది. రక్తస్రావం అయ్యే చోట గట్టిగా నొక్కి పట్టుకోండి. మెడ లేదా వెన్నెముక కదపకండి.",
            "ta": "ஆம்புலன்ஸ் வருகிறது. இரத்தப்போக்கு உள்ள இடத்தில் உறுதியாக அழுத்தவும். கழுத்து அல்லது முதுகெலும்பை அசைக்க வேண்டாம்.",
            "gu": "એમ્બ્યુલન્સ આવી રહી છે. રક્તસ્ત્રાવની જગ્યા પર મજબૂત દબાણ આપો. ગરદન કે કરોડરજ્જુ હલાવશો નહીં.",
            "ur": "ایمبولینس آ رہی ہے۔ خون بہنے والی جگہ پر مضبوط دباؤ ڈالیں۔ گردن یا ریڑھ کی ہڈی کو نہ ہلائیں۔",
            "or": "ଆମ୍ବୁଲାନ୍ସ ଆସୁଛି। ରକ୍ତସ୍ରାବ ହେଉଥିବା ସ୍ଥାନରେ ଦୃଢ଼ ଚାପ ଦିଅନ୍ତୁ। ବେକ କିମ୍ବା ମେରୁଦଣ୍ଡ ହଲାନ୍ତୁ ନାହିଁ।",
            "ml": "ആംബുലൻസ് വരുന്നു. രക്തസ്രാവമുള്ള ഭാഗത്ത് അമർത്തിപ്പിടിക്കുക. കഴുത്തോ നട്ടെല്ലോ അനക്കരുത്.",
            "pa": "ਐਂਬੂਲੈਂਸ ਆ ਰਹੀ ਹੈ। ਖੂਨ ਵਗਣ ਵਾਲੀ ਥਾਂ ਤੇ ਮਜ਼ਬੂਤ ਦਬਾਅ ਪਾਓ। ਗਰਦਨ ਜਾਂ ਰੀੜ੍ਹ ਦੀ ਹੱਡੀ ਨਾ ਹਿਲਾਓ।",
            "as": "এম্বুলেন্স আহি আছে। ৰক্তক্ষৰণ হোৱা ঠাইত জোৰেৰে হেঁচি ধৰক। ডিঙি বা মেৰুদণ্ড নলৰাব।",
            "mai": "एम्बुलेंस आबि रहल अछि। रक्तस्राव स्थान पर मजगूती सं दबाव दिय। गरदनि वा रीढ़ नहि हिलाउ।",
            "sa": "रुग्णवाहनम् आगच्छति। रक्तस्रावस्थाने दृढं पीडयतु। ग्रीवां पृष्ठदण्डं वा मा चालयतु।",
            "kok": "ॲम्ब्युलन्स येता. रगत व्हवपी जाग्यार घट्ट दाब दियात. मान वा पाठीचो कणो हालोवं नाकात.",
            "ne": "एम्बुलेन्स आउँदैछ। रगत बगिरहेको ठाउँमा कडा दबाब दिनुहोस्। घाँटी वा मेरुदण्ड नहल्लाउनुहोस्।",
            "sd": "ايمبولينس اچي رهي آهي. رت وهندڙ هنڌ تي مضبوط دٻاءُ رکو. ڳچي يا ڪرنگهي کي نه هلايو.",
            "doi": "एम्बुलेंस आवै दी ऐ। खून बहने आह्ली थाह्र पर पक्का दबाव पाओ। धौण जां रीढ़ गी मत हलाओ।",
            "mni": "এম্বুলেন্স লাক্লি। ঈ থোকপা মফমদা কন্না নমজিল্লু। ঙক নত্রগা মখোং খোংহল্লোইদবনি।",
            "brx": "एम्बुलेन्स फैगासिनो दं। थै गनाय जायगायाव गोख्रों नारना दोन। गोदोना एबा मख्रा बारगारहोनाङा।",
            "sat": "ᱮᱢᱵᱩᱞᱮᱱᱥ ᱦᱤᱡᱩᱜ ᱠᱟᱱᱟ। ᱢᱟᱭᱟᱢ ᱚᱰᱚᱠᱚᱜ ᱡᱟᱭᱜᱟ ᱨᱮ ᱠᱮᱴᱮᱡ ᱛᱮ ᱞᱤᱱ ᱢᱮ। ᱦᱚᱴᱚᱜ ᱥᱮ ᱰᱟᱺᱰᱟᱹ ᱟᱞᱚᱢ ᱞᱟᱲᱟᱣᱟ।",
            "ks": "ایمبولینس چھِ یِوان۔ خوٗن وَہنہٕ واجنہِ جایہِ پیٹھ دَبٲوِو مَضبوٗطی سۭتؠ۔ گَردَن یا پَتھ کٔنؠ مہٕ ہَلاوِو۔",
        },
    },
    "STROKE": {
        "urgencyLevel": "CRITICAL_RED", "triageScore": 95, "suggestedALS": True,
        "firstAidInstructions": [
            "Check FAST symptoms: Face drooping, Arm weakness, Speech difficulty, Time.",
            "Keep patient lying on their side with head slightly raised.",
            "Do NOT give aspirin, medication, food, or drink.",
        ],
        "speechSummary": {
            "en": "Stroke response activated! Keep patient on their side with head elevated.",
            "kn": "ಪಾರ್ಶ್ವವಾಯು ತುರ್ತು ಸ್ಪಂದನೆ ಸಕ್ರಿಯ. ರೋಗಿಯನ್ನು ಒಂದು ಬದಿಗೆ ಮಲಗಿಸಿ.",
            "hi": "स्ट्रोक प्रोटोकॉल सक्रिय है! मरीज को करवट के बल लिटाएं।",
            "bn": "স্ট্রোক জরুরি সাড়া সক্রিয়। রোগীকে কাত করে শোয়ান এবং মাথা সামান্য উঁচু রাখুন।",
            "mr": "स्ट्रोक प्रतिसाद सक्रिय आहे. रुग्णाला कुशीवर झोपवा आणि डोके थोडे उंच ठेवा.",
            "te": "స్ట్రోక్ ప్రతిస్పందన సక్రియమైంది. రోగిని ఒక వైపుకు తిప్పి తల కొద్దిగా ఎత్తులో ఉంచండి.",
            "ta": "பக்கவாத அவசர பதில் இயக்கப்பட்டது. நோயாளியை ஒரு பக்கமாக சாய்த்து தலை சற்று உயர்த்தி வைக்கவும்.",
            "gu": "સ્ટ્રોક પ્રતિસાદ સક્રિય છે. દર્દીને પડખે સુવડાવો અને માથું થોડું ઊંચું રાખો.",
            "ur": "فالج کی ہنگامی کارروائی فعال ہے۔ مریض کو کروٹ کے بل لٹائیں اور سر تھوڑا اوپر رکھیں۔",
            "or": "ଷ୍ଟ୍ରୋକ୍ ପ୍ରତିକ୍ରିୟା ସକ୍ରିୟ ହୋଇଛି। ରୋଗୀଙ୍କୁ କଡ଼ ମାଡ଼ି ଶୁଆଇ ମୁଣ୍ଡ ଟିକେ ଉଚ୍ଚ ରଖନ୍ତୁ।",
            "ml": "സ്ട്രോക്ക് പ്രതികരണം സജീവം. രോഗിയെ ഒരു വശത്തേക്ക് ചരിച്ച് തല അല്പം ഉയർത്തി കിടത്തുക.",
            "pa": "ਸਟ੍ਰੋਕ ਪ੍ਰਤੀਕਿਰਿਆ ਸਰਗਰਮ ਹੈ। ਮਰੀਜ਼ ਨੂੰ ਪਾਸੇ ਭਾਰ ਲਿਟਾਓ ਅਤੇ ਸਿਰ ਥੋੜ੍ਹਾ ਉੱਚਾ ਰੱਖੋ।",
            "as": "ষ্ট্ৰোক সঁহাৰি সক্ৰিয়। ৰোগীক একাতি কৰি শুৱাই মূৰ সামান্য ওখকৈ ৰাখক।",
            "mai": "स्ट्रोक प्रतिक्रिया सक्रिय अछि। रोगी केँ करवट सँ सुताउ आ माथ हल्का ऊपर राखू।",
            "sa": "आघात-प्रतिक्रिया सक्रिया। रुग्णम् एकपार्श्वे शाययतु शिरश्च ईषद् उन्नमयतु।",
            "kok": "स्ट्रोक प्रतिसाद सक्रिय आसा. रुग्णाक एका कुशीक न्हिदोवन तकली मात्शी उंच दवरात.",
            "ne": "स्ट्रोक प्रतिक्रिया सक्रिय छ। बिरामीलाई कोल्टे सुताएर टाउको अलि माथि राख्नुहोस्।",
            "sd": "فالج جو جواب فعال آهي. مريض کي پاسي ڀر ليٽايو ۽ مٿو ٿورو مٿي رکو.",
            "doi": "स्ट्रोक प्रतिक्रिया सक्रिय ऐ। रोगी गी बक्खी भार लिटाओ ते सिर थोह्ड़ा उप्पर रक्खो।",
            "mni": "স্ট্রোক পাউখুম থৌরাং ওইরে। অনাবাবু নাকন অমদা থম্লগা মকোক্তা খরা থাংগৎতুনা থম্মু।",
            "brx": "स्ट्रक फिननाय जाग्रा जाबाय। लोमजानायखौ फारसेनि फारसे खालामनानै खर'खौ एसे गोजौआव दोन।",
            "sat": "ᱥᱴᱨᱳᱠ ᱛᱮᱞᱟ ᱮᱦᱚᱵ ᱟᱠᱟᱱᱟ। ᱨᱩᱜᱤ ᱢᱤᱫ ᱟᱲᱮ ᱛᱮ ᱜᱤᱛᱤᱡ ᱠᱟᱛᱮ ᱵᱚᱦᱚᱜ ᱱᱟᱥᱮ ᱪᱮᱛᱟᱱ ᱫᱚᱦᱚᱭ ᱢᱮ।",
            "ks": "فالج جوابی کاروٲئی چھِ فَعال۔ مٔریٖضَس تھٲوِو کروٹَس پیٹھ تہٕ کَلہٕ تھوڑا ہؠور۔",
        },
    },
    "RESPIRATORY": {
        "urgencyLevel": "HIGH_AMBER", "triageScore": 86, "suggestedALS": True,
        "firstAidInstructions": [
            "Help patient sit upright, leaning slightly forward (tripod position).",
            "Ensure fresh airflow; open windows or loosen tight collars.",
            "Assist with prescribed asthma inhaler if available.",
        ],
        "speechSummary": {
            "en": "Paramedics on the way. Sit upright and lean slightly forward.",
            "kn": "ಆಂಬ್ಯುಲೆನ್ಸ್ ಬರುತ್ತಿದೆ. ನೇರವಾಗಿ ಕುಳಿತು ಮುಂದಕ್ಕೆ ಬಾಗಿ.",
            "hi": "मदद रास्ते में है। मरीज को सीधा बैठाकर आगे झुकने दें।",
            "bn": "প্যারামেডিক্স আসছে। সোজা হয়ে বসে সামান্য সামনের দিকে ঝুঁকে থাকুন।",
            "mr": "वैद्यकीय पथक येत आहे. ताठ बसून किंचित पुढे झुका आणि मोकळी हवा राहू द्या.",
            "te": "పారామెడిక్స్ వస్తున్నారు. నిటారుగా కూర్చుని కొద్దిగా ముందుకు వంగండి.",
            "ta": "மருத்துவக் குழு வருகிறது. நேராக உட்கார்ந்து சற்று முன்னால் சாயுங்கள்.",
            "gu": "પેરામેડિક્સ આવી રહ્યા છે. સીધા બેસીને થોડા આગળ નમો અને તાજી હવા રાખો.",
            "ur": "پیرامیڈیکس راستے میں ہیں۔ سیدھے بیٹھیں اور تھوڑا آگے جھکیں۔",
            "or": "ପାରାମେଡିକ୍ସ ଆସୁଛନ୍ତି। ସିଧା ବସି ସାମାନ୍ୟ ଆଗକୁ ନଇଁ ରୁହନ୍ତୁ।",
            "ml": "പാരാമെഡിക്സ് എത്തുന്നു. നിവർന്നിരുന്ന് അല്പം മുന്നോട്ട് ചായുക.",
            "pa": "ਪੈਰਾਮੈਡਿਕਸ ਆ ਰਹੇ ਹਨ। ਸਿੱਧੇ ਬੈਠੋ ਅਤੇ ਥੋੜ੍ਹਾ ਅੱਗੇ ਝੁਕੋ।",
            "as": "পেৰামেডিক্স আহি আছে। চিধাকৈ বহি অলপ আগুৱাই হালি থাকক।",
            "mai": "पैरामेडिक्स आबि रहल अछि। सोझ बैसि हल्का आगू झुकू।",
            "sa": "चिकित्सा-दलं समागच्छति। ऋजुः उपविश्य ईषद् अग्रतः नमतु।",
            "kok": "पॅरामेडिक्स येतात. नेट बसात आनी मात्शे मुखार बागावात.",
            "ne": "प्यारामेडिक्स आउँदैछन्। सिधा बसेर अलिकति अगाडि झुक्नुहोस्।",
            "sd": "پيراميڊڪس اچي رهيا آهن. سڌو ويهو ۽ ٿورو اڳتي جهڪو.",
            "doi": "पैरामेडिक्स आवै दे न। सिद्धे बैठो ते थोह्ड़ा अग्गें झुको।",
            "mni": "প্যারামেদিক্স লাক্লি। চুম্না ফম্লগা মমাংদা খরা খিকতুনা লৈয়ু।",
            "brx": "पेरामेडिक्स फैगासिनो दं। थोंगोर जिरायनानै सिगांथिं एसे गंग्लयना था।",
            "sat": "ᱯᱟᱨᱟᱢᱮᱰᱤᱠᱥ ᱠᱚ ᱦᱤᱡᱩᱜ ᱠᱟᱱᱟ। ᱥᱚᱡᱷᱮ ᱫᱩᱲᱩᱵ ᱠᱟᱛᱮ ᱱᱟᱥᱮ ᱞᱟᱦᱟ ᱛᱮ ᱱᱩᱭᱩᱜ ᱢᱮ।",
            "ks": "پیرامیڈِکس چھِ وَتِہ پیٹھ۔ سؠدھِہ بیہِو تہٕ تھوڑا برۄنٛہہ کُن جُھکِو۔",
        },
    },
    "ELDERLY_FALL": {
        "urgencyLevel": "HIGH_AMBER", "triageScore": 80, "suggestedALS": False,
        "firstAidInstructions": [
            "Do NOT rush to pull the person up; check for hip or head pain.",
            "Support head and limbs with cushions or folded blankets.",
            "Cover with a warm blanket and reassure calmly.",
        ],
        "speechSummary": {
            "en": "Help is dispatched. Do not lift the person quickly. Keep them warm.",
            "kn": "ಸಹಾಯ ಬರುತ್ತಿದೆ. ಬಿದ್ದಿರುವ ವ್ಯಕ್ತಿಯನ್ನು ಎತ್ತಬೇಡಿ.",
            "hi": "सहायता आ रही है। व्यक्ति को एकदम से न उठाएं।",
            "bn": "সাহায্য পাঠানো হয়েছে। ব্যক্তিকে তাড়াহুড়ো করে তুলবেন না, গরম রাখুন।",
            "mr": "मदत येत आहे. पडलेल्या व्यक्तीला घाईने उचलू नका आणि ऊबदार ठेवा.",
            "te": "సహాయం వస్తోంది. పడిపోయిన వ్యక్తిని త్వరపడి లేపకండి. వెచ్చగా ఉంచండి.",
            "ta": "உதவி அனுப்பப்பட்டுள்ளது. விழுந்தவரை அவசரமாக தூக்க வேண்டாம், கதகதப்பாக வைக்கவும்.",
            "gu": "મદદ રવાના થઈ ગઈ છે. વ્યક્તિને ઉતાવળે ઊભા ન કરો અને હૂંફાળા રાખો.",
            "ur": "مدد روانہ کر دی گئی ہے۔ گرے ہوئے شخص کو جلدی نہ اٹھائیں اور گرم رکھیں۔",
            "or": "ସହାୟତା ପଠାଯାଇଛି। ପଡ଼ିଥିବା ବ୍ୟକ୍ତିଙ୍କୁ ତରତର ହୋଇ ଉଠାନ୍ତୁ ନାହିଁ, ଉଷ୍ମ ରଖନ୍ତୁ।",
            "ml": "സഹായം അയച്ചിട്ടുണ്ട്. വീണ വ്യക്തിയെ പെട്ടെന്ന് എഴുന്നേൽപ്പിക്കരുത്. ചൂട് നിലനിർത്തുക.",
            "pa": "ਮਦਦ ਰਵਾਨਾ ਹੋ ਗਈ ਹੈ। ਡਿੱਗੇ ਵਿਅਕਤੀ ਨੂੰ ਜਲਦੀ ਨਾ ਚੁੱਕੋ ਅਤੇ ਗਰਮ ਰੱਖੋ।",
            "as": "সহায় পঠোৱা হৈছে। পৰা ব্যক্তিজনক খৰখেদাকৈ নুতুলিব, গৰম কৰি ৰাখক।",
            "mai": "मदद पठाओल गेल अछि। खसल व्यक्ति केँ जल्दी नहि उठाउ आ गरम राखू।",
            "sa": "साहाय्यं प्रेषितम्। पतितं जनं शीघ्रं न उत्थापयतु, उष्णं च रक्षतु।",
            "kok": "मजत धाडल्या. पडिल्ल्या मनशाक घाईन उखलूं नाकात आनी ऊब दवरात.",
            "ne": "सहायता पठाइएको छ। लडेको व्यक्तिलाई हतारमा नउठाउनुहोस् र न्यानो राख्नुहोस्।",
            "sd": "مدد رواني ڪئي وئي آهي. ڪريل شخص کي تڪڙ ۾ نه کڻو ۽ گرم رکو.",
            "doi": "मदद भेजी गेई ऐ। डिग्गे दे बंधे गी झटपट मत चुक्को ते गर्म रक्खो।",
            "mni": "মতেং থাখ্রে। তুরবা মীওইবু থুনা থাঙ্গৎকনু, শাওনা থম্মু।",
            "brx": "मदद दैथायहरबाय। गोग्लैनाय सुबुंखौ दाबसेयाव दैखांङाखै, दुंनायै दोन।",
            "sat": "ᱜᱚᱲᱚ ᱵᱷᱮᱡᱟ ᱟᱠᱟᱱᱟ। ᱧᱩᱨ ᱟᱠᱟᱱ ᱦᱚᱲ ᱞᱚᱜᱚᱱ ᱟᱞᱚᱢ ᱛᱩᱞᱮᱭᱟ, ᱩᱨᱜᱩᱢ ᱫᱚᱦᱚᱭ ᱢᱮ।",
            "ks": "مَدَت چھُ سوزنہٕ آمُت۔ پؠومُت شَخص مہٕ تُلِو جَلدی، تَپِش بَرقَرار تھٲوِو۔",
        },
    },
    "MATERNAL_CRITICAL": {
        "urgencyLevel": "CRITICAL_RED", "triageScore": 95, "suggestedALS": True,
        "firstAidInstructions": [
            "Keep the patient lying on their left side and reassure them.",
            "Do not give food or drink if urgent surgery may be needed.",
            "Keep emergency documents and blood group information ready.",
        ],
        "speechSummary": {
            "en": "Maternity emergency response activated. Keep the patient on their left side.",
            "kn": "ಮಾತೃತ್ವ ತುರ್ತು ಸ್ಪಂದನೆ ಸಕ್ರಿಯ. ರೋಗಿಯನ್ನು ಎಡಭಾಗಕ್ಕೆ ಮಲಗಿಸಿ.",
            "hi": "मातृत्व आपातकाल सक्रिय। मरीज को बाईं करवट लिटाएं।",
            "bn": "মাতৃত্বকালীন জরুরি সাড়া সক্রিয়। রোগীকে বাম কাত করে শোয়ান।",
            "mr": "प्रसूती आपत्कालीन प्रतिसाद सक्रिय. रुग्णाला डाव्या कुशीवर झोपवा.",
            "te": "ప్రసూతి అత్యవసర స్పందన సక్రియమైంది. రోగిని ఎడమ వైపుకు తిప్పి పడుకోబెట్టండి.",
            "ta": "மகப்பேறு அவசர பதில் இயக்கப்பட்டது. நோயாளியை இடது பக்கமாக படுக்க வைக்கவும்.",
            "gu": "માતૃત્વ કટોકટી પ્રતિસાદ સક્રિય છે. દર્દીને ડાબી બાજુ પડખે સુવડાવો.",
            "ur": "زچگی کی ہنگامی کارروائی فعال ہے۔ مریضہ کو بائیں کروٹ لٹائیں۔",
            "or": "ମାତୃତ୍ୱ ଜରୁରୀକାଳୀନ ପ୍ରତିକ୍ରିୟା ସକ୍ରିୟ। ରୋଗୀଙ୍କୁ ବାମ କଡ଼ରେ ଶୁଆନ୍ତୁ।",
            "ml": "മാതൃത്വ അടിയന്തര പ്രതികരണം സജീവം. രോഗിയെ ഇടതുവശം ചരിച്ച് കിടത്തുക.",
            "pa": "ਜਣੇਪਾ ਐਮਰਜੈਂਸੀ ਪ੍ਰਤੀਕਿਰਿਆ ਸਰਗਰਮ ਹੈ। ਮਰੀਜ਼ ਨੂੰ ਖੱਬੇ ਪਾਸੇ ਲਿਟਾਓ।",
            "as": "মাতৃত্বকালীন জৰুৰী সঁহাৰি সক্ৰিয়। ৰোগীক বাওঁফালে কাতি কৰি শুৱাওক।",
            "mai": "मातृत्व आपात प्रतिक्रिया सक्रिय अछि। रोगी केँ बायाँ करवट सुताउ।",
            "sa": "मातृत्व-आपत्प्रतिक्रिया सक्रिया। रुग्णां वामपार्श्वे शाययतु।",
            "kok": "बाळंतीण आपात प्रतिसाद सक्रिय आसा. रुग्णाक दाव्या कुशीक न्हिदोवात.",
            "ne": "प्रसूति आपतकालीन प्रतिक्रिया सक्रिय छ। बिरामीलाई बायाँ कोल्टे सुताउनुहोस्।",
            "sd": "زچگي جو ايمرجنسي جواب فعال آهي. مريضه کي کاٻي پاسي ليٽايو.",
            "doi": "मातृत्व आपात प्रतिक्रिया सक्रिय ऐ। रोगी गी खब्बे पासे लिटाओ।",
            "mni": "মমা ওইবীগী ইমর্জেন্সী পাউখুম থৌরাং ওইরে। অনাবাবু ওথংবা নাকন্দা হিপ্পু।",
            "brx": "बिमानि आपात फिननाय जाग्रा जाबाय। लोमजानायखौ आकसि फारसे खालामना दोन।",
            "sat": "ᱮᱸᱜᱟᱛ ᱟᱯᱟᱛᱠᱟᱞᱤᱱ ᱛᱮᱞᱟ ᱮᱦᱚᱵ ᱟᱠᱟᱱᱟ। ᱨᱩᱜᱤ ᱞᱮᱸᱜᱟ ᱟᱲᱮ ᱛᱮ ᱜᱤᱛᱤᱡ ᱠᱟᱭ ᱢᱮ।",
            "ks": "زَچگی ہٕنٛز ہنگامی کاروٲئی چھِ فَعال۔ مٔریٖضَس تھٲوِو کھوورِ کروٹَس پیٹھ۔",
        },
    },
    "GENERAL_MEDICAL": {
        "urgencyLevel": "MODERATE_YELLOW", "triageScore": 72, "suggestedALS": False,
        "firstAidInstructions": [
            "Stay with the patient in a safe, shaded location.",
            "Keep emergency phone line clear for dispatcher calls.",
        ],
        "speechSummary": {
            "en": "Emergency request registered. Stay calm and keep phone line open.",
            "kn": "ತುರ್ತು ವಿನಂತಿ ದಾಖಲಾಗಿದೆ. ಶಾಂತವಾಗಿರಿ.",
            "hi": "आपातकालीन अनुरोध दर्ज हो गया। शांत रहें।",
            "bn": "জরুরি অনুরোধ নথিভুক্ত হয়েছে। শান্ত থাকুন এবং ফোন লাইন খোলা রাখুন।",
            "mr": "आपत्कालीन विनंती नोंदवली आहे. शांत राहा आणि फोन लाइन मोकळी ठेवा.",
            "te": "అత్యవసర అభ్యర్థన నమోదైంది. ప్రశాంతంగా ఉండి ఫోన్ లైన్ ఖాళీగా ఉంచండి.",
            "ta": "அவசர கோரிக்கை பதிவு செய்யப்பட்டது. அமைதியாக இருந்து தொலைபேசியை திறந்தே வைக்கவும்.",
            "gu": "કટોકટી વિનંતી નોંધાઈ ગઈ છે. શાંત રહો અને ફોન લાઇન ચાલુ રાખો.",
            "ur": "ہنگامی درخواست درج ہو گئی ہے۔ پُرسکون رہیں اور فون لائن کھلی رکھیں۔",
            "or": "ଜରୁରୀକାଳୀନ ଅନୁରୋଧ ପଞ୍ଜୀକୃତ ହୋଇଛି। ଶାନ୍ତ ରୁହନ୍ତୁ ଏବଂ ଫୋନ୍ ଲାଇନ୍ ଖୋଲା ରଖନ୍ତୁ।",
            "ml": "അടിയന്തര അഭ്യർത്ഥന രേഖപ്പെടുത്തി. ശാന്തരായിരിക്കുക, ഫോൺ ലൈൻ തുറന്നു വെക്കുക.",
            "pa": "ਐਮਰਜੈਂਸੀ ਬੇਨਤੀ ਦਰਜ ਹੋ ਗਈ ਹੈ। ਸ਼ਾਂਤ ਰਹੋ ਅਤੇ ਫ਼ੋਨ ਲਾਈਨ ਖੁੱਲ੍ਹੀ ਰੱਖੋ।",
            "as": "জৰুৰী অনুৰোধ পঞ্জীয়ন হৈছে। শান্ত থাকক আৰু ফোন লাইন খোলা ৰাখক।",
            "mai": "आपातकालीन अनुरोध दर्ज भऽ गेल अछि। शांत रहू आ फोन लाइन खुजल राखू।",
            "sa": "आपत्कालीन-याचना पञ्जीकृता। शान्तः भवतु दूरभाष-सम्पर्कं च मुक्तं स्थापयतु।",
            "kok": "आपातकालीन विनंती नोंद जाल्या. शांत रावात आनी फोन लायन उगती दवरात.",
            "ne": "आपतकालीन अनुरोध दर्ता भएको छ। शान्त रहनुहोस् र फोन लाइन खुला राख्नुहोस्।",
            "sd": "ايمرجنسي درخواست داخل ٿي وئي آهي. پرسڪون رهو ۽ فون لائين کليل رکو.",
            "doi": "आपातकालीन बिनती दर्ज होई गेई ऐ। शांत रौह्ओ ते फोन लाइन खुल्ली रक्खो।",
            "mni": "ইমর্জেন্সী হায়জবা ইশিনখ্রে। শান্ত ওইয়ু অমসুং ফোন লাইন হাংনা থম্মু।",
            "brx": "आपातकालीन आरज रेजिसतार जाबाय। गोजोनै था आरो फन लाइन खेवना दोन।",
            "sat": "ᱟᱯᱟᱛᱠᱟᱞᱤᱱ ᱱᱮᱦᱚᱨ ᱫᱚᱨᱡᱽ ᱟᱠᱟᱱᱟ। ᱛᱷᱤᱨ ᱛᱟᱦᱮᱸᱱ ᱢᱮ ᱟᱨ ᱯᱷᱳᱱ ᱞᱟᱭᱤᱱ ᱡᱷᱤᱡ ᱫᱚᱦᱚᱭ ᱢᱮ।",
            "ks": "ہنگامی دَرخواست گٔیہِ دَرج۔ پُرسکوٗن روزِو تہٕ فون لائِن تھٲوِو کھوٗلہٕ۔",
        },
    },
}


@dataclass
class ResponderSnapshot:
    id: str
    name: str
    type: str
    vehicle_number: str
    driver_name: str
    contact_number: str
    base_hospital: str
    current_lat: float
    current_lng: float
    is_available: bool
    speed_kmh: int
    eta_minutes: int


@dataclass
class HospitalSnapshot:
    id: str
    name: str
    area: str
    latitude: float
    longitude: float
    trauma_level: int
    icu_beds_available: int
    oxygen_available: bool
    contact_number: str


@dataclass
class DispatchDecision:
    matched_responder: dict[str, Any]
    matched_hospital: dict[str, Any]
    distance_km: float
    estimated_arrival_minutes: int
    urgency_level: str
    triage_score: int
    suggested_als: bool
    equity_priority_applied: bool
    ai_rationale: str


def get_guidance(category: str) -> dict[str, Any]:
    import copy
    return copy.deepcopy(GUIDANCE.get(category, GUIDANCE["GENERAL_MEDICAL"]))


def run_dispatch(
    location: dict[str, Any],
    category: str,
    is_peripheral: bool,
    responders: list[ResponderSnapshot],
    hospitals: list[HospitalSnapshot],
) -> DispatchDecision:
    """
    Stateless AI dispatch scorer.
    Weights: proximity 45 %, ALS capability 35 %, ETA 10 %, equity bonus 10 %.
    """
    requires_als = category in _ALS_CATEGORIES

    # Nearest hospital by Haversine distance
    nearest_h = min(
        hospitals,
        key=lambda h: haversine_meters(location["latitude"], location["longitude"], h.latitude, h.longitude),
    )

    available = [r for r in responders if r.is_available] or list(responders)
    best: ResponderSnapshot | None = None
    best_score = float("-inf")
    best_distance_km = 0.0
    best_eta = 6

    for r in available:
        dist_m = haversine_meters(location["latitude"], location["longitude"], r.current_lat, r.current_lng)
        dist_km = dist_m / 1000

        capability = (
            100 if requires_als and r.type in ("ALS_AMBULANCE", "TRAUMA_MOBILE_ICU")
            else 95 if not requires_als and r.type == "FIRST_RESPONDER_BIKE"
            else 70
        )
        distance_score = max(0.0, 100.0 - dist_km * 10)
        eta = max(2, round((dist_km / (r.speed_kmh or 35)) * 60 * 1.3))
        equity_bonus = 15 if is_peripheral else 0
        score = distance_score * 0.45 + capability * 0.35 + (100 - eta * 5) * 0.10 + equity_bonus

        if score > best_score:
            best, best_score, best_distance_km, best_eta = r, score, dist_km, eta

    assert best is not None

    triage = get_guidance(category)
    responder_dict = {
        "id": best.id,
        "name": best.name,
        "type": best.type,
        "vehicleNumber": best.vehicle_number,
        "driverName": best.driver_name,
        "contactNumber": best.contact_number,
        "baseHospital": best.base_hospital,
        "currentLocation": {"latitude": best.current_lat, "longitude": best.current_lng},
        "isAvailable": False,
        "speedKmh": best.speed_kmh,
        "etaMinutes": best_eta,
    }
    hospital_dict = {
        "id": nearest_h.id,
        "name": nearest_h.name,
        "area": nearest_h.area,
        "latitude": nearest_h.latitude,
        "longitude": nearest_h.longitude,
        "traumaLevel": nearest_h.trauma_level,
        "icuBedsAvailable": nearest_h.icu_beds_available,
        "oxygenAvailable": nearest_h.oxygen_available,
        "contactNumber": nearest_h.contact_number,
    }
    return DispatchDecision(
        matched_responder=responder_dict,
        matched_hospital=hospital_dict,
        distance_km=round(best_distance_km, 1),
        estimated_arrival_minutes=best_eta,
        urgency_level=triage["urgencyLevel"],
        triage_score=triage["triageScore"],
        suggested_als=triage["suggestedALS"],
        equity_priority_applied=is_peripheral,
        ai_rationale=(
            f"Assigned {best.name} ({best.type}) based on proximity "
            f"({best_distance_km:.1f} km, ETA ~{best_eta} min) & nearest trauma center "
            f"{nearest_h.name}."
            + (" Peripheral Ward equity weighting applied." if is_peripheral else "")
        ),
    )
