export interface LanguagePhrase {
  id: number;
  lang: string;
  region: string;
  forever: string;
  love: string;
  roman?: string;
}

export interface LoveNote {
  index: string;
  title: string;
  line: string;
  detail: string;
}

export const TOTAL_PHRASES = 22186;
export const ANNIVERSARY_DATE_LABEL = "12 December 2025";
export const ANNIVERSARY_ISO = "2025-12-12T00:00:00";
export const SIGNATURE_URL = "https://Gracefaith.github.io/DGO/";
export const EMBLEM_PHOTO_URL = "./src/assets/images/emblem_190e_rose_1798635690210.jpg";

export const LOVE_NOTES: LoveNote[] = [
  {
    index: "01",
    title: "Your Eyes",
    line: "I love your eyes",
    detail: "The calmest place I know — every time you look at me, everything quietens down.",
  },
  {
    index: "02",
    title: "Your Smile",
    line: "I love your smile",
    detail: "The effortless way you light up a room and turn any ordinary moment into my favorite memory.",
  },
  {
    index: "03",
    title: "How You Treat Me",
    line: "I love how you treat me",
    detail: "With gentleness, respect, consistency, and the kind of care I never have to question.",
  },
  {
    index: "04",
    title: "Your Patience",
    line: "I love that you are patient with me",
    detail: "Through every mood and every quiet day, you meet me with steady warmth and understanding.",
  },
  {
    index: "05",
    title: "My Twin",
    line: "I love that you are my twin",
    detail: "Same wavelength, same jokes, same heart — my best friend and my forever person.",
  },
];

// 122 distinct languages saying "Always and forever" + "I love you"
export const LANGUAGES: LanguagePhrase[] = [
  { id: 1, lang: "English", region: "Global", forever: "Always and forever", love: "I love you" },
  { id: 2, lang: "Swahili", region: "East Africa", forever: "Daima na milele", love: "Nakupenda" },
  { id: 3, lang: "Kikuyu", region: "Kenya", forever: "Hĩndĩ ciothe na tene na tene", love: "Nĩngwendete" },
  { id: 4, lang: "Luo", region: "Kenya", forever: "Pile gi nyaka chieng'", love: "Aheri" },
  { id: 5, lang: "Kamba", region: "Kenya", forever: "Kĩla ĩvinda na tene na tene", love: "Nĩnũkwenda" },
  { id: 6, lang: "Luhya", region: "Kenya", forever: "Buli lwa na buli lwa", love: "Nkhwenya" },
  { id: 7, lang: "Kalenjin", region: "Kenya", forever: "Tugul ak koigeny", love: "Achamin" },
  { id: 8, lang: "Maasai", region: "East Africa", forever: "Ntarasi o lparakuo", love: "Ayyieng' iyie" },
  { id: 9, lang: "French", region: "Europe", forever: "Toujours et à jamais", love: "Je t'aime" },
  { id: 10, lang: "Spanish", region: "Europe & Americas", forever: "Siempre y para siempre", love: "Te amo" },
  { id: 11, lang: "Italian", region: "Europe", forever: "Sempre e per sempre", love: "Ti amo" },
  { id: 12, lang: "Portuguese", region: "Europe & Americas", forever: "Sempre e para sempre", love: "Eu te amo" },
  { id: 13, lang: "German", region: "Europe", forever: "Immer und ewig", love: "Ich liebe dich" },
  { id: 14, lang: "Dutch", region: "Europe", forever: "Altijd en voor altijd", love: "Ik hou van jou" },
  { id: 15, lang: "Japanese", region: "East Asia", forever: "いつも、そして永遠に", love: "愛してる", roman: "Itsumo, soshite eien ni · Aishiteru" },
  { id: 16, lang: "Korean", region: "East Asia", forever: "언제나 그리고 영원히", love: "사랑해", roman: "Eonjena geurigo yeongwonhi · Saranghae" },
  { id: 17, lang: "Chinese (Simplified)", region: "East Asia", forever: "永远且一直", love: "我爱你", roman: "Yǒngyuǎn qiě yīzhí · Wǒ ài nǐ" },
  { id: 18, lang: "Chinese (Traditional)", region: "East Asia", forever: "永遠且一直", love: "我愛你", roman: "Yǒngyuǎn qiě yīzhí · Wǒ ài nǐ" },
  { id: 19, lang: "Cantonese", region: "East Asia", forever: "永遠同埋一直", love: "我愛你", roman: "Wing5 jyun5 tung4 maai4 jat1 zik6 · Ngo5 oi3 nei5" },
  { id: 20, lang: "Arabic", region: "Middle East & N. Africa", forever: "دائماً وإلى الأبد", love: "أحبك", roman: "Dā'iman wa ilā al-abad · Uḥibbuka" },
  { id: 21, lang: "Russian", region: "Eurasia", forever: "Всегда и навсегда", love: "Я люблю тебя", roman: "Vsegda i navsegda · Ya lyublyu tebya" },
  { id: 22, lang: "Hindi", region: "South Asia", forever: "हमेशा और सदा के लिए", love: "मैं तुमसे प्यार करता हूँ", roman: "Hamesha aur sada ke liye · Main tumse pyaar karti hoon" },
  { id: 23, lang: "Greek", region: "Europe", forever: "Πάντα και για πάντα", love: "Σ' αγαπώ", roman: "Panta kai gia panta · S'agapo" },
  { id: 24, lang: "Turkish", region: "Eurasia", forever: "Her zaman ve sonsuza dek", love: "Seni seviyorum" },
  { id: 25, lang: "Yoruba", region: "West Africa", forever: "Nígbà gbogbo àti títí láé", love: "Mo nífẹ̀ẹ́ rẹ" },
  { id: 26, lang: "Igbo", region: "West Africa", forever: "Mgbe niile na ruo mgbe ebighị ebi", love: "A hụrụ m gị n'anya" },
  { id: 27, lang: "Hausa", region: "West Africa", forever: "Kullum kuma har abada", love: "Ina son ka" },
  { id: 28, lang: "Zulu", region: "Southern Africa", forever: "Njalo futhi kuze kube phakade", love: "Ngiyakuthanda" },
  { id: 29, lang: "Xhosa", region: "Southern Africa", forever: "Ngalo lonke ixesha naphakade", love: "Ndiyakuthanda" },
  { id: 30, lang: "Afrikaans", region: "Southern Africa", forever: "Altyd en vir ewig", love: "Ek het jou lief" },
  { id: 31, lang: "Shona", region: "Southern Africa", forever: "Nguva dzose uye nekusingaperi", love: "Ndinokuda" },
  { id: 32, lang: "Amharic", region: "East Africa", forever: "ሁልጊዜ እና ለዘላለም", love: "እወድሃለሁ", roman: "Hulgize ina lezelalem · Ewedihalehu" },
  { id: 33, lang: "Somali", region: "East Africa", forever: "Mar walba iyo weligaa", love: "Waan ku jeclahay" },
  { id: 34, lang: "Tigrinya", region: "East Africa", forever: "ኩሉ ግዜን ንዘልኣለምን", love: "የፍቅረካ እየ", roman: "Kulu gizen nzelalemn · Yefqireka eye" },
  { id: 35, lang: "Oromo", region: "East Africa", forever: "Yeroo hundaa fi bara baraan", love: "Siin jaalladha" },
  { id: 36, lang: "Luganda", region: "East Africa", forever: "Bulijjo era emirembe gyonna", love: "Nkwagala" },
  { id: 37, lang: "Kinyarwanda", region: "East Africa", forever: "Buri gihe n'iteka ryose", love: "Ndagukunda" },
  { id: 38, lang: "Kirundi", region: "East Africa", forever: "Ibihe vyose n'imyaka yose", love: "Ndagukunda" },
  { id: 39, lang: "Chichewa", region: "Southern Africa", forever: "Nthawi zonse ndi mpaka kalekale", love: "Ndimakukonda" },
  { id: 40, lang: "Sesotho", region: "Southern Africa", forever: "Kamehla le ka ho sa feleng", love: "Ke a o rata" },
  { id: 41, lang: "Setswana", region: "Southern Africa", forever: "Ka metlha le ka bosakhutleng", love: "Ke a go rata" },
  { id: 42, lang: "Twi", region: "West Africa", forever: "Daa ne daa", love: "Me dɔ wo" },
  { id: 43, lang: "Wolof", region: "West Africa", forever: "Saa su ne ak ba fàww", love: "Dama la nob" },
  { id: 44, lang: "Malagasy", region: "East Africa", forever: "Mandrakariva sy mandrakizay", love: "Tiako ianao" },
  { id: 45, lang: "Lingala", region: "Central Africa", forever: "Ntango nyonso mpe libela", love: "Nalingi yo" },
  { id: 46, lang: "Kongo", region: "Central Africa", forever: "Ntangu yonso ye mvula na mvula", love: "Mono zola nge" },
  { id: 47, lang: "Tswana (Sepedi)", region: "Southern Africa", forever: "Ka mehla le go ya go ile", love: "Ke a go rata" },
  { id: 48, lang: "Tsonga", region: "Southern Africa", forever: "Nkarhi hinkwawo ni hilaha ku nga heriki", love: "Ndza ku rhandza" },
  { id: 49, lang: "Ndebele", region: "Southern Africa", forever: "Njalonjalo laphakade", love: "Ngiyakuthanda" },
  { id: 50, lang: "Ewe", region: "West Africa", forever: "Ɣesiaɣi kple tegbee", love: "Melɔ̃ wò" },
  { id: 51, lang: "Swedish", region: "Europe", forever: "Alltid och för evigt", love: "Jag älskar dig" },
  { id: 52, lang: "Norwegian", region: "Europe", forever: "Alltid og for alltid", love: "Jeg elsker deg" },
  { id: 53, lang: "Danish", region: "Europe", forever: "Altid og for evigt", love: "Jeg elsker dig" },
  { id: 54, lang: "Finnish", region: "Europe", forever: "Aina ja ikuisesti", love: "Rakastan sinua" },
  { id: 55, lang: "Icelandic", region: "Europe", forever: "Alltaf og að eilífu", love: "Ég elska þig" },
  { id: 56, lang: "Polish", region: "Europe", forever: "Zawsze i na zawsze", love: "Kocham cię" },
  { id: 57, lang: "Czech", region: "Europe", forever: "Vždy a navždy", love: "Miluji tě" },
  { id: 58, lang: "Slovak", region: "Europe", forever: "Vždy a navždy", love: "Ľúbim ťa" },
  { id: 59, lang: "Hungarian", region: "Europe", forever: "Mindig és mindörökké", love: "Szeretlek" },
  { id: 60, lang: "Romanian", region: "Europe", forever: "Mereu și pentru totdeauna", love: "Te iubesc" },
  { id: 61, lang: "Bulgarian", region: "Europe", forever: "Винаги и завинаги", love: "Обичам те", roman: "Vinagi i zavinagi · Obicham te" },
  { id: 62, lang: "Ukrainian", region: "Europe", forever: "Завжди і назавжди", love: "Я тебе кохаю", roman: "Zavzhdy i nazavzhdy · Ya tebe kokhayu" },
  { id: 63, lang: "Croatian", region: "Europe", forever: "Uvijek i zauvijek", love: "Volim te" },
  { id: 64, lang: "Serbian", region: "Europe", forever: "Увек и заувек", love: "Волим те", roman: "Uvek i zauvek · Volim te" },
  { id: 65, lang: "Bosnian", region: "Europe", forever: "Uvijek i zauvijek", love: "Volim te" },
  { id: 66, lang: "Slovenian", region: "Europe", forever: "Vedno in za vedno", love: "Ljubim te" },
  { id: 67, lang: "Macedonian", region: "Europe", forever: "Секогаш и засекогаш", love: "Те сакам", roman: "Sekogaš i zasekogash · Te sakam" },
  { id: 68, lang: "Albanian", region: "Europe", forever: "Gjithmonë dhe përgjithmonë", love: "Të dua" },
  { id: 69, lang: "Lithuanian", region: "Europe", forever: "Visada ir amžinai", love: "Aš tave myliu" },
  { id: 70, lang: "Latvian", region: "Europe", forever: "Vienmēr un mūžīgi", love: "Es tevi mīlu" },
  { id: 71, lang: "Estonian", region: "Europe", forever: "Alati ja igavesti", love: "Ma armastan sind" },
  { id: 72, lang: "Catalan", region: "Europe", forever: "Sempre i per sempre", love: "T'estimo" },
  { id: 73, lang: "Basque", region: "Europe", forever: "Beti eta betiko", love: "Maite zaitut" },
  { id: 74, lang: "Galician", region: "Europe", forever: "Sempre e para sempre", love: "Ámote" },
  { id: 75, lang: "Irish", region: "Europe", forever: "I gcónaí agus go deo", love: "Gráim thú" },
  { id: 76, lang: "Welsh", region: "Europe", forever: "Bob amser ac am byth", love: "Rwy'n dy garu di" },
  { id: 77, lang: "Scottish Gaelic", region: "Europe", forever: "An-còmhnaidh agus gu bràth", love: "Tha gaol agam ort" },
  { id: 78, lang: "Maltese", region: "Europe", forever: "Dejjem u għal dejjem", love: "Inħobbok" },
  { id: 79, lang: "Luxembourgish", region: "Europe", forever: "Ëmmer an éiweg", love: "Ech hunn dech gär" },
  { id: 80, lang: "Belarusian", region: "Europe", forever: "Заўсёды і назаўжды", love: "Я цябе кахаю", roman: "Zaŭsiody i nazaŭždy · Ja ciabie kachaju" },
  { id: 81, lang: "Hebrew", region: "Middle East", forever: "תמיד ולנצח", love: "אני אוהבת אותך", roman: "Tamid ve-lanetzach · Ani ohevet otkha" },
  { id: 82, lang: "Persian (Farsi)", region: "Middle East", forever: "همیشه و تا ابد", love: "دوستت دارم", roman: "Hamisheh va ta abad · Dooset daram" },
  { id: 83, lang: "Kurdish", region: "Middle East", forever: "Her dem û heta hetayê", love: "Ez te hez dikim" },
  { id: 84, lang: "Armenian", region: "Caucasus", forever: "Միշտ և հավիտյան", love: "Ես քեզ սիրում եմ", roman: "Misht yev havityan · Yes kez sirum em" },
  { id: 85, lang: "Georgian", region: "Caucasus", forever: "ყოველთვის და სამუდამოდ", love: "მიყვარხარ", roman: "Qoveltvis da samudamod · Miqvarkhar" },
  { id: 86, lang: "Azerbaijani", region: "Caucasus", forever: "Həmişə və əbədi", love: "Səni sevirəm" },
  { id: 87, lang: "Kazakh", region: "Central Asia", forever: "Әрқашан және мәңгі", love: "Мен сені сүйемін", roman: "Arqashan jane mangi · Men seni suyemin" },
  { id: 88, lang: "Uzbek", region: "Central Asia", forever: "Har doim va abadiy", love: "Men seni sevaman" },
  { id: 89, lang: "Kyrgyz", region: "Central Asia", forever: "Ар дайым жана түбөлүк", love: "Мен сени сүйөм", roman: "Ar dayym jana tuboluk · Men seni suyom" },
  { id: 90, lang: "Tajik", region: "Central Asia", forever: "Ҳамеша ва то абад", love: "Ман туро дӯст медорам", roman: "Hamesha va to abad · Man turo dust medoram" },
  { id: 91, lang: "Mongolian", region: "East Asia", forever: "Үргэлж бас үүрд", love: "Би чамд хайртай", roman: "Ürgelj bas üürd · Bi chamd khairtai" },
  { id: 92, lang: "Urdu", region: "South Asia", forever: "ہمیشہ اور سدا کے لیے", love: "مجھے تم سے محبت ہے", roman: "Hamesha aur sada ke liye · Mujhe tumse mohabbat hai" },
  { id: 93, lang: "Bengali", region: "South Asia", forever: "সবসময় এবং চিরকাল", love: "আমি তোমায় ভালোবাসি", roman: "Shobshomoy ebong chirokal · Ami tomay bhalobashi" },
  { id: 94, lang: "Punjabi", region: "South Asia", forever: "ਹਮੇਸ਼ਾ ਅਤੇ ਸਦਾ ਲਈ", love: "ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ", roman: "Hamesha ate sada layi · Main tainu pyar kardi haan" },
  { id: 95, lang: "Gujarati", region: "South Asia", forever: "હંમેશા અને સદા માટે", love: "હું તને પ્રેમ કરું છું", roman: "Hamesha ane sada mate · Hu tane prem karu chu" },
  { id: 96, lang: "Marathi", region: "South Asia", forever: "नेहमी आणि कायमचे", love: "माझं तुझ्यावर प्रेम आहे", roman: "Nehmi ani kayamche · Majha tujhyavar prem ahe" },
  { id: 97, lang: "Tamil", region: "South Asia", forever: "எப்போதும் மற்றும் என்றென்றும்", love: "நான் உன்னை காதலிக்கிறேன்", roman: "Eppodhum matrum endrendrum · Naan unnai kadhalikkiren" },
  { id: 98, lang: "Telugu", region: "South Asia", forever: "ఎల్లప్పుడూ మరియు శాశ్వతంగా", love: "నేను నిన్ను ప్రేమిస్తున్నాను", roman: "Ellappudu mariyu shashvatanga · Nenu ninnu premistunnanu" },
  { id: 99, lang: "Kannada", region: "South Asia", forever: "ಯಾವಾಗಲೂ ಮತ್ತು ಶಾಶ್ವತವಾಗಿ", love: "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ", roman: "Yavagalu mattu shashvatavagi · Naanu ninnannu preetisuttene" },
  { id: 100, lang: "Malayalam", region: "South Asia", forever: "എപ്പോഴും എന്നെന്നേക്കും", love: "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു", roman: "Eppozhum ennennekkum · Njan ninne snehikkunnu" },
  { id: 101, lang: "Sinhala", region: "South Asia", forever: "සැමදා සහ සදාකාලිකව", love: "මම ඔයාට ආදරෙයි", roman: "Samada saha sadakalikawa · Mama oyata adarei" },
  { id: 102, lang: "Nepali", region: "South Asia", forever: "सधैं र सधैंका लागि", love: "म तिमीलाई माया गर्छु", roman: "Sadhain ra sadhainka lagi · Ma timilai maya garchhu" },
  { id: 103, lang: "Thai", region: "Southeast Asia", forever: "ตลอดเวลาและตลอดไป", love: "ฉันรักคุณ", roman: "Talot wela lae talot pai · Chan rak khun" },
  { id: 104, lang: "Vietnamese", region: "Southeast Asia", forever: "Luôn luôn và mãi mãi", love: "Em yêu anh" },
  { id: 105, lang: "Indonesian", region: "Southeast Asia", forever: "Selalu dan selamanya", love: "Aku cinta kamu" },
  { id: 106, lang: "Malay", region: "Southeast Asia", forever: "Sentiasa dan selama-lamanya", love: "Saya cintakan awak" },
  { id: 107, lang: "Filipino (Tagalog)", region: "Southeast Asia", forever: "Palagi at magpakailanman", love: "Mahal kita" },
  { id: 108, lang: "Cebuano", region: "Southeast Asia", forever: "Kanunay ug hangtod sa hangtod", love: "Gihigugma tika" },
  { id: 109, lang: "Javanese", region: "Southeast Asia", forever: "Tansah lan selawase", love: "Aku tresna marang sliramu" },
  { id: 110, lang: "Sundanese", region: "Southeast Asia", forever: "Salawasna jeung salamina", love: "Abdi bogoh ka anjeun" },
  { id: 111, lang: "Khmer", region: "Southeast Asia", forever: "ជានិច្ច និងរហូតតទៅ", love: "ខ្ញុំស្រលាញ់អ្នក", roman: "Cheanich ning rohot tov · Khnhom sralanh anak" },
  { id: 112, lang: "Lao", region: "Southeast Asia", forever: "ສະເໝີ ແລະ ຕະຫຼອດໄປ", love: "ຂ້ອຍຮັກເຈົ້າ", roman: "Samer lae talot pai · Khoy hak chao" },
  { id: 113, lang: "Burmese (Myanmar)", region: "Southeast Asia", forever: "အမြဲတမ်းနှင့် ထာဝရ", love: "ချစ်တယ်", roman: "Amyaetan hnint htawara · Chit tal" },
  { id: 114, lang: "Hawaiian", region: "Pacific", forever: "I nā manawa a pau a mau loa", love: "Aloha wau iā ʻoe" },
  { id: 115, lang: "Maori", region: "Pacific", forever: "I ngā wā katoa āke tonu atu", love: "Aroha ahau ki a koe" },
  { id: 116, lang: "Samoan", region: "Pacific", forever: "E faavavau lava", love: "Ou te alofa ia te oe" },
  { id: 117, lang: "Fijian", region: "Pacific", forever: "Tiko ga ka tawamudu", love: "Au domoni iko" },
  { id: 118, lang: "Tongan", region: "Pacific", forever: "Maʻu pē pea taʻengata", love: "ʻOku ou ʻofa ʻia koe" },
  { id: 119, lang: "Latin", region: "Classical", forever: "Semper et in aeternum", love: "Te amo" },
  { id: 120, lang: "Esperanto", region: "Global", forever: "Ĉiam kaj por ĉiam", love: "Mi amas vin" },
  { id: 121, lang: "Haitian Creole", region: "Caribbean", forever: "Toujou e pou tout tan", love: "Mwen renmen ou" },
  { id: 122, lang: "Jamaican Patois", region: "Caribbean", forever: "All di time an fi eva", love: "Mi luv yuh" },
];

export const STAGE_DEFS = [
  { id: "chassis", label: "chassis", start: 0, end: 3.5 },
  { id: "body", label: "190E", start: 3.5, end: 7.5 },
  { id: "weave", label: "weave", start: 7.5, end: 17.5 },
  { id: "read", label: "read", start: 17.5, end: 29.0 },
  { id: "forever", label: "forever", start: 29.0, end: 35.0 },
] as const;

export type StageId = (typeof STAGE_DEFS)[number]["id"];
