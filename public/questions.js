/* Original bilingual practice content. Concept questions are generated from the vetted fact pairs below.
   Labels describe practice complexity, not an official difficulty classification. */
(function(root){
const pair=s=>{const [en,ta]=s.split('~');return {en,ta:ta||en}};
const topicDefs=[
['polity','Polity & Governance','அரசியல் மற்றும் நிர்வாகம்','all','https://www.indiacode.nic.in/'],
['history','History & Culture','வரலாறு மற்றும் பண்பாடு','all','https://ncert.nic.in/textbook.php'],
['geography','Geography','புவியியல்','all','https://ncert.nic.in/textbook.php'],
['economy','Economy','பொருளாதாரம்','all','https://www.rbi.org.in/'],
['environment','Environment','சுற்றுச்சூழல்','all','https://moef.gov.in/'],
['science','Science & Technology','அறிவியல் மற்றும் தொழில்நுட்பம்','all','https://www.isro.gov.in/'],
['aptitude','Aptitude & Reasoning','திறனறிவு மற்றும் பகுத்தறிவு','all',''],
['tn','Tamil Nadu Studies','தமிழ்நாடு சிறப்புப் பகுதிகள்','tn','https://www.tn.gov.in/'],
['tamil','General Tamil','பொதுத்தமிழ்','tn','https://textbookcorp.in/'],
['english','General English','பொது ஆங்கிலம்','tn',''],
['affairs','Current Affairs','நடப்பு நிகழ்வுகள்','all','https://pib.gov.in/']
];
const TOPICS=topicDefs.map(([id,en,ta,track,source])=>({id,en,ta,track,source}));
const facts={
polity:`Article 14~அரசியலமைப்புச் சட்ட உறுப்பு 14|Equality before law and equal protection of laws~சட்டத்தின் முன் சமத்துவமும் சட்டங்களின் சம பாதுகாப்பும்
Article 19~சட்ட உறுப்பு 19|Specified freedoms of citizens, subject to constitutional restrictions~அரசியலமைப்பின் கட்டுப்பாடுகளுக்கு உட்பட்ட குடிமக்களின் குறிப்பிட்ட சுதந்திரங்கள்
Article 21~சட்ட உறுப்பு 21|Protection of life and personal liberty~உயிர் மற்றும் தனிநபர் சுதந்திரப் பாதுகாப்பு
Article 32~சட்ட உறுப்பு 32|Constitutional remedies for enforcement of Fundamental Rights through the Supreme Court~அடிப்படை உரிமைகளை உச்ச நீதிமன்றம் வழியாக அமல்படுத்தும் அரசியலமைப்புத் தீர்வுகள்
Article 40~சட்ட உறுப்பு 40|Directive Principle concerning organisation of village panchayats~கிராம ஊராட்சிகளை அமைப்பதற்கான வழிகாட்டு நெறிமுறை
Article 51A~சட்ட உறுப்பு 51A|Fundamental Duties of citizens~குடிமக்களின் அடிப்படைக் கடமைகள்
73rd Amendment~73வது அரசியலமைப்புத் திருத்தம்|Constitutional framework for rural panchayats~கிராமப்புற ஊராட்சிகளுக்கான அரசியலமைப்புக் கட்டமைப்பு
74th Amendment~74வது அரசியலமைப்புத் திருத்தம்|Constitutional framework for urban local bodies~நகர்ப்புற உள்ளாட்சி அமைப்புகளுக்கான அரசியலமைப்புக் கட்டமைப்பு
Finance Commission~நிதி ஆணையம்|Recommendations on distribution of tax revenues between Union and States~மத்திய மற்றும் மாநில அரசுகளுக்கு இடையே வரி வருவாயைப் பகிர்வது குறித்த பரிந்துரைகள்
Comptroller and Auditor General~இந்தியத் தலைமைக் கணக்குத் தணிக்கையாளர்|Auditing public accounts of the Union and States~மத்திய மற்றும் மாநில அரசுகளின் பொதுக் கணக்குகளைத் தணிக்கை செய்தல்
Election Commission of India~இந்தியத் தேர்தல் ஆணையம்|Superintendence of elections to Parliament and State legislatures~நாடாளுமன்றம் மற்றும் மாநிலச் சட்டமன்றத் தேர்தல்களைக் கண்காணித்தல்
Union Public Service Commission~மத்திய அரசுப் பணியாளர் தேர்வாணையம்|Conducting examinations for appointments to Union services~மத்திய அரசுப் பணிகளுக்கான தேர்வுகளை நடத்துதல்
Lok Sabha~மக்களவை|House in which a Money Bill must originate~பண மசோதா முதலில் அறிமுகப்படுத்தப்பட வேண்டிய அவை
Judicial review~நீதித்துறை மறுஆய்வு|Judicial examination of whether laws comply with the Constitution~சட்டங்கள் அரசியலமைப்பிற்கு இணங்குகின்றனவா என நீதிமன்றம் ஆய்வு செய்தல்
Collective responsibility~கூட்டுப் பொறுப்பு|Council of Ministers is collectively responsible to the Lok Sabha at Union level~மத்திய அளவில் அமைச்சரவையானது மக்களவைக்குக் கூட்டாகப் பொறுப்பேற்றல்
Directive Principles~அரசின் வழிகாட்டு நெறிமுறைகள்|Principles for governance that are not directly enforceable by courts~நீதிமன்றத்தால் நேரடியாக அமலாக்க முடியாத ஆட்சிக்கான நெறிமுறைகள்
Part III~பகுதி III|Fundamental Rights in the Constitution~அரசியலமைப்பில் அடிப்படை உரிமைகள்
Part IV~பகுதி IV|Directive Principles of State Policy~அரசுக் கொள்கைக்கான வழிகாட்டு நெறிமுறைகள்
Rajya Sabha~மாநிலங்களவை|Council of States, a continuing House not subject to dissolution~கலைக்கப்படாத தொடர்ச்சியான மாநிலங்களின் அவை
Article 368~சட்ட உறுப்பு 368|Procedure for amendment of the Constitution~அரசியலமைப்புத் திருத்தத்திற்கான நடைமுறை`,
history:`Harappa~ஹரப்பா|Major Indus civilisation site in present-day Pakistan~தற்போதைய பாகிஸ்தானில் உள்ள முக்கிய சிந்து சமவெளி நாகரிகத் தளம்
Sarnath~சாரநாத்|Traditionally associated with the Buddha's first sermon~புத்தரின் முதல் போதனையுடன் தொடர்புடைய இடம்
Ashoka's edicts~அசோகரின் கல்வெட்டுகள்|Inscriptions conveying royal messages and Dhamma~அரசுச் செய்திகள் மற்றும் தம்மத்தை வெளிப்படுத்தும் கல்வெட்டுகள்
Arthashastra~அர்த்தசாஸ்திரம்|Classical treatise on statecraft and economic administration~அரசியல் நிர்வாகம் மற்றும் பொருளாதார நிர்வாகம் குறித்த பாரம்பரிய நூல்
Gupta period~குப்தர் காலம்|Era associated with Aryabhata and classical Sanskrit scholarship~ஆரியபட்டர் மற்றும் செம்மொழிச் சமஸ்கிருதப் புலமையுடன் தொடர்புடைய காலம்
Ajanta caves~அஜந்தா குகைகள்|Rock-cut Buddhist monuments renowned for paintings~ஓவியங்களால் புகழ்பெற்ற பௌத்தக் குடைவரைக் குகைகள்
Brihadisvara Temple~பெருவுடையார் கோவில்|Thanjavur monument commissioned by Rajaraja Chola I~முதலாம் ராஜராஜ சோழனால் கட்டப்பட்ட தஞ்சாவூரின் நினைவுச் சின்னம்
Hampi~ஹம்பி|Capital region of the Vijayanagara Empire~விஜயநகரப் பேரரசின் தலைநகரப் பகுதி
Akbar~அக்பர்|Mughal emperor associated with the policy of Sulh-i-Kul~சுல்ஹ்-இ-குல் கொள்கையுடன் தொடர்புடைய முகலாயப் பேரரசர்
Battle of Plassey~பிளாசிப் போர்|1757 event that strengthened East India Company power in Bengal~வங்காளத்தில் கிழக்கிந்திய கம்பெனியின் அதிகாரத்தை வலுப்படுத்திய 1757 நிகழ்வு
Permanent Settlement~நிரந்தர நிலவரி முறை|1793 revenue arrangement linking zamindars to a fixed land revenue assessment~ஜமீன்தார்களுடன் நிலையான நிலவரி மதிப்பீட்டை இணைத்த 1793 வருவாய் ஏற்பாடு
Indian National Congress~இந்திய தேசிய காங்கிரஸ்|National political organisation founded in 1885~1885 இல் தொடங்கப்பட்ட தேசிய அரசியல் அமைப்பு
Swadeshi Movement~சுதேசி இயக்கம்|Boycott and indigenous production campaign associated with the 1905 partition of Bengal~1905 வங்கப் பிரிவினையுடன் தொடர்புடைய புறக்கணிப்பு மற்றும் உள்நாட்டுத் தயாரிப்பு இயக்கம்
Dandi March~தண்டி நடைப்பயணம்|1930 protest challenging the colonial salt monopoly~காலனித்துவ உப்பு ஏகபோகத்தை எதிர்த்த 1930 போராட்டம்
Quit India Movement~வெள்ளையனே வெளியேறு இயக்கம்|Mass movement launched in 1942 for ending British rule~பிரிட்டிஷ் ஆட்சியை முடிவுக்குக் கொண்டுவர 1942 இல் தொடங்கப்பட்ட வெகுமக்கள் இயக்கம்
Constituent Assembly~அரசியலமைப்பு நிர்ணய சபை|Body that adopted the Constitution of India on 26 November 1949~26 நவம்பர் 1949 அன்று இந்திய அரசியலமைப்பை ஏற்றுக்கொண்ட அமைப்பு
Bhakti tradition~பக்தி மரபு|Devotional movement emphasising personal devotion to the divine~இறைவன் மீதான தனிப்பட்ட பக்தியை வலியுறுத்திய இயக்கம்
Sufi tradition~சூஃபி மரபு|Mystical tradition within Islam emphasising spiritual development~ஆன்மீக வளர்ச்சியை வலியுறுத்தும் இஸ்லாமிய மறைஞான மரபு
Champaran Satyagraha~சம்பாரண் சத்தியாகிரகம்|1917 struggle concerning indigo cultivators in Bihar~பீகாரில் நீலச்சாயப் பயிரிடுவோர் தொடர்பான 1917 போராட்டம்
Rani Lakshmibai~ராணி லட்சுமிபாய்|Queen of Jhansi associated with the uprising of 1857~1857 கிளர்ச்சியுடன் தொடர்புடைய ஜான்சியின் ராணி`,
geography:`Orographic rainfall~மலைத் தடை மழை|Rain caused when moist air rises over a mountain barrier~ஈரமான காற்று மலைத் தடையைத் தாண்டி மேலெழுவதால் உருவாகும் மழை
Rain shadow~மழை மறைவுப் பகுதி|Relatively dry region on the leeward side of a mountain~மலையின் காற்று எதிர்ப்புறத்தில் உள்ள ஒப்பீட்டளவில் வறண்ட பகுதி
Alluvial soil~வண்டல் மண்|Soil formed largely from sediments deposited by rivers~ஆறுகள் படிய வைத்த வண்டலால் உருவாகும் மண்
Black soil~கரிசல் மண்|Moisture-retentive soil traditionally suited to cotton cultivation~ஈரத்தைத் தக்கவைக்கும் பருத்திப் பயிரிட ஏற்ற மண்
Laterite soil~சரளை மண்|Soil associated with intense leaching under hot and wet conditions~வெப்பமும் ஈரமும் மிகுந்த நிலையில் தீவிரக் கழுவலால் உருவாகும் மண்
Western Ghats~மேற்குத் தொடர்ச்சி மலைகள்|Mountain chain influencing rainfall along western peninsular India~தீபகற்ப இந்தியாவின் மேற்குப் பகுதி மழையைப் பாதிக்கும் மலைத்தொடர்
Kaveri delta~காவிரி கழிமுகம்|Major irrigated agricultural region in eastern Tamil Nadu~கிழக்கு தமிழ்நாட்டின் முக்கிய பாசன வேளாண் பகுதி
Northeast monsoon~வடகிழக்குப் பருவமழை|Seasonal rainfall system particularly important for Tamil Nadu~தமிழ்நாட்டிற்கு குறிப்பாக முக்கியமான பருவகால மழை அமைப்பு
Plate tectonics~புவித்தட்டு இயக்கவியல்|Explanation of movement and interaction of lithospheric plates~புவியின் பாறைக்கோளத் தட்டுகளின் இயக்கம் மற்றும் தொடர்பை விளக்கும் கோட்பாடு
Earthquake focus~நிலநடுக்கத் தொடக்க மையம்|Point within Earth where an earthquake rupture begins~நிலநடுக்கப் பிளவு பூமிக்குள் தொடங்கும் புள்ளி
Epicentre~நிலநடுக்க மேல்மையம்|Point on Earth's surface directly above an earthquake focus~நிலநடுக்கத் தொடக்க மையத்திற்கு நேராக மேலுள்ள பூமியின் மேற்பரப்புப் புள்ளி
Delta~கழிமுகம்|Depositional landform formed near the mouth of a river~ஆற்றின் முகத்துவாரத்திற்கு அருகே படிவுகளால் உருவாகும் நிலவடிவம்
Estuary~ஆற்றுக் கழிமுக வளைகுடா|Coastal water body where river freshwater mixes with seawater~ஆற்று நன்னீர் கடல் நீருடன் கலக்கும் கடலோர நீர்நிலை
Latitude~அட்சரேகை|Angular distance north or south of the equator~பூமத்திய ரேகையின் வடக்கு அல்லது தெற்கு கோணத் தொலைவு
Longitude~தீர்க்கரேகை|Angular distance east or west of the prime meridian~முதன்மைத் தீர்க்கரேகையின் கிழக்கு அல்லது மேற்குக் கோணத் தொலைவு
Tropic of Cancer~கடக ரேகை|Parallel at approximately 23.5 degrees north~சுமார் 23.5 டிகிரி வடக்கு அட்சரேகை
Coriolis effect~கோரியாலிஸ் விளைவு|Apparent deflection of moving objects due to Earth's rotation~பூமியின் சுழற்சியால் நகரும் பொருட்களின் தோற்றத் திசை மாற்றம்
Continental shelf~கண்டத் திட்டு|Relatively shallow submerged edge of a continent~கண்டத்தின் ஒப்பீட்டளவில் ஆழமற்ற கடலடிப் பகுதி
Watershed~நீர்ப்பிடிப்புப் பகுதி|Land area draining to a common outlet~ஒரே வெளியேற்றப் பகுதிக்கு நீரை வடிக்கும் நிலப்பகுதி
Urbanisation~நகரமயமாதல்|Increase in the proportion of people living in urban areas~நகர்ப்புறங்களில் வாழும் மக்களின் விகிதம் அதிகரித்தல்`,
economy:`Real GDP~உண்மை மொத்த உள்நாட்டு உற்பத்தி|Output measured at constant prices to isolate changes in production~உற்பத்தி மாற்றங்களைத் தனியாக அறிய நிலையான விலையில் அளவிடப்படும் உற்பத்தி
Nominal GDP~பெயரளவு மொத்த உள்நாட்டு உற்பத்தி|Output valued at current market prices~நடப்புச் சந்தை விலையில் மதிப்பிடப்படும் உற்பத்தி
Inflation~பணவீக்கம்|Sustained increase in the general price level~பொதுவான விலை மட்டத்தில் தொடர்ச்சியான உயர்வு
Deflation~பணவாட்டம்|Sustained decrease in the general price level~பொதுவான விலை மட்டத்தில் தொடர்ச்சியான குறைவு
Repo rate~ரெப்போ வட்டி விகிதம்|Policy rate at which the RBI lends short-term funds to banks against eligible collateral~தகுதியான பிணையத்திற்கு எதிராக வங்கிகளுக்கு ரிசர்வ் வங்கி குறுகியகால நிதி வழங்கும் கொள்கை விகிதம்
Fiscal deficit~நிதிப் பற்றாக்குறை|Total expenditure minus total receipts excluding borrowings~கடன்களைத் தவிர்த்த மொத்த வரவுகளுக்கும் மொத்த செலவினத்திற்கும் இடையிலான பற்றாக்குறை
Revenue deficit~வருவாய்ப் பற்றாக்குறை|Revenue expenditure exceeding revenue receipts~வருவாய் வரவுகளைவிட வருவாய் செலவினம் அதிகமாக இருப்பது
Direct tax~நேரடி வரி|Tax levied directly on a person's income or wealth~ஒருவரின் வருமானம் அல்லது செல்வத்தின் மீது நேரடியாக விதிக்கப்படும் வரி
Indirect tax~மறைமுக வரி|Tax on goods or services whose burden can be passed along~பொருட்கள் அல்லது சேவைகளின் மீது விதிக்கப்பட்டு அதன் சுமையை மாற்றக்கூடிய வரி
Progressive taxation~வளர்வீத வரி|Tax system in which the rate generally rises with taxable income~வரிக்கு உட்பட்ட வருமானம் உயரும்போது பொதுவாக வரி விகிதமும் உயரும் முறை
Current account~நடப்புக் கணக்கு|Balance of payments account covering goods, services and income flows~பொருட்கள், சேவைகள் மற்றும் வருமானப் பாய்வுகளை உள்ளடக்கிய செலுத்தல் சமநிலைக் கணக்கு
Exchange rate~செலாவணி விகிதம்|Price of one currency expressed in another currency~ஒரு நாணயத்தின் விலை மற்றொரு நாணயத்தில் வெளிப்படுத்தப்படுவது
Financial inclusion~நிதி உள்ளடக்கம்|Access to useful and affordable financial services~பயனுள்ள மலிவான நிதிச் சேவைகளை அணுகுதல்
Human capital~மனித மூலதனம்|Knowledge, skills and health that support productive capacity~உற்பத்தித் திறனை ஆதரிக்கும் அறிவு, திறன் மற்றும் ஆரோக்கியம்
Public expenditure~பொதுச் செலவினம்|Spending undertaken by government bodies~அரசு அமைப்புகளால் மேற்கொள்ளப்படும் செலவினம்
Opportunity cost~வாய்ப்புச் செலவு|Value of the next-best alternative forgone~கைவிடப்பட்ட அடுத்தச் சிறந்த மாற்று வாய்ப்பின் மதிப்பு
Demand~தேவை|Quantity consumers are willing and able to purchase at a price~ஒரு விலையில் நுகர்வோர் வாங்க விரும்பும் மற்றும் வாங்கக்கூடிய அளவு
Supply~அளிப்பு|Quantity producers are willing and able to sell at a price~ஒரு விலையில் உற்பத்தியாளர்கள் விற்க விரும்பும் மற்றும் விற்கக்கூடிய அளவு
Disguised unemployment~மறைமுக வேலையின்மை|Situation where some workers add little or no additional output~சில தொழிலாளர்கள் கூடுதல் உற்பத்தியை மிகக் குறைவாகவோ இல்லாமலோ உருவாக்கும் நிலை
Capital formation~மூலதன உருவாக்கம்|Addition to the stock of productive assets~உற்பத்திச் சொத்துகளின் இருப்பில் கூடுதல் சேர்க்கை`,
environment:`Primary producer~முதல்நிலை உற்பத்தியாளர்|Organism that produces organic matter from inorganic sources, typically through photosynthesis~பொதுவாக ஒளிச்சேர்க்கை மூலம் கனிம மூலங்களிலிருந்து கரிமப் பொருள் உருவாக்கும் உயிரினம்
Decomposer~சிதைப்பான்|Organism that breaks down dead organic matter and recycles nutrients~இறந்த கரிமப் பொருட்களைச் சிதைத்து ஊட்டச்சத்துகளை மறுசுழற்சி செய்யும் உயிரினம்
Biodiversity~உயிரியல் பல்வகைமை|Variety of life at genetic, species and ecosystem levels~மரபணு, இனம் மற்றும் சூழலமைப்பு நிலைகளில் உயிரினங்களின் பல்வகைமை
Endemic species~ஓரிடவாழ் இனம்|Species naturally restricted to a particular geographic area~இயற்கையாகக் குறிப்பிட்ட புவிப் பகுதிக்குள் மட்டுமே காணப்படும் இனம்
Invasive alien species~ஊடுருவும் அயல் இனம்|Non-native species that spreads and causes ecological harm~பரவலடைந்து சூழலியலுக்குத் தீங்கு விளைவிக்கும் அயல் இனம்
Food web~உணவு வலை|Network of interconnected feeding relationships~ஒன்றோடொன்று இணைந்த உணவுத் தொடர்புகளின் வலையமைப்பு
Biomagnification~உயிரியல் பெருக்கம்|Increase in concentration of certain pollutants at higher trophic levels~உயர்ந்த உணவூட்ட நிலைகளில் சில மாசுகளின் செறிவு அதிகரித்தல்
Eutrophication~ஊட்டச்சத்து மிகை|Excess nutrients causing algal growth and potential oxygen depletion in water~அதிக ஊட்டச்சத்துகள் பாசி வளர்ச்சியையும் நீரில் ஆக்சிஜன் குறைவையும் ஏற்படுத்துதல்
Mangroves~அலையாத்திக் காடுகள்|Salt-tolerant coastal vegetation that can reduce erosion and provide habitat~அரிப்பைக் குறைத்து வாழிடத்தை வழங்கும் உப்புத் தாங்கும் கடலோரத் தாவரங்கள்
Wetland~ஈரநிலம்|Ecosystem where water saturation shapes characteristic soils and organisms~நீர்ச் செறிவு தனித்த மண் மற்றும் உயிரினங்களை உருவாக்கும் சூழலமைப்பு
Carbon sequestration~கார்பன் சேமிப்பு|Capture and long-term storage of carbon~கார்பனைப் பிடித்து நீண்டகாலம் சேமித்தல்
Climate mitigation~காலநிலைத் தணிப்பு|Actions that reduce greenhouse gas emissions or enhance sinks~பசுமைக்குடில் வாயு உமிழ்வைக் குறைக்கும் அல்லது உறிஞ்சுதலை அதிகரிக்கும் நடவடிக்கைகள்
Climate adaptation~காலநிலைத் தழுவல்|Adjustments that reduce vulnerability to climate impacts~காலநிலை தாக்கங்களுக்கு உள்ளாகும் பாதிப்பைக் குறைக்கும் மாற்றங்கள்
Ozone layer~ஓசோன் படலம்|Stratospheric layer that absorbs much harmful ultraviolet radiation~தீங்கு விளைவிக்கும் புற ஊதாக் கதிர்களின் பெரும்பகுதியை உறிஞ்சும் அடுக்கு மண்டலப் படலம்
Renewable energy~புதுப்பிக்கத்தக்க ஆற்றல்|Energy from sources naturally replenished on human timescales~மனித கால அளவில் இயற்கையாக மீண்டும் கிடைக்கும் மூலங்களிலிருந்து பெறும் ஆற்றல்
Circular economy~சுழற்சிப் பொருளாதாரம்|System that keeps materials in use through reuse, repair and recycling~மறுபயன்பாடு, பழுதுபார்ப்பு, மறுசுழற்சி மூலம் பொருட்களைத் தொடர்ந்து பயன்பாட்டில் வைக்கும் முறை
In-situ conservation~இயற்கை வாழிடப் பாதுகாப்பு|Protection of species within their natural habitats~உயிரினங்களை அவற்றின் இயற்கை வாழிடங்களிலேயே பாதுகாத்தல்
Ex-situ conservation~வாழிடத்திற்கு வெளியே பாதுகாப்பு|Protection of species outside natural habitats, such as seed banks~விதை வங்கிகள் போன்ற இயற்கை வாழிடத்திற்கு வெளியே உயிரினங்களைப் பாதுகாத்தல்
Ecological succession~சூழலியல் தொடர்ச்சி|Gradual change in community composition over time~காலப்போக்கில் உயிரினச் சமூக அமைப்பில் ஏற்படும் படிப்படியான மாற்றம்
Carrying capacity~தாங்கும் திறன்|Population size an environment can support sustainably~ஒரு சூழல் நிலையாகத் தாங்கக்கூடிய உயிரின எண்ணிக்கை`,
science:`Photosynthesis~ஒளிச்சேர்க்கை|Conversion of light energy into chemical energy by photosynthetic organisms~ஒளிச்சேர்க்கை உயிரினங்கள் ஒளி ஆற்றலை வேதி ஆற்றலாக மாற்றுதல்
Haemoglobin~ஹீமோகுளோபின்|Oxygen-binding protein in red blood cells~சிவப்பு இரத்த அணுக்களில் ஆக்சிஜனைப் பிணைக்கும் புரதம்
Platelets~இரத்தத் தட்டுகள்|Cell fragments involved in blood clotting~இரத்தம் உறைதலில் பங்குபெறும் செல் துண்டுகள்
Vaccination~தடுப்பூசி|Training the immune system to recognise a pathogen or its components~நோய்க்கிருமி அல்லது அதன் கூறுகளை அடையாளம் காண நோய் எதிர்ப்பு அமைப்பைப் பயிற்றுவித்தல்
Antibiotic~நுண்ணுயிர் எதிர்ப்பு மருந்து|Medicine used against susceptible bacterial infections~எளிதில் பாதிக்கப்படும் பாக்டீரியத் தொற்றுகளுக்கு எதிரான மருந்து
Mitochondrion~மைட்டோகாண்ட்ரியன்|Cell organelle central to aerobic ATP production~ஆக்சிஜன் சார்ந்த ATP உற்பத்திக்கு முக்கியமான செல் உறுப்பு
DNA~டி.என்.ஏ.|Molecule that stores hereditary information in most living organisms~பெரும்பாலான உயிரினங்களில் மரபுத் தகவலைச் சேமிக்கும் மூலக்கூறு
Osmosis~சவ்வூடுபரவல்|Movement of solvent through a semipermeable membrane along a water-potential gradient~அரை ஊடுருவக்கூடிய சவ்வு வழியாக நீர்த் திறன் சரிவின் படி கரைப்பான் நகர்வு
Ohm~ஓம்|SI unit of electrical resistance~மின்தடையின் SI அலகு
Watt~வாட்|SI unit of power~திறனின் SI அலகு
Pascal~பாஸ்கல்|SI unit of pressure~அழுத்தத்தின் SI அலகு
Newton~நியூட்டன்|SI unit of force~விசையின் SI அலகு
Refraction~ஒளிவிலகல்|Change in direction of light when it passes between media~வெவ்வேறு ஊடகங்களுக்கு இடையில் ஒளி செல்லும்போது திசை மாறுதல்
Convex lens~குவி ஆடி|Lens that converges parallel rays of light in air~காற்றில் இணையான ஒளிக்கதிர்களைக் குவிக்கும் லென்ஸ்
pH scale~pH அளவுகோல்|Logarithmic measure related to hydrogen ion activity~ஹைட்ரஜன் அயனிச் செயல்பாட்டுடன் தொடர்புடைய மடக்கை அளவீடு
Catalyst~வினையூக்கி|Substance that changes reaction rate without being consumed overall~மொத்தத்தில் நுகரப்படாமல் வேதிவினை வேகத்தை மாற்றும் பொருள்
Geostationary satellite~புவிநிலைச் செயற்கைக்கோள்|Satellite appearing fixed above the equator with Earth's rotation period~பூமியின் சுழற்சிக் காலத்துடன் பூமத்திய ரேகைக்கு மேலே நிலையாகத் தோன்றும் செயற்கைக்கோள்
Remote sensing~தொலையுணர்வு|Gathering information about objects or areas without direct contact~நேரடித் தொடர்பின்றி பொருட்கள் அல்லது பகுதிகளைப் பற்றித் தகவல் சேகரித்தல்
Semiconductor~குறைக்கடத்தி|Material with electrical conductivity between conductors and insulators~கடத்திகளுக்கும் மின்காப்பான்களுக்கும் இடையிலான மின்கடத்துத் திறனுள்ள பொருள்
Greenhouse effect~பசுமைக்குடில் விளைவு|Warming associated with atmospheric absorption and re-emission of infrared radiation~வளிமண்டலம் அகச்சிவப்புக் கதிர்களை உறிஞ்சி மீண்டும் வெளியிடுவதுடன் தொடர்புடைய வெப்பமாதல்`,
tn:`Sangam literature~சங்க இலக்கியம்|Early classical Tamil poems providing insights into society, landscapes and trade~சமூகம், நிலப்பரப்பு மற்றும் வணிகத்தைப் பற்றிய செய்திகளை வழங்கும் பழந்தமிழ்ச் செவ்வியல் பாடல்கள்
Ettuthokai~எட்டுத்தொகை|Collection of eight anthologies in Sangam literature~சங்க இலக்கியத்தில் எட்டு தொகை நூல்களின் தொகுப்பு
Pattuppattu~பத்துப்பாட்டு|Collection of ten long poems in Sangam literature~சங்க இலக்கியத்தில் பத்து நீண்ட பாடல்களின் தொகுப்பு
Thirukkural~திருக்குறள்|Ethical work of 1,330 couplets traditionally attributed to Thiruvalluvar~திருவள்ளுவர் இயற்றிய 1330 குறட்பாக்களைக் கொண்ட அறநூல்
Silappatikaram~சிலப்பதிகாரம்|Tamil epic traditionally attributed to Ilango Adigal~இளங்கோ அடிகளால் இயற்றப்பட்ட தமிழ் காப்பியம்
Manimekalai~மணிமேகலை|Tamil Buddhist epic attributed to Seethalai Sathanar~சீத்தலைச் சாத்தனார் இயற்றிய பௌத்தத் தமிழ்க் காப்பியம்
Korkai~கொற்கை|Ancient Pandya port associated with pearl fisheries~முத்துக்குளிப்புடன் தொடர்புடைய பழமையான பாண்டியத் துறைமுகம்
Poompuhar~பூம்புகார்|Ancient Chola port near the mouth of the Kaveri~காவிரி ஆற்றின் முகத்துவாரத்திற்கு அருகிலுள்ள பழமையான சோழத் துறைமுகம்
Mamallapuram~மாமல்லபுரம்|Pallava monument complex known for rock-cut architecture~குடைவரைக் கட்டிடக்கலைக்குப் புகழ்பெற்ற பல்லவர் நினைவுச் சின்னத் தொகுதி
Gangaikonda Cholapuram~கங்கைகொண்ட சோழபுரம்|Capital established by Rajendra Chola I~முதலாம் ராஜேந்திர சோழனால் நிறுவப்பட்ட தலைநகரம்
Justice Party~நீதிக்கட்சி|Political movement formed in 1916 associated with non-Brahmin representation~பிராமணரல்லாதோர் பிரதிநிதித்துவத்துடன் தொடர்புடைய 1916 அரசியல் இயக்கம்
Self-Respect Movement~சுயமரியாதை இயக்கம்|Social reform movement closely associated with Periyar~பெரியாருடன் நெருங்கிய தொடர்புடைய சமூகச் சீர்திருத்த இயக்கம்
V. O. Chidambaram Pillai~வ.உ. சிதம்பரனார்|Freedom fighter associated with the Swadeshi Steam Navigation Company~சுதேசி நீராவிக் கப்பல் நிறுவனத்துடன் தொடர்புடைய விடுதலைப் போராட்ட வீரர்
Subramania Bharati~சுப்பிரமணிய பாரதியார்|Tamil poet associated with nationalism and social reform~தேசிய உணர்வு மற்றும் சமூகச் சீர்திருத்தத்துடன் தொடர்புடைய தமிழ்க் கவிஞர்
Kallanai~கல்லணை|Ancient dam traditionally attributed to Karikala Chola on the Kaveri~காவிரியில் கரிகால சோழனால் கட்டப்பட்டதாகக் கருதப்படும் பழமையான அணை
Mettur Dam~மேட்டூர் அணை|Major dam across the Kaveri forming Stanley Reservoir~ஸ்டான்லி நீர்த்தேக்கத்தை உருவாக்கும் காவிரியின் முக்கிய அணை
Nilgiris~நீலகிரி|Mountain region at the meeting area of the Western and Eastern Ghats~மேற்கு மற்றும் கிழக்குத் தொடர்ச்சி மலைகள் சந்திக்கும் மலைப் பகுதி
Gulf of Mannar~மன்னார் வளைகுடா|Marine region between southeastern India and Sri Lanka known for coral ecosystems~பவளச் சூழலமைப்புகளுக்குப் புகழ்பெற்ற தென்கிழக்கு இந்தியா இலங்கை இடையிலான கடற்பகுதி
Keeladi~கீழடி|Archaeological site in the Vaigai valley~வைகை ஆற்றுப் பள்ளத்தாக்கில் உள்ள தொல்லியல் தளம்
District Collector~மாவட்ட ஆட்சியர்|District-level official associated with revenue administration and coordination~வருவாய் நிர்வாகம் மற்றும் ஒருங்கிணைப்புடன் தொடர்புடைய மாவட்ட அதிகாரி`,
tamil:`உயிரெழுத்துகள் (vowels)~உயிரெழுத்துகள்|Twelve independent vowel letters, from அ to ஔ~அ முதல் ஔ வரை உள்ள பன்னிரண்டு உயிரெழுத்துகள்
மெய்யெழுத்துகள் (consonants)~மெய்யெழுத்துகள்|Eighteen consonant letters marked with a pulli~புள்ளியுடன் கூடிய பதினெட்டு மெய்யெழுத்துகள்
உயிர்மெய்யெழுத்துகள்~உயிர்மெய்யெழுத்துகள்|216 combinations of vowels and consonants~உயிரும் மெய்யும் இணைந்து உருவாகும் 216 எழுத்துகள்
ஆய்த எழுத்து~ஆய்த எழுத்து|The special Tamil character ஃ~தமிழின் சிறப்பு எழுத்தான ஃ
பெயர்ச்சொல்~பெயர்ச்சொல்|Word naming a person, place, object or concept~மனிதர், இடம், பொருள் அல்லது கருத்தைக் குறிக்கும் சொல்
வினைச்சொல்~வினைச்சொல்|Word indicating an action or state~செயல் அல்லது நிலையைக் குறிக்கும் சொல்
குறில்~குறில்|Short vowel sound such as அ, இ, உ, எ, ஒ~அ, இ, உ, எ, ஒ போன்ற குறுகிய ஓசை கொண்ட உயிர்
நெடில்~நெடில்|Long vowel sound such as ஆ, ஈ, ஊ, ஏ, ஐ, ஓ, ஔ~ஆ, ஈ, ஊ, ஏ, ஐ, ஓ, ஔ போன்ற நீண்ட ஓசை கொண்ட உயிர்
வல்லினம்~வல்லினம்|Hard consonants: க், ச், ட், த், ப், ற்~க், ச், ட், த், ப், ற் ஆகிய வல்லின எழுத்துகள்
மெல்லினம்~மெல்லினம்|Soft consonants: ங், ஞ், ண், ந், ம், ன்~ங், ஞ், ண், ந், ம், ன் ஆகிய மெல்லின எழுத்துகள்
இடையினம்~இடையினம்|Intermediate consonants: ய், ர், ல், வ், ழ், ள்~ய், ர், ல், வ், ழ், ள் ஆகிய இடையின எழுத்துகள்
உவமை~உவமை|Comparison using words such as போல (like/as)~போல போன்ற சொற்களால் ஒப்பிட்டுக் கூறுதல்
எதிர்ச்சொல்~எதிர்ச்சொல்|Word with opposite meaning~எதிரான பொருள் கொண்ட சொல்
இணைப்புச்சொல்~இணைப்புச்சொல்|Word that joins words or clauses~சொற்கள் அல்லது தொடர்களை இணைக்கும் சொல்
திருவள்ளுவர்~திருவள்ளுவர்|Author traditionally credited with the Thirukkural~திருக்குறளை இயற்றியவர்
கம்பர்~கம்பர்|Poet traditionally credited with Kamba Ramayanam~கம்பராமாயணத்தை இயற்றியவர்
இளங்கோ அடிகள்~இளங்கோ அடிகள்|Author traditionally credited with Silappatikaram~சிலப்பதிகாரத்தை இயற்றியவர்
சீத்தலைச் சாத்தனார்~சீத்தலைச் சாத்தனார்|Author traditionally credited with Manimekalai~மணிமேகலையை இயற்றியவர்
தொல்காப்பியர்~தொல்காப்பியர்|Scholar traditionally associated with the Tamil grammar Tolkappiyam~தொல்காப்பியம் என்னும் தமிழ் இலக்கண நூலுடன் தொடர்புடைய அறிஞர்
அவ்வையார்~அவ்வையார்|Name associated with the moral teaching text Aathichoodi~ஆத்திசூடி என்னும் நீதிநூலுடன் தொடர்புடைய பெயர்`,
english:`Noun~பெயர்ச்சொல்|A word naming a person, place, thing or idea~மனிதர், இடம், பொருள் அல்லது கருத்தைக் குறிக்கும் சொல்
Pronoun~பிரதிப்பெயர்|A word used in place of a noun~பெயர்ச்சொல்லுக்குப் பதிலாகப் பயன்படுத்தப்படும் சொல்
Verb~வினைச்சொல்|A word expressing an action or state~செயல் அல்லது நிலையைக் குறிக்கும் சொல்
Adjective~பெயரடை|A word modifying a noun or pronoun~பெயர்ச்சொல் அல்லது பிரதிப்பெயரை விவரிக்கும் சொல்
Adverb~வினையடை|A word that can modify a verb, adjective or another adverb~வினைச்சொல், பெயரடை அல்லது மற்றொரு வினையடையை விவரிக்கும் சொல்
Preposition~முன்னிடைச்சொல்|A word expressing a relation such as place or time~இடம் அல்லது காலம் போன்ற தொடர்பைக் காட்டும் சொல்
Conjunction~இணைப்புச்சொல்|A word joining words, phrases or clauses~சொற்கள், சொற்றொடர்கள் அல்லது வாக்கியப் பகுதிகளை இணைக்கும் சொல்
Interjection~உணர்ச்சிச்சொல்|A word or phrase expressing sudden emotion~திடீர் உணர்ச்சியை வெளிப்படுத்தும் சொல் அல்லது சொற்றொடர்
Synonym~ஒத்தபொருட்சொல்|Word having a similar meaning to another word~மற்றொரு சொல்லுடன் ஒத்த பொருள் கொண்ட சொல்
Antonym~எதிர்ச்சொல்|Word having the opposite meaning to another word~மற்றொரு சொல்லுக்கு எதிர்ப்பொருள் கொண்ட சொல்
Homophone~ஒலியொத்த சொல்|Word having the same sound as another but a different meaning~மற்றொரு சொல்லைப் போல ஒலித்து வேறுபட்ட பொருள் கொண்ட சொல்
Simile~உவமை|A comparison typically using like or as~like அல்லது as பயன்படுத்தும் ஒப்பீடு
Metaphor~உருவகம்|A figurative comparison identifying one thing as another~ஒரு பொருளை மற்றொன்றாகக் கூறும் உருவக ஒப்பீடு
Personification~உயிரூட்டல்|Giving human qualities to nonhuman things~மனிதரல்லாதவற்றுக்கு மனிதப் பண்புகளை வழங்குதல்
Present perfect~நிகழ்கால நிறைவு|Verb form using has or have plus past participle~has அல்லது have உடன் இறந்தகால வினையெச்சத்தைப் பயன்படுத்தும் வடிவம்
Past perfect~இறந்தகால நிறைவு|Verb form using had plus past participle~had உடன் இறந்தகால வினையெச்சத்தைப் பயன்படுத்தும் வடிவம்
Passive voice~செயப்பாட்டு வினை|Construction where the subject receives the action~எழுவாய் செயலைப் பெறும் வாக்கிய அமைப்பு
Active voice~செய்வினை|Construction where the subject performs the action~எழுவாய் செயலைச் செய்யும் வாக்கிய அமைப்பு
Plural~பன்மை|Grammatical number referring to more than one~ஒன்றுக்கு மேற்பட்டவற்றைக் குறிக்கும் இலக்கண எண்
Comparative degree~ஒப்பீட்டு நிலை|Adjective or adverb form comparing two things~இரண்டு பொருள்களை ஒப்பிடும் பெயரடை அல்லது வினையடை வடிவம்`
};
const q=(id,topic,difficulty,question,options,answer,explanation,source='',base=id,date='')=>({id,topic,difficulty,question:pair(question),options:options.map(pair),answer,explanation:pair(explanation),source,base,date});
const bank=[];
for(const [topic,raw] of Object.entries(facts)){
 const terms=raw.trim().split('\n').map(line=>{const [term,meaning]=line.split('|');return {term,meaning,termPair:pair(term),meaningPair:pair(meaning)}});
 for(let i=0;i<terms.length;i++){
  const a=terms[i], n=terms.length, others=[terms[(i+1)%n],terms[(i+5)%n],terms[(i+9)%n]], t=a.termPair,m=a.meaningPair, id=topic+'-'+(i+1), src=TOPICS.find(x=>x.id===topic).source;
  bank.push(q(id+'-e',topic,'Easy','Which is the correct description of '+t.en+'?~'+t.ta+' என்பதன் சரியான விளக்கம் எது?',[a,...others].map(x=>x.meaning),0,m.en+'.~'+m.ta+'.',src,id));
  bank.push(q(id+'-h',topic,'Hard','Identify the concept: '+m.en+'.~கருத்தை அடையாளம் காணவும்: '+m.ta+'.',[a,...others].map(x=>x.term),0,t.en+' — '+m.en+'.~'+t.ta+' — '+m.ta+'.',src,id));
  const mixed=[a,...others];
  const match=(x,y)=>x.termPair.en+' — '+y.meaningPair.en+'~'+x.termPair.ta+' — '+y.meaningPair.ta;
  bank.push(q(id+'-a',topic,'Advanced','Which of the following pairs is correctly matched?~பின்வரும் இணைகளில் சரியாகப் பொருந்துவது எது?',[match(a,a),match(others[0],others[1]),match(others[1],others[2]),match(others[2],others[0])],0,t.en+' is correctly related to '+m.en+'.~'+t.ta+' என்பது '+m.ta+' உடன் சரியாகப் பொருந்துகிறது.',src,id));
 }
}
// Quantitative exercises with exact answers and independently varied parameters.
const num=(v)=>String(v)+'~'+String(v);
function aq(id,d,question,correct,wrong,explain){bank.push(q('apt-'+id,'aptitude',d,question,[num(correct),...wrong.map(num)],0,explain,'','apt-'+id))}
for(let i=1;i<=25;i++){
 const x=40+20*i,p=[10,15,20,25,30][i%5],v=x*p/100;
 aq('pct-'+i,'Easy','What is '+p+'% of '+x+'?~'+x+' இன் '+p+'% என்ன?',v,[v+5,v+10,v+15],x+' × '+p+'/100 = '+v+'.~'+x+' × '+p+'/100 = '+v+'.');
 const cost=100+20*i, profit=[10,20,25,30,40][i%5], sell=Math.round(cost*(100+profit)/100);
 aq('profit-'+i,'Hard','An item costs ₹'+cost+' and is sold at '+profit+'% profit. Find the selling price in rupees.~ஒரு பொருளின் அடக்க விலை ₹'+cost+'. '+profit+'% இலாபத்தில் விற்றால் விற்பனை விலை என்ன?',sell,[sell+10,sell-10,sell+20],'Selling price = '+cost+' × '+(100+profit)+'/100 = ₹'+sell+'.~விற்பனை விலை = '+cost+' × '+(100+profit)+'/100 = ₹'+sell+'.');
 const principal=1000+500*i,rate=[4,6,8,10,12][i%5],years=2+(i%3),interest=principal*rate*years/100;
 aq('interest-'+i,'Advanced','Find the simple interest (₹) on ₹'+principal+' at '+rate+'% annually for '+years+' years.~₹'+principal+' க்கு ஆண்டுக்கு '+rate+'% வீதம் '+years+' ஆண்டுகளுக்கான தனிவட்டி (₹) என்ன?',interest,[interest+principal*.1,interest+50,interest-50],'Simple interest = P × R × T / 100 = '+interest+'.~தனிவட்டி = அசல் × வட்டி வீதம் × காலம் / 100 = '+interest+'.');
}
const recent=[
['g1','Easy','According to ISRO’s 28 December 2026 update, which mission had an orbital module complete environmental tests?~28 டிசம்பர் 2026 இஸ்ரோ தகவலின்படி எந்தத் திட்டத்தின் ஆர்பிட்டல் மாட்யூல் சுற்றுச்சூழல் சோதனைகளை நிறைவு செய்தது?',['Gaganyaan G1~ககன்யான் G1','Chandrayaan-2~சந்திரயான்-2','Aditya-L1~ஆதித்யா-L1','Mars Orbiter Mission~மங்கள்யான்'],0,'ISRO reported successful testing of the Gaganyaan G1 orbital module on 27 December 2026.~27 டிசம்பர் 2026 அன்று ககன்யான் G1 ஆர்பிட்டல் மாட்யூல் சோதனை வெற்றி பெற்றதாக இஸ்ரோ தெரிவித்தது.','https://www.isro.gov.in/OrbitalModuleforG1.html','2026-12-28'],
['g1b','Hard','What was the purpose of environmental testing of the Gaganyaan G1 orbital module reported on 28 December 2026?~28 டிசம்பர் 2026 அன்று அறிவிக்கப்பட்ட ககன்யான் G1 ஆர்பிட்டல் மாட்யூல் சுற்றுச்சூழல் சோதனையின் நோக்கம் என்ன?',['Verify integrated systems under launch and orbital conditions~ஏவுதல் மற்றும் சுற்றுப்பாதை நிலைகளில் ஒருங்கிணைந்த அமைப்புகளைச் சரிபார்த்தல்','Measure Earth’s ocean salinity~பூமியின் கடல் உப்புத்தன்மையை அளவிடுதல்','Map lunar minerals~நிலவின் கனிமங்களை வரைபடமாக்குதல்','Measure crop yields~பயிர் விளைச்சலை அளவிடுதல்'],0,'The tests assess whether systems work together under conditions expected during launch and orbital operation.~ஏவுதல் மற்றும் சுற்றுப்பாதை இயக்கத்தின் எதிர்பார்க்கப்படும் நிலைகளில் அமைப்புகள் இணைந்து செயல்படுகின்றனவா என்பதைச் சோதனைகள் மதிப்பிடுகின்றன.','https://www.isro.gov.in/OrbitalModuleforG1.html','2026-12-28'],
['gharial','Easy','The National Action Plan 2026–2036 released on 22 December 2026 focuses on which species?~22 டிசம்பர் 2026 அன்று வெளியிடப்பட்ட 2026–2036 தேசியச் செயல்திட்டம் எந்த இனத்தின் மீது கவனம் செலுத்துகிறது?',['Gharial~கரியல் முதலை','Asiatic lion~ஆசிய சிங்கம்','Snow leopard~பனிச்சிறுத்தை','Great Indian bustard~கானமயில்'],0,'PIB reported the release of the National Action Plan for Gharial (2026–2036).~கரியல் முதலைக்கான 2026–2036 தேசியச் செயல்திட்டம் வெளியிடப்பட்டதாக PIB தெரிவித்தது.','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2352999&lang=1&reg=48','2026-12-22'],
['gharial2','Advanced','Which approach would most directly complement the Gharial action plan announced in December 2026?~டிசம்பர் 2026 இல் அறிவிக்கப்பட்ட கரியல் முதலை செயல் திட்டத்தை எந்த அணுகுமுறை நேரடியாக ஆதரிக்கும்?',['Protect suitable river habitats and monitor populations~பொருத்தமான ஆற்று வாழிடங்களைப் பாதுகாத்து உயிரின எண்ணிக்கையைக் கண்காணித்தல்','Replace river vegetation with concrete throughout~ஆற்றுத் தாவரங்களை முழுவதும் கான்கிரீட்டால் மாற்றுதல்','Increase pollution discharge into breeding rivers~இனப்பெருக்க ஆறுகளில் மாசு வெளியேற்றத்தை அதிகரித்தல்','Ignore river connectivity~ஆற்று இணைப்பைப் புறக்கணித்தல்'],0,'Species conservation involves protecting habitat and tracking population recovery; the announcement concerns Gharial conservation.~இனப் பாதுகாப்பில் வாழிடப் பாதுகாப்பும் எண்ணிக்கை மீட்சியைக் கண்காணித்தலும் அடங்கும்; அறிவிப்பு கரியல் முதலைப் பாதுகாப்பைப் பற்றியது.','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2352999&lang=1&reg=48','2026-12-22'],
['nvs','Easy','ISRO announced operationalisation of NVS-03 in December 2026. What type of service is involved?~டிசம்பர் 2026 இல் NVS-03 செயல்பாட்டை இஸ்ரோ அறிவித்தது. எந்த வகைச் சேவை தொடர்புடையது?',['Positioning, navigation and timing~நிலையறிதல், வழிசெலுத்தல் மற்றும் நேரம்','Weather forecast only~வானிலை முன்னறிவிப்பு மட்டும்','Television broadcasting only~தொலைக்காட்சி ஒளிபரப்பு மட்டும்','Deep ocean mining~ஆழ்கடல் சுரங்கம்'],0,'ISRO states that NVS-03 became operational on 3 December and restored PNT service.~NVS-03 டிசம்பர் 3 அன்று செயல்பட்டு PNT சேவையை மீட்டதாக இஸ்ரோ தெரிவித்தது.','https://www.isro.gov.in/Update_on_GSLV_F18_NVS_03.html','2026-12-04'],
['parachute','Hard','What is the principal purpose of parachutes in Gaganyaan’s crew-module descent?~ககன்யான் குழு மாட்யூல் இறங்கும் நேரத்தில் பாராசூட்டுகளின் முக்கிய நோக்கம் என்ன?',['Reduce touchdown velocity~தரையிறங்கும் வேகத்தைக் குறைத்தல்','Generate orbital thrust~சுற்றுப்பாதை உந்துதலை உருவாக்குதல்','Track lunar seismic waves~நிலவின் அதிர்வு அலைகளைக் கண்காணித்தல்','Generate electricity in orbit~சுற்றுப்பாதையில் மின்சாரம் தயாரித்தல்'],0,'ISRO’s December 2026 design test concerns parachute deceleration during the terminal descent.~இஸ்ரோவின் டிசம்பர் 2026 வடிவமைப்புச் சோதனை இறுதி இறக்கத்தில் பாராசூட் வேகக் குறைப்பைப் பற்றியது.','https://www.isro.gov.in/new_design_Parachute_for_Gaganyaan_Mission.html','2026-12-15'],
['ai','Hard','Which city hosted the India AI Impact Summit 2026 according to the PIB December review?~PIB டிசம்பர் ஆய்வின்படி இந்தியா AI தாக்க உச்சிமாநாடு 2026 எந்த நகரத்தில் நடைபெற்றது?',['New Delhi~புதுதில்லி','Chennai~சென்னை','Kolkata~கொல்கத்தா','Hyderabad~ஹைதராபாத்'],0,'PIB’s 22 December 2026 review identifies New Delhi as the host city.~22 டிசம்பர் 2026 PIB ஆய்வு புதுதில்லியை மாநாடு நடைபெற்ற நகரமாகக் குறிப்பிடுகிறது.','https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2353332&lang=1&reg=3','2026-12-22']
];
recent.push(
 ['heritage','Easy','Which national policy was approved by the Cabinet on 9 December 2026 to improve visitor facilities at centrally protected monuments?~மத்திய பாதுகாப்பிலுள்ள நினைவுச் சின்னங்களின் பார்வையாளர் வசதிகளை மேம்படுத்த 9 டிசம்பர் 2026 அன்று அமைச்சரவை எந்தக் கொள்கைக்கு ஒப்புதல் அளித்தது?',['Heritage Public-Private Partnerships~பாரம்பரியப் பொது-தனியார் கூட்டாண்மை','National Water Policy~தேசிய நீர்க் கொள்கை','National Forest Policy~தேசிய வனக் கொள்கை','National Education Policy~தேசிய கல்விக் கொள்கை'],0,'PIB reported the approval of the Heritage PPP policy on 9 December 2026.~9 டிசம்பர் 2026 அன்று பாரம்பரியப் பொது-தனியார் கூட்டாண்மைக் கொள்கைக்கு ஒப்புதல் அளிக்கப்பட்டதாக PIB தெரிவித்தது.','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2347694&lang=1&reg=3','2026-12-09'],
 ['heritage2','Advanced','Under the Heritage PPP policy approved in December 2026, which function remains with the government?~டிசம்பர் 2026 பாரம்பரிய PPP கொள்கையின்படி எந்தப் பொறுப்பு அரசிடமே தொடர்கிறது?',['Conservation and regulatory functions~பாதுகாப்பு மற்றும் ஒழுங்குமுறைப் பணிகள்','All tourism-related retail sales~அனைத்து சுற்றுலா சில்லறை விற்பனைகளும்','Exclusive private regulation~தனியார் நிறுவனங்களின் பிரத்தியேக ஒழுங்குமுறை','Complete transfer of protected sites to private ownership~பாதுகாக்கப்பட்ட தளங்களை முழுமையாகத் தனியார் உடைமையாக்குதல்'],0,'The policy invites private participation in visitor facilities while conservation and regulatory functions remain governmental.~பார்வையாளர் வசதிகளில் தனியார் பங்களிப்பைக் கொள்கை ஊக்குவிக்கிறது; பாதுகாப்பு மற்றும் ஒழுங்குமுறைப் பணிகள் அரசிடமே நீடிக்கும்.','https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/dec/doc_10714_20261209_19164101.pdf','2026-12-09'],
 ['repo','Hard','What policy repo rate did the RBI MPC announce after its meeting on 2–4 December 2026?~2–4 டிசம்பர் 2026 கூட்டத்திற்குப் பிறகு ரிசர்வ் வங்கி பணவியல் கொள்கைக் குழு அறிவித்த ரெப்போ விகிதம் என்ன?',['6.00%~6.00%','5.00%~5.00%','7.50%~7.50%','8.00%~8.00%'],0,'The RBI decision was to raise the policy repo rate by 50 basis points to 6.00%.~ரிசர்வ் வங்கியின் முடிவு ரெப்போ விகிதத்தை 50 அடிப்படைப் புள்ளிகள் உயர்த்தி 6.00% ஆக்குவதாகும்.','https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116','2026-12-04'],
 ['repo2','Advanced','In the December 2026 RBI decision, a 50 basis-point repo rate rise to 6.00% implies the previous rate was what?~டிசம்பர் 2026 ரிசர்வ் வங்கி முடிவில் 50 அடிப்படைப் புள்ளிகள் உயர்ந்து 6.00% ஆனது எனில் முந்தைய ரெப்போ விகிதம் என்ன?',['5.50%~5.50%','5.95%~5.95%','6.50%~6.50%','5.00%~5.00%'],0,'50 basis points = 0.50 percentage points; 6.00% − 0.50% = 5.50%.~50 அடிப்படைப் புள்ளிகள் = 0.50 சதவீதப் புள்ளிகள்; 6.00% − 0.50% = 5.50%.','https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116','2026-12-04']
);
for(const r of recent){const [id,d,que,os,a,exp,src,date]=r;bank.push(q('ca-'+id,'affairs',d,que,os,a,exp,src,'ca-'+id,date))}
// Independent CSAT-style comprehension, reasoning and data interpretation practice.
const csatExtras=[
 ['reading-water','Hard','Passage: A town introduced rainwater harvesting. Its water table improved, but the report warns that rainfall varied greatly between years. Which conclusion is justified?~பத்தி: ஒரு நகரம் மழைநீர் சேகரிப்பை அறிமுகப்படுத்தியது. நிலத்தடி நீர்மட்டம் உயர்ந்தது; ஆனால் ஆண்டுதோறும் மழை அளவு மாறியதாக அறிக்கை எச்சரிக்கிறது. எந்த முடிவு நியாயமானது?',['Harvesting may have helped, but rainfall variation prevents a certain causal claim~மழைநீர் சேகரிப்பு உதவியிருக்கலாம்; மழை வேறுபாட்டால் காரணத்தை உறுதியாகக் கூற முடியாது','Harvesting alone caused all improvement~சேகரிப்பு மட்டுமே முழு உயர்வுக்கும் காரணம்','Rainfall never influences groundwater~மழை நிலத்தடி நீரைப் பாதிக்காது','The report proves harvesting failed~சேகரிப்பு தோல்வியடைந்ததை அறிக்கை நிரூபிக்கிறது'],0,'The passage identifies a possible confounding factor. Association alone does not establish causation.~வேறொரு தாக்கக் காரணத்தைப் பத்தி குறிப்பிடுகிறது. தொடர்பு மட்டுமே காரணத்தை நிரூபிக்காது.'],
 ['reading-libraries','Hard','Passage: A library added evening hours. Visits increased, especially among people working during the day. The library did not change its collection. What is the most supported inference?~பத்தி: நூலகம் மாலை நேரச் சேவையைச் சேர்த்தது. பகலில் வேலை செய்பவர்களின் வருகை குறிப்பாக அதிகரித்தது. புத்தகத் தொகுப்பு மாறவில்லை. எந்த அனுமானம் பொருத்தமானது?',['Longer opening hours may have improved access for workers~நீண்ட திறப்பு நேரம் பணியாளர்களின் அணுகலை மேம்படுத்தியிருக்கலாம்','Every visitor was a worker~அனைத்து வருகையாளர்களும் பணியாளர்கள்','The book collection doubled~புத்தகத் தொகுப்பு இரட்டிப்பானது','Evening hours reduced visits~மாலை நேரம் வருகையைக் குறைத்தது'],0,'The observations support improved access, not universal or unsupported claims.~கவனிப்புகள் மேம்பட்ட அணுகலை ஆதரிக்கின்றன; ஆதாரமற்ற பொதுமைப்படுத்தலை அல்ல.'],
 ['reading-market','Advanced','Passage: A village market adopted digital payments, while retaining a cash counter so that residents without smartphones could still purchase goods. What principle is illustrated?~பத்தி: கிராமச் சந்தை டிஜிட்டல் கட்டணத்தை ஏற்றது; ஸ்மார்ட்போன் இல்லாதவர்களும் பொருட்கள் வாங்க பணக் கவுண்டரை வைத்திருந்தது. எந்தக் கொள்கை விளக்கப்படுகிறது?',['Innovation with inclusion~உள்ளடக்கத்துடன் புதுமை','Technology requires excluding cash users~தொழில்நுட்பம் பணப் பயனர்களை விலக்க வேண்டும்','All cash payments are illegal~அனைத்து பணக் கட்டணங்களும் சட்டவிரோதம்','Price control is the central purpose~விலைக் கட்டுப்பாடே முதன்மை நோக்கம்'],0,'The policy preserves access while modernising payment channels.~கட்டண முறையை நவீனமாக்கும்போது அணுகலையும் தக்கவைக்கிறது.'],
 ['logic-sets','Hard','All botanists are researchers. Some researchers are teachers. Which conclusion follows necessarily?~அனைத்து தாவரவியலாளர்களும் ஆராய்ச்சியாளர்கள். சில ஆராய்ச்சியாளர்கள் ஆசிரியர்கள். எது அவசியமாக உண்மை?',['All botanists are researchers~அனைத்து தாவரவியலாளர்களும் ஆராய்ச்சியாளர்கள்','All botanists are teachers~அனைத்து தாவரவியலாளர்களும் ஆசிரியர்கள்','No researcher is a teacher~எந்த ஆராய்ச்சியாளரும் ஆசிரியர் இல்லை','All teachers are botanists~அனைத்து ஆசிரியர்களும் தாவரவியலாளர்கள்'],0,'Only the first statement is guaranteed; the teacher group need not intersect botanists.~முதல் கூற்று மட்டுமே உறுதி; ஆசிரியர் குழுவும் தாவரவியலாளர் குழுவும் ஒன்றாக இருக்க வேண்டியதில்லை.'],
 ['logic-order','Hard','Mala arrived before Ravi, Ravi before Kavi, and Devi after Kavi. Who arrived third?~மாலா ரவிக்கு முன், ரவி கவிக்கு முன், தேவி கவிக்குப் பின் வந்தார். மூன்றாவதாக வந்தவர் யார்?',['Kavi~கவி','Ravi~ரவி','Mala~மாலா','Devi~தேவி'],0,'The only possible order is Mala, Ravi, Kavi, Devi.~ஒரே சாத்தியமான வரிசை: மாலா, ரவி, கவி, தேவி.'],
 ['logic-series','Easy','Complete the series: 3, 7, 15, 31, __.~வரிசையை நிறைவு செய்க: 3, 7, 15, 31, __.',['63','62','47','64'],0,'Each step doubles the previous term and adds one.~ஒவ்வொரு படியும் முந்தைய எண்ணை இரட்டிப்பாக்கி ஒன்றைச் சேர்க்கிறது.'],
 ['di-visits','Hard','A clinic recorded 120 visits on Monday, 150 on Tuesday, 180 on Wednesday and 150 on Thursday. What was the average per day?~ஒரு மருத்துவமனையில் திங்கள் 120, செவ்வாய் 150, புதன் 180, வியாழன் 150 வருகைகள் பதிவாயின. நாள் சராசரி என்ன?',['150','160','145','155'],0,'Total = 600; 600 ÷ 4 = 150.~மொத்தம் 600; 600 ÷ 4 = 150.'],
 ['di-shares','Advanced','Two schools have 400 and 600 pupils. If 30% and 40% respectively use the bus, what percentage of all pupils use it?~இரண்டு பள்ளிகளில் 400 மற்றும் 600 மாணவர்கள்; முறையே 30% மற்றும் 40% பேருந்தைப் பயன்படுத்துகின்றனர். மொத்த மாணவர்களில் எத்தனை சதவீதம் பேருந்தைப் பயன்படுத்துகின்றனர்?',['36%','35%','70%','38%'],0,'(120 + 240) ÷ 1000 × 100 = 36%.~(120 + 240) ÷ 1000 × 100 = 36%.']
];
for(const [id,d,que,os,a,exp] of csatExtras)bank.push(q('csat-'+id,'aptitude',d,que,os,a,exp,'','csat-'+id,''));

root.AVAI_DATA={TOPICS,bank,pair};
})(typeof window!=='undefined'?window:globalThis);
