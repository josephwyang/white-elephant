// ─────────────────────────────────────────────────────────────
//  Mini-game content. Edit freely — no other file needs to change.
// ─────────────────────────────────────────────────────────────
window.CONTENT = {

  // TRIVIA
  // Multiple choice: give `choices` and the index (0-based) of the right `answer`.
  // Free text:       give `answers` — a list of accepted answers (case, spaces and
  //                  punctuation are ignored when checking).
  // 200 questions. The right answer is listed first; choices are shuffled each time a question is asked.
  trivia: [
    { q: "How many zeroes are in one trillion?", choices: ["12", "9", "15", "18"], answer: 0 }, // Math & numbers
    { q: "What is the smallest prime number greater than 50?", choices: ["53", "51", "57", "59"], answer: 0 }, // Math & numbers
    { q: "How many edges does a cube have?", choices: ["12", "6", "8", "16"], answer: 0 }, // Math & numbers
    { q: "What do the interior angles of a hexagon add up to?", choices: ["720°", "360°", "540°", "900°"], answer: 0 }, // Math & numbers
    { q: "What is 3/8 as a decimal?", choices: ["0.375", "0.385", "0.325", "0.625"], answer: 0 }, // Math & numbers
    { q: "What number does the Roman numeral D represent?", choices: ["500", "50", "100", "1,000"], answer: 0 }, // Math & numbers
    { q: "How many hours are in a week?", choices: ["168", "144", "156", "172"], answer: 0 }, // Math & numbers
    { q: "How many sides does a dodecagon have?", choices: ["12", "10", "11", "20"], answer: 0 }, // Math & numbers
    { q: "What do you call an angle greater than 180° but less than 360°?", choices: ["Reflex", "Obtuse", "Acute", "Straight"], answer: 0 }, // Math & numbers
    { q: "What comes next: 1, 1, 2, 3, 5, 8, 13?", choices: ["21", "18", "20", "26"], answer: 0 }, // Math & numbers
    { q: "What is the square root of 225?", choices: ["15", "13", "25", "35"], answer: 0 }, // Math & numbers
    { q: "How many bones are in the typical adult human body?", choices: ["206", "186", "212", "270"], answer: 0 }, // Human body
    { q: "Which organ produces insulin?", choices: ["Pancreas", "Liver", "Kidney", "Spleen"], answer: 0 }, // Human body
    { q: "What is the body's largest internal organ?", choices: ["Liver", "Lungs", "Brain", "Stomach"], answer: 0 }, // Human body
    { q: "Where is the smallest bone in the body?", choices: ["Ear", "Nose", "Pinky toe", "Wrist"], answer: 0 }, // Human body
    { q: "What is the medical name for the kneecap?", choices: ["Patella", "Scapula", "Fibula", "Sternum"], answer: 0 }, // Human body
    { q: "How many chromosomes does a typical human cell have?", choices: ["46", "23", "44", "48"], answer: 0 }, // Human body
    { q: "Which blood type is the universal red cell donor?", choices: ["O negative", "O positive", "AB negative", "AB positive"], answer: 0 }, // Human body
    { q: "How many teeth are in a full adult set, including wisdom teeth?", choices: ["32", "28", "30", "36"], answer: 0 }, // Human body
    { q: "Which vitamin does your skin make from sunlight?", choices: ["Vitamin D", "Vitamin A", "Vitamin C", "Vitamin K"], answer: 0 }, // Human body
    { q: "Which blood vessels carry blood away from the heart?", choices: ["Arteries", "Veins", "Capillaries", "Lymphatic vessels"], answer: 0 }, // Human body
    { q: "How many hearts does an octopus have?", choices: ["3", "1", "2", "8"], answer: 0 }, // Animals
    { q: "What is the only mammal capable of true flight?", choices: ["Bat", "Flying squirrel", "Sugar glider", "Colugo"], answer: 0 }, // Animals
    { q: "What is a group of crows called?", choices: ["A murder", "A parliament", "A gaggle", "A pride"], answer: 0 }, // Animals
    { q: "What is a baby kangaroo called?", choices: ["Joey", "Kit", "Cub", "Calf"], answer: 0 }, // Animals
    { q: "How many legs does a lobster have, counting its claws?", choices: ["10", "6", "8", "12"], answer: 0 }, // Animals
    { q: "What is the tallest land animal?", choices: ["Giraffe", "Elephant", "Ostrich", "Moose"], answer: 0 }, // Animals
    { q: "Which sea creature has males that give birth?", choices: ["Seahorse", "Clownfish", "Dolphin", "Starfish"], answer: 0 }, // Animals
    { q: "What is the largest species of big cat?", choices: ["Tiger", "Lion", "Jaguar", "Leopard"], answer: 0 }, // Animals
    { q: "What do you call an animal that eats both plants and meat?", choices: ["Omnivore", "Herbivore", "Carnivore", "Insectivore"], answer: 0 }, // Animals
    { q: "What is the most abundant gas in Earth's atmosphere?", choices: ["Nitrogen", "Oxygen", "Carbon dioxide", "Argon"], answer: 0 }, // Science & space
    { q: "What is the hottest planet in the solar system?", choices: ["Venus", "Mercury", "Mars", "Jupiter"], answer: 0 }, // Science & space
    { q: "Which element has the chemical symbol K?", choices: ["Potassium", "Krypton", "Calcium", "Phosphorus"], answer: 0 }, // Science & space
    { q: "What is the pH of pure water at room temperature?", choices: ["7", "0", "5", "10"], answer: 0 }, // Science & space
    { q: "At what temperature are Fahrenheit and Celsius equal?", choices: ["-40°", "0°", "-32°", "-100°"], answer: 0 }, // Science & space
    { q: "What is dry ice made of?", choices: ["Carbon dioxide", "Nitrogen", "Oxygen", "Ammonia"], answer: 0 }, // Science & space
    { q: "What are the three main types of rock?", choices: ["Igneous, sedimentary, metamorphic", "Igneous, volcanic, crystalline", "Sedimentary, granite, marble", "Metamorphic, mineral, magma"], answer: 0 }, // Science & space
    { q: "Which planet rotates on its side?", choices: ["Uranus", "Saturn", "Neptune", "Mars"], answer: 0 }, // Science & space
    { q: "Roughly how long does sunlight take to reach Earth?", choices: ["8 minutes", "8 seconds", "1 minute", "8 hours"], answer: 0 }, // Science & space
    { q: "What is the unit of electrical resistance?", choices: ["Ohm", "Volt", "Watt", "Ampere"], answer: 0 }, // Science & space
    { q: "What is the closest star to Earth?", choices: ["The Sun", "Proxima Centauri", "Sirius", "Polaris"], answer: 0 }, // Science & space
    { q: "What is it called when a solid turns directly into a gas?", choices: ["Sublimation", "Evaporation", "Condensation", "Deposition"], answer: 0 }, // Science & space
    { q: "Which subatomic particle has no electric charge?", choices: ["Neutron", "Proton", "Electron", "Positron"], answer: 0 }, // Science & space
    { q: "What is molten rock called while it's still underground?", choices: ["Magma", "Lava", "Obsidian", "Basalt"], answer: 0 }, // Science & space
    { q: "What is the capital of Australia?", choices: ["Canberra", "Sydney", "Melbourne", "Perth"], answer: 0 }, // Geography
    { q: "What is the capital of Turkey?", choices: ["Ankara", "Istanbul", "Izmir", "Antalya"], answer: 0 }, // Geography
    { q: "What is the capital of New Zealand?", choices: ["Wellington", "Auckland", "Christchurch", "Queenstown"], answer: 0 }, // Geography
    { q: "What is the only US state with a one-syllable name?", choices: ["Maine", "Texas", "Utah", "Ohio"], answer: 0 }, // Geography
    { q: "Which letter doesn't appear in any US state name?", choices: ["Q", "J", "X", "Z"], answer: 0 }, // Geography
    { q: "Which Great Lake is entirely within the US?", choices: ["Michigan", "Superior", "Huron", "Erie"], answer: 0 }, // Geography
    { q: "What is the only country with a non-rectangular national flag?", choices: ["Nepal", "Bhutan", "Switzerland", "Sri Lanka"], answer: 0 }, // Geography
    { q: "How many official time zones does China have?", choices: ["1", "3", "4", "5"], answer: 0 }, // Geography
    { q: "What is the smallest country in the world?", choices: ["Vatican City", "Monaco", "San Marino", "Liechtenstein"], answer: 0 }, // Geography
    { q: "What is the largest country in Africa by area?", choices: ["Algeria", "DR Congo", "Sudan", "Egypt"], answer: 0 }, // Geography
    { q: "Which two countries share Mount Everest?", choices: ["Nepal and China", "Nepal and India", "India and China", "Bhutan and Nepal"], answer: 0 }, // Geography
    { q: "What is the largest desert in the world, hot or cold?", choices: ["Antarctica", "Sahara", "Gobi", "Arabian"], answer: 0 }, // Geography
    { q: "Which US state has the longest coastline?", choices: ["Alaska", "Florida", "California", "Hawaii"], answer: 0 }, // Geography
    { q: "Which country has the largest population in South America?", choices: ["Brazil", "Argentina", "Colombia", "Peru"], answer: 0 }, // Geography
    { q: "What do you call a word that reads the same backward?", choices: ["Palindrome", "Anagram", "Acronym", "Homonym"], answer: 0 }, // Language
    { q: "What do you call words like \"buzz\" and \"sizzle\"?", choices: ["Onomatopoeia", "Alliteration", "Hyperbole", "Oxymorons"], answer: 0 }, // Language
    { q: "What do you call a comparison using \"like\" or \"as\"?", choices: ["Simile", "Metaphor", "Idiom", "Analogy"], answer: 0 }, // Language
    { q: "RSVP comes from which language?", choices: ["French", "Latin", "Italian", "Spanish"], answer: 0 }, // Language
    { q: "What do you call a sentence containing every letter of the alphabet?", choices: ["Pangram", "Anagram", "Palindrome", "Epigram"], answer: 0 }, // Language
    { q: "Which spelling is correct?", choices: ["Accommodate", "Accomodate", "Acommodate", "Acomodate"], answer: 0 }, // Language
    { q: "What does \"i.e.\" mean?", choices: ["That is", "For example", "And so on", "In addition"], answer: 0 }, // Language
    { q: "What is the dot over a lowercase \"i\" called?", choices: ["Tittle", "Serif", "Umlaut", "Cedilla"], answer: 0 }, // Language
    { q: "In \"She ran quickly,\" what part of speech is \"quickly\"?", choices: ["Adverb", "Adjective", "Verb", "Preposition"], answer: 0 }, // Language
    { q: "What do you call words that sound alike but differ in meaning, like \"pair\" and \"pear\"?", choices: ["Homophones", "Synonyms", "Antonyms", "Acronyms"], answer: 0 }, // Language
    { q: "How many teaspoons are in a tablespoon?", choices: ["3", "2", "4", "5"], answer: 0 }, // Food & drink
    { q: "How many cups are in a US gallon?", choices: ["16", "8", "12", "20"], answer: 0 }, // Food & drink
    { q: "What plant are tapioca pearls made from?", choices: ["Cassava", "Potato", "Rice", "Corn"], answer: 0 }, // Food & drink
    { q: "What is the world's most expensive spice by weight?", choices: ["Saffron", "Vanilla", "Cardamom", "Cinnamon"], answer: 0 }, // Food & drink
    { q: "Which nut is used to make marzipan?", choices: ["Almond", "Hazelnut", "Cashew", "Pistachio"], answer: 0 }, // Food & drink
    { q: "What is the main ingredient in hummus?", choices: ["Chickpeas", "Lentils", "Fava beans", "Eggplant"], answer: 0 }, // Food & drink
    { q: "What is most \"wasabi\" served in the US mainly made from?", choices: ["Horseradish", "Ginger", "Daikon radish", "Green chili"], answer: 0 }, // Food & drink
    { q: "What compound makes chili peppers hot?", choices: ["Capsaicin", "Caffeine", "Menthol", "Gluten"], answer: 0 }, // Food & drink
    { q: "What does \"al dente\" literally mean?", choices: ["To the tooth", "To the taste", "Not too soft", "From the pot"], answer: 0 }, // Food & drink
    { q: "Which grain is sake made from?", choices: ["Rice", "Barley", "Wheat", "Millet"], answer: 0 }, // Food & drink
    { q: "How many bits are in a byte?", choices: ["8", "4", "16", "10"], answer: 0 }, // Tech, business & law
    { q: "What is binary 1010 in decimal?", choices: ["10", "5", "8", "12"], answer: 0 }, // Tech, business & law
    { q: "What does PDF stand for?", choices: ["Portable Document Format", "Printable Document File", "Personal Data File", "Public Document Format"], answer: 0 }, // Tech, business & law
    { q: "What does the \"HT\" in HTTP stand for?", choices: ["Hypertext", "High-tech", "Host transfer", "Hyperthread"], answer: 0 }, // Tech, business & law
    { q: "What color is hex code #FFFFFF?", choices: ["White", "Black", "Red", "Gray"], answer: 0 }, // Tech, business & law
    { q: "What does IPO stand for?", choices: ["Initial public offering", "Internal profit objective", "Investment portfolio option", "International purchase order"], answer: 0 }, // Tech, business & law
    { q: "What describes a bear market?", choices: ["Falling prices", "Rising prices", "Flat prices", "No trading"], answer: 0 }, // Tech, business & law
    { q: "What does ROI stand for?", choices: ["Return on investment", "Rate of inflation", "Risk of insolvency", "Revenue on income"], answer: 0 }, // Tech, business & law
    { q: "How many seats are on the US Supreme Court?", choices: ["9", "7", "11", "12"], answer: 0 }, // Tech, business & law
    { q: "What is a serious crime called, as opposed to a misdemeanor?", choices: ["Felony", "Tort", "Infraction", "Citation"], answer: 0 }, // Tech, business & law
    { q: "How many keys are on a standard piano?", choices: ["88", "76", "84", "96"], answer: 0 }, // Games, sports & culture
    { q: "How many strings does a violin have?", choices: ["4", "5", "6", "8"], answer: 0 }, // Games, sports & culture
    { q: "What is a perfect score in bowling?", choices: ["300", "200", "250", "360"], answer: 0 }, // Games, sports & culture
    { q: "How long is a marathon, to one decimal?", choices: ["26.2 miles", "24.2 miles", "25.6 miles", "28.2 miles"], answer: 0 }, // Games, sports & culture
    { q: "What is one stroke under par called in golf?", choices: ["Birdie", "Bogey", "Eagle", "Albatross"], answer: 0 }, // Games, sports & culture
    { q: "Which two letters are worth 10 points in English Scrabble?", choices: ["Q and Z", "X and Z", "J and Q", "J and X"], answer: 0 }, // Games, sports & culture
    { q: "What do opposite sides of a standard die add up to?", choices: ["7", "6", "8", "9"], answer: 0 }, // Games, sports & culture
    { q: "What is the first animal in the Chinese zodiac?", choices: ["Rat", "Dragon", "Ox", "Tiger"], answer: 0 }, // Games, sports & culture
    { q: "How many members are in BTS?", choices: ["7", "5", "6", "8"], answer: 0 }, // Games, sports & culture
    { q: "What does Charmander evolve into?", choices: ["Charmeleon", "Charizard", "Flareon", "Growlithe"], answer: 0 }, // Games, sports & culture
    { q: "What is the coffee shop in Friends called?", choices: ["Central Perk", "Café Nervosa", "MacLaren's", "Monk's"], answer: 0 }, // Games, sports & culture
    { q: "What are the four elements in Avatar: The Last Airbender?", choices: ["Water, earth, fire, air", "Water, wood, fire, metal", "Earth, fire, wind, lightning", "Water, ice, fire, stone"], answer: 0 }, // Games, sports & culture
    { q: "How many zeroes are in one quadrillion?", choices: ["15", "12", "18", "21"], answer: 0 }, // Math & numbers
    { q: "What is 2 to the 10th power?", choices: ["1,024", "512", "1,000", "2,048"], answer: 0 }, // Math & numbers
    { q: "How many degrees is each interior angle of a regular pentagon?", choices: ["108°", "72°", "90°", "120°"], answer: 0 }, // Math & numbers
    { q: "A $45 shirt is 20% off. What's the sale price?", choices: ["$36", "$25", "$34", "$38"], answer: 0 }, // Math & numbers
    { q: "What is the least common multiple of 6 and 8?", choices: ["24", "12", "36", "48"], answer: 0 }, // Math & numbers
    { q: "What is 5! (five factorial)?", choices: ["120", "25", "60", "720"], answer: 0 }, // Math & numbers
    { q: "What are the odds of flipping two heads in a row?", choices: ["25%", "20%", "33%", "50%"], answer: 0 }, // Math & numbers
    { q: "How many faces does a square pyramid have, counting its base?", choices: ["5", "4", "6", "8"], answer: 0 }, // Math & numbers
    { q: "What number does the Roman numeral XC represent?", choices: ["90", "40", "110", "190"], answer: 0 }, // Math & numbers
    { q: "How many seconds are in an hour?", choices: ["3,600", "360", "2,400", "6,000"], answer: 0 }, // Math & numbers
    { q: "What is the median of 3, 9, 4, 1, 8?", choices: ["4", "3", "5", "8"], answer: 0 }, // Math & numbers
    { q: "What is the longest bone in the body?", choices: ["Femur", "Tibia", "Humerus", "Spine"], answer: 0 }, // Human body
    { q: "Which part of the brain mainly handles balance and coordination?", choices: ["Cerebellum", "Frontal lobe", "Hippocampus", "Hypothalamus"], answer: 0 }, // Human body
    { q: "How many pairs of ribs do most people have?", choices: ["12", "10", "14", "16"], answer: 0 }, // Human body
    { q: "What is the common name for the clavicle?", choices: ["Collarbone", "Shoulder blade", "Jawbone", "Tailbone"], answer: 0 }, // Human body
    { q: "What is hypertension?", choices: ["High blood pressure", "High blood sugar", "Muscle tightness", "Rapid breathing"], answer: 0 }, // Human body
    { q: "What is the medical name for the windpipe?", choices: ["Trachea", "Esophagus", "Larynx", "Aorta"], answer: 0 }, // Human body
    { q: "Which part of the eye gives it its color?", choices: ["Iris", "Pupil", "Cornea", "Retina"], answer: 0 }, // Human body
    { q: "Where in the lungs does oxygen pass into the blood?", choices: ["Alveoli", "Bronchi", "Diaphragm", "Pleura"], answer: 0 }, // Human body
    { q: "Which organ produces bile?", choices: ["Liver", "Gallbladder", "Stomach", "Pancreas"], answer: 0 }, // Human body
    { q: "Which blood component is best known for forming clots?", choices: ["Platelets", "Red blood cells", "White blood cells", "Hemoglobin"], answer: 0 }, // Human body
    { q: "What is the fastest animal in a dive?", choices: ["Peregrine falcon", "Golden eagle", "Sailfish", "Barn swallow"], answer: 0 }, // Animals
    { q: "What is a group of owls called?", choices: ["A parliament", "A murder", "A pack", "A gaggle"], answer: 0 }, // Animals
    { q: "Which of these mammals lays eggs?", choices: ["Platypus", "Armadillo", "Pangolin", "Opossum"], answer: 0 }, // Animals
    { q: "How many compartments does a cow's stomach have?", choices: ["4", "2", "3", "6"], answer: 0 }, // Animals
    { q: "What is a baby swan called?", choices: ["Cygnet", "Gosling", "Duckling", "Eaglet"], answer: 0 }, // Animals
    { q: "Which animal has fingerprints strikingly similar to a human's?", choices: ["Koala", "Raccoon", "Panda", "Sloth"], answer: 0 }, // Animals
    { q: "What color is a polar bear's skin under its fur?", choices: ["Black", "White", "Pink", "Gray"], answer: 0 }, // Animals
    { q: "Which bird is known for flying backward?", choices: ["Hummingbird", "Kingfisher", "Woodpecker", "Sparrow"], answer: 0 }, // Animals
    { q: "What is a female fox called?", choices: ["Vixen", "Doe", "Sow", "Jenny"], answer: 0 }, // Animals
    { q: "Which planet has the most known moons?", choices: ["Saturn", "Jupiter", "Uranus", "Neptune"], answer: 0 }, // Science & space
    { q: "Which element has the chemical symbol Na?", choices: ["Sodium", "Nickel", "Nitrogen", "Neon"], answer: 0 }, // Science & space
    { q: "What is the smallest planet in the solar system?", choices: ["Mercury", "Mars", "Venus", "Neptune"], answer: 0 }, // Science & space
    { q: "What is the nearest large galaxy to the Milky Way?", choices: ["Andromeda", "Whirlpool", "Sombrero", "Pinwheel"], answer: 0 }, // Science & space
    { q: "What is the SI unit of force?", choices: ["Newton", "Joule", "Pascal", "Watt"], answer: 0 }, // Science & space
    { q: "What does the Mohs scale measure?", choices: ["Mineral hardness", "Earthquake strength", "Wind speed", "Acidity"], answer: 0 }, // Science & space
    { q: "What is the chemical name for table salt?", choices: ["Sodium chloride", "Potassium chloride", "Sodium bicarbonate", "Calcium carbonate"], answer: 0 }, // Science & space
    { q: "What does a mycologist study?", choices: ["Fungi", "Muscles", "Insects", "Myths"], answer: 0 }, // Science & space
    { q: "At sea level, water boils at what temperature?", choices: ["212°F", "180°F", "200°F", "232°F"], answer: 0 }, // Science & space
    { q: "Which metal is liquid at room temperature?", choices: ["Mercury", "Lead", "Tin", "Aluminum"], answer: 0 }, // Science & space
    { q: "The main asteroid belt lies between which two planets?", choices: ["Mars and Jupiter", "Earth and Mars", "Jupiter and Saturn", "Venus and Earth"], answer: 0 }, // Science & space
    { q: "Which color of visible light has the shortest wavelength?", choices: ["Violet", "Red", "Green", "Yellow"], answer: 0 }, // Science & space
    { q: "What fraction does the prefix \"nano\" represent?", choices: ["One billionth", "One thousandth", "One millionth", "One trillionth"], answer: 0 }, // Science & space
    { q: "What is the approximate acceleration due to gravity on Earth?", choices: ["9.8 m/s²", "6.7 m/s²", "8.9 m/s²", "12.4 m/s²"], answer: 0 }, // Science & space
    { q: "What is the capital of Canada?", choices: ["Ottawa", "Toronto", "Montreal", "Vancouver"], answer: 0 }, // Geography
    { q: "Which city serves as Switzerland's capital?", choices: ["Bern", "Zurich", "Geneva", "Basel"], answer: 0 }, // Geography
    { q: "What is the capital of Brazil?", choices: ["Brasília", "Rio de Janeiro", "São Paulo", "Salvador"], answer: 0 }, // Geography
    { q: "What is the capital of Vietnam?", choices: ["Hanoi", "Ho Chi Minh City", "Da Nang", "Hue"], answer: 0 }, // Geography
    { q: "Which strait separates Spain from Morocco?", choices: ["Gibraltar", "Bosphorus", "Hormuz", "Malacca"], answer: 0 }, // Geography
    { q: "Which country is home to Machu Picchu?", choices: ["Peru", "Bolivia", "Ecuador", "Chile"], answer: 0 }, // Geography
    { q: "What is the deepest lake in the world?", choices: ["Lake Baikal", "Lake Superior", "Lake Tanganyika", "Caspian Sea"], answer: 0 }, // Geography
    { q: "What are South America's two landlocked countries?", choices: ["Bolivia and Paraguay", "Bolivia and Uruguay", "Paraguay and Ecuador", "Peru and Bolivia"], answer: 0 }, // Geography
    { q: "What is the currency of Thailand?", choices: ["Baht", "Dong", "Ringgit", "Rupiah"], answer: 0 }, // Geography
    { q: "Which river runs through Paris?", choices: ["Seine", "Rhine", "Danube", "Loire"], answer: 0 }, // Geography
    { q: "What is the smallest ocean?", choices: ["Arctic", "Indian", "Atlantic", "Southern"], answer: 0 }, // Geography
    { q: "Which major city sits on two continents?", choices: ["Istanbul", "Athens", "Cairo", "Dubai"], answer: 0 }, // Geography
    { q: "Which country is completely surrounded by South Africa?", choices: ["Lesotho", "Botswana", "Namibia", "Zimbabwe"], answer: 0 }, // Geography
    { q: "Which country is home to Mount Kilimanjaro?", choices: ["Tanzania", "Kenya", "Ethiopia", "Uganda"], answer: 0 }, // Geography
    { q: "\"Jumbo shrimp\" is an example of what?", choices: ["Oxymoron", "Simile", "Hyperbole", "Onomatopoeia"], answer: 0 }, // Language
    { q: "Which spelling is correct?", choices: ["Occurrence", "Occurence", "Ocurrence", "Occurrance"], answer: 0 }, // Language
    { q: "What do you call a blended word like \"brunch\"?", choices: ["Portmanteau", "Acronym", "Palindrome", "Homophone"], answer: 0 }, // Language
    { q: "\"Peter Piper picked a peck\" is an example of what?", choices: ["Alliteration", "Metaphor", "Irony", "Personification"], answer: 0 }, // Language
    { q: "What is the most commonly used letter in English?", choices: ["E", "A", "S", "T"], answer: 0 }, // Language
    { q: "What does \"carpe diem\" mean?", choices: ["Seize the day", "Buyer beware", "Time flies", "Know thyself"], answer: 0 }, // Language
    { q: "What does \"karaoke\" literally mean in Japanese?", choices: ["Empty orchestra", "Loud voice", "Singing box", "Borrowed song"], answer: 0 }, // Language
    { q: "What is the singular of \"criteria\"?", choices: ["Criterion", "Criterium", "Criterius", "Criter"], answer: 0 }, // Language
    { q: "In the NATO phonetic alphabet, what word stands for P?", choices: ["Papa", "Peter", "Pilot", "Polo"], answer: 0 }, // Language
    { q: "How many syllables are in a traditional English-style haiku?", choices: ["17", "14", "15", "21"], answer: 0 }, // Language
    { q: "What is tofu made from?", choices: ["Soybeans", "Chickpeas", "Rice", "Mung beans"], answer: 0 }, // Food & drink
    { q: "What is a roux made from?", choices: ["Flour and fat", "Eggs and sugar", "Cream and wine", "Cornstarch and water"], answer: 0 }, // Food & drink
    { q: "What plant is tequila made from?", choices: ["Agave", "Aloe", "Sugarcane", "Prickly pear"], answer: 0 }, // Food & drink
    { q: "Which taste is known as savory, or the \"fifth taste\"?", choices: ["Umami", "Bitter", "Sour", "Salty"], answer: 0 }, // Food & drink
    { q: "A prune is a dried version of which fruit?", choices: ["Plum", "Grape", "Fig", "Date"], answer: 0 }, // Food & drink
    { q: "How many calories are in a gram of fat?", choices: ["9", "4", "7", "12"], answer: 0 }, // Food & drink
    { q: "What is a sommelier an expert in?", choices: ["Wine", "Cheese", "Coffee", "Chocolate"], answer: 0 }, // Food & drink
    { q: "What is kombucha?", choices: ["Fermented tea", "Fermented milk", "Pickled seaweed", "Sparkling juice"], answer: 0 }, // Food & drink
    { q: "Which country does paella come from?", choices: ["Spain", "Italy", "Portugal", "Mexico"], answer: 0 }, // Food & drink
    { q: "Which herb is the base of classic Genovese pesto?", choices: ["Basil", "Parsley", "Cilantro", "Oregano"], answer: 0 }, // Food & drink
    { q: "What does a 404 error mean?", choices: ["Page not found", "Access forbidden", "Server crashed", "Request timed out"], answer: 0 }, // Tech, business & law
    { q: "What does SEO stand for?", choices: ["Search engine optimization", "Sales enablement operations", "Site encryption option", "Social engagement outreach"], answer: 0 }, // Tech, business & law
    { q: "What does KPI stand for?", choices: ["Key performance indicator", "Known profit index", "Key process integration", "Knowledge priority item"], answer: 0 }, // Tech, business & law
    { q: "What does GIF stand for?", choices: ["Graphics Interchange Format", "General Image File", "Graphical Internet Frame", "Generated Image Format"], answer: 0 }, // Tech, business & law
    { q: "What is the P/E ratio?", choices: ["Price to earnings", "Profit to expenses", "Principal to equity", "Performance to estimate"], answer: 0 }, // Tech, business & law
    { q: "In a civil lawsuit, who is the plaintiff?", choices: ["The person suing", "The person being sued", "The judge", "The key witness"], answer: 0 }, // Tech, business & law
    { q: "What does \"pro bono\" work usually mean?", choices: ["Work done for free", "Work done overnight", "Work paid on commission", "Work done in secret"], answer: 0 }, // Tech, business & law
    { q: "Which US amendment protects freedom of speech?", choices: ["First", "Second", "Fourth", "Fifth"], answer: 0 }, // Tech, business & law
    { q: "What does RAM stand for?", choices: ["Random access memory", "Rapid application module", "Read-all memory", "Remote access machine"], answer: 0 }, // Tech, business & law
    { q: "What do you get when you subtract liabilities from assets?", choices: ["Equity", "Revenue", "Cash flow", "Gross margin"], answer: 0 }, // Tech, business & law
    { q: "Which chess piece can jump over others?", choices: ["Knight", "Bishop", "Rook", "Queen"], answer: 0 }, // Games, sports & culture
    { q: "How many players per side are on the court in indoor volleyball?", choices: ["6", "5", "7", "9"], answer: 0 }, // Games, sports & culture
    { q: "What is the most expensive property in classic US Monopoly?", choices: ["Boardwalk", "Park Place", "Pennsylvania Avenue", "Marvin Gardens"], answer: 0 }, // Games, sports & culture
    { q: "How many face cards are in a standard deck?", choices: ["12", "8", "13", "16"], answer: 0 }, // Games, sports & culture
    { q: "How many goals make a hat trick?", choices: ["3", "2", "4", "5"], answer: 0 }, // Games, sports & culture
    { q: "Who painted The Starry Night?", choices: ["Vincent van Gogh", "Claude Monet", "Pablo Picasso", "Salvador Dalí"], answer: 0 }, // Games, sports & culture
    { q: "On the traditional color wheel, what is opposite blue?", choices: ["Orange", "Red", "Yellow", "Purple"], answer: 0 }, // Games, sports & culture
    { q: "How many black keys are on a standard piano?", choices: ["36", "32", "40", "52"], answer: 0 }, // Games, sports & culture
    { q: "What does \"love\" mean in a tennis score?", choices: ["Zero", "One", "Tied", "Match point"], answer: 0 }, // Games, sports & culture
    { q: "Which Hogwarts house has a badger as its symbol?", choices: ["Hufflepuff", "Ravenclaw", "Slytherin", "Gryffindor"], answer: 0 }, // Games, sports & culture
    { q: "What does Pikachu evolve into?", choices: ["Raichu", "Pichu", "Jolteon", "Electabuzz"], answer: 0 }, // Games, sports & culture
    { q: "Which museum displays the Mona Lisa?", choices: ["The Louvre", "The Met", "The Uffizi", "The Prado"], answer: 0 }, // Games, sports & culture
  ],

  // UNSCRAMBLER — plain words or short phrases. They are scrambled automatically.
  // 640 six- and seven-letter words from the old scrambler game
  unscramble: [
    'abroad', 'casual', 'around', 'couple', 'accept', 'caught', 'arrive', 'course', 'access', 'centre',
    'artist', 'covers', 'across', 'centum', 'aspect', 'create', 'acting', 'chance', 'assess', 'credit',
    'action', 'change', 'assist', 'crisis', 'active', 'charge', 'assume', 'custom', 'actual', 'choice',
    'attack', 'damage', 'advice', 'choose', 'attend', 'danger', 'advise', 'chosen', 'august', 'dealer',
    'affect', 'church', 'author', 'debate', 'afford', 'circle', 'avenue', 'decade', 'afraid', 'client',
    'backed', 'decide', 'agency', 'closed', 'barely', 'defeat', 'agenda', 'closer', 'battle', 'defend',
    'almost', 'coffee', 'beauty', 'define', 'always', 'column', 'became', 'degree', 'amount', 'combat',
    'become', 'demand', 'animal', 'coming', 'before', 'depend', 'annual', 'common', 'behalf', 'deputy',
    'answer', 'comply', 'behind', 'desert', 'anyone', 'copper', 'belief', 'design', 'anyway', 'corner',
    'belong', 'desire', 'appeal', 'costly', 'beaker', 'detail', 'appear', 'county', 'better', 'detect',
    'beyond', 'budget', 'during', 'device', 'bishop', 'burden', 'easily', 'differ', 'border', 'bureau',
    'eating', 'dinner', 'bottle', 'button', 'editor', 'direct', 'bottom', 'camera', 'effect', 'doctor',
    'bought', 'cancer', 'effort', 'dollar', 'branch', 'cactus', 'eighth', 'domain', 'breath', 'carbon',
    'either', 'double', 'bridge', 'career', 'eleven', 'driven', 'bright', 'castle', 'emerge', 'driver',
    'ability', 'backing', 'cabinet', 'absence', 'balance', 'calibre', 'academy', 'banking', 'calling', 'account',
    'barrier', 'capable', 'accused', 'battery', 'capital', 'achieve', 'bearing', 'captain', 'acquire', 'beating',
    'caption', 'address', 'because', 'capture', 'advance', 'bedroom', 'careful', 'adverse', 'believe', 'carrier',
    'advised', 'beneath', 'caution', 'adviser', 'benefit', 'ceiling', 'against', 'besides', 'central', 'airline',
    'between', 'centric', 'airport', 'billion', 'century', 'alcohol', 'binding', 'certain', 'alleged', 'brother',
    'chamber', 'already', 'brought', 'channel', 'analyst', 'burning', 'chapter', 'ancient', 'dealing', 'charity',
    'another', 'decided', 'charlie', 'anxiety', 'decline', 'charter', 'anxious', 'default', 'checked', 'anybody',
    'defence', 'chicken', 'applied', 'deficit', 'chronic', 'arrange', 'deliver', 'circuit', 'arrival', 'density',
    'classes', 'article', 'deposit', 'classic', 'assault', 'desktop', 'climate', 'assumed', 'despite', 'closing',
    'assured', 'destroy', 'closure', 'attempt', 'develop', 'clothes', 'attract', 'devoted', 'collect', 'auction',
    'diamond', 'college', 'average', 'digital', 'combine', 'eastern', 'discuss', 'comfort', 'economy', 'disease',
    'command', 'edition', 'display', 'comment', 'elderly', 'dispute', 'compact', 'element', 'distant', 'company',
    'engaged', 'diverse', 'compare', 'enhance', 'divided', 'compete', 'essence', 'drawing', 'complex', 'evening',
    'driving', 'concept', 'evident', 'dynamic', 'concern', 'exactly', 'factory', 'concert', 'examine', 'faculty',
    'conduct', 'example', 'failing', 'confirm', 'excited', 'failure', 'connect', 'exclude', 'fashion', 'consent',
    'exhibit', 'feature', 'consist', 'expense', 'federal', 'contact', 'explain', 'feeling', 'contain', 'explore',
    'fiction', 'content', 'express', 'fifteen', 'contest', 'extreme', 'filling', 'context', 'gallery', 'finance',
    'control', 'gateway', 'finding', 'convert', 'general', 'fishing', 'correct', 'genetic', 'fitness', 'council',
    'genuine', 'foreign', 'counsel', 'gigabit', 'forever', 'counter', 'greater', 'formula', 'country', 'hanging',
    'fortune', 'crucial', 'heading', 'forward', 'crystal', 'healthy', 'founder', 'culture', 'hearing', 'freedom',
    'current', 'heavily', 'further', 'cutting', 'helpful', 'illegal', 'jointly', 'helping', 'illness', 'journal',
    'herself', 'imagine', 'journey', 'highway', 'imaging', 'justice', 'himself', 'improve', 'justify', 'history',
    'include', 'keeping', 'holding', 'initial', 'killing', 'holiday', 'inquiry', 'kingdom', 'housing', 'insight',
    'kitchen', 'however', 'install', 'knowing', 'hundred', 'instant', 'machine', 'husband', 'instead', 'manager',
    'landing', 'intense', 'married', 'largely', 'interim', 'massive', 'lasting', 'involve', 'maximum', 'leading',
    'natural', 'meaning', 'learned', 'neither', 'measure', 'leisure', 'nervous', 'medical', 'liberal', 'network',
    'meeting', 'liberty', 'neutral', 'mention', 'library', 'notable', 'message', 'license', 'nothing', 'million',
    'limited', 'nowhere', 'mineral', 'listing', 'nuclear', 'minimal', 'logical', 'nursing', 'minimum', 'loyalty',
    'pacific', 'missing', 'obvious', 'package', 'mission', 'offence', 'painted', 'mistake', 'officer', 'parking',
    'mixture', 'ongoing', 'partial', 'monitor', 'opening', 'partner', 'monthly', 'operate', 'passage', 'morning',
    'opinion', 'passing', 'musical', 'optical', 'passion', 'mystery', 'organic', 'passive', 'portion', 'outcome',
    'patient', 'poverty', 'outdoor', 'pattern', 'precise', 'outlook', 'payable', 'predict', 'outside', 'payment',
    'premier', 'overall', 'penalty', 'premium', 'proudly', 'pending', 'prepare', 'project', 'pension', 'present',
    'promise', 'pealing', 'prevent', 'promote', 'perfect', 'primary', 'protect', 'perform', 'printer', 'protein',
    'perhaps', 'privacy', 'protest', 'phoenix', 'private', 'provide', 'picking', 'problem', 'publish', 'picture',
    'proceed', 'purpose', 'pioneer', 'process', 'pushing', 'plastic', 'produce', 'qualify', 'pointed', 'product',
    'quality', 'popular', 'profile', 'quarter', 'section', 'success', 'radical', 'segment', 'suggest', 'railway',
    'serious', 'summary', 'readily', 'service', 'support', 'reading', 'serving', 'suppose', 'reality', 'session',
    'supreme', 'realise', 'setting', 'surface', 'receipt', 'seventh', 'surgery', 'receive', 'several', 'surplus',
    'recover', 'shortly', 'survive', 'reflect', 'showing', 'suspect', 'regular', 'silence', 'sustain', 'related',
    'silicon', 'teacher', 'release', 'similar', 'telecom', 'remains', 'sitting', 'telling', 'removal', 'sixteen',
    'tension', 'removed', 'skilled', 'theatre', 'replace', 'smoking', 'therapy', 'request', 'society', 'thereby',
    'require', 'somehow', 'thought', 'reserve', 'someone', 'through', 'resolve', 'speaker', 'tonight', 'respect',
    'special', 'totally', 'respond', 'species', 'touched', 'restore', 'sponsor', 'towards', 'retired', 'station',
    'traffic', 'revenue', 'storage', 'trouble', 'reverse', 'strange', 'turning', 'rollout', 'stretch', 'typical',
    'routine', 'student', 'uniform', 'running', 'studied', 'unknown', 'satisfy', 'subject', 'unusual', 'science',
    'succeed', 'upgrade', 'walking', 'whether', 'upscale', 'wanting', 'willing', 'utility', 'warning', 'winning',
    'variety', 'warrant', 'without', 'various', 'wearing', 'witness', 'vehicle', 'weather', 'working', 'venture',
    'webcast', 'writing', 'version', 'website', 'written', 'veteran', 'wedding', 'western', 'victory', 'weekend',
    'whereas', 'viewing', 'welcome', 'whereby', 'village', 'welfare', 'virtual', 'violent', 'visible', 'waiting',
  ],

  // REBUS — an image (put files in assets/rebus/) plus the accepted answers.
  // You can also use { text: 'COMME   RCIAL', answers: [...] } to render text instead of an image.
  // 351 picture rebuses from puzzleaday.wordpress.com
  rebus: [
    { image: 'assets/rebus/001.png', answers: ['commercial break'] },
    { image: 'assets/rebus/002.png', answers: ['the long and short of it'] },
    { image: 'assets/rebus/003.png', answers: ['extended family'] },
    { image: 'assets/rebus/004.png', answers: ['fooling around'] },
    { image: 'assets/rebus/005.png', answers: ['hell bent on winning'] },
    { image: 'assets/rebus/006.png', answers: ['checkout counter'] },
    { image: 'assets/rebus/007.png', answers: ['a big fish in a small pond'] },
    { image: 'assets/rebus/008.png', answers: ['antelope'] },
    { image: 'assets/rebus/009.png', answers: ['rule with an iron fist'] },
    { image: 'assets/rebus/010.png', answers: ['what goes up must come down'] },
    { image: 'assets/rebus/011.png', answers: ['no excuse for it'] },
    { image: 'assets/rebus/012.png', answers: ['moving in the right circles'] },
    { image: 'assets/rebus/013.png', answers: ['blood is thicker than water'] },
    { image: 'assets/rebus/014.png', answers: ['to be on cloud nine'] },
    { image: 'assets/rebus/015.png', answers: ['line up in alphabetical order'] },
    { image: 'assets/rebus/016.png', answers: ['midnight'] },
    { image: 'assets/rebus/017.png', answers: ['bluetooth'] },
    { image: 'assets/rebus/018.png', answers: ['bent out of shape'] },
    { image: 'assets/rebus/019.png', answers: ['a touching moment'] },
    { image: 'assets/rebus/020.png', answers: ['peninsula'] },
    { image: 'assets/rebus/021.png', answers: ['friends in high places'] },
    { image: 'assets/rebus/022.png', answers: ['bottomless pit'] },
    { image: 'assets/rebus/023.png', answers: ['nothing is black and white'] },
    { image: 'assets/rebus/024.png', answers: ['bald eagle'] },
    { image: 'assets/rebus/025.png', answers: ['the lesser of two evils'] },
    { image: 'assets/rebus/026.png', answers: ['stay in tune'] },
    { image: 'assets/rebus/027.png', answers: ['hijacking'] },
    { image: 'assets/rebus/028.png', answers: ['headquarters'] },
    { image: 'assets/rebus/029.png', answers: ['dark circles under your eyes'] },
    { image: 'assets/rebus/030.png', answers: ['lie in wait'] },
    { image: 'assets/rebus/031.png', answers: ["season's greetings"] },
    { image: 'assets/rebus/032.png', answers: ['get off on the wrong foot'] },
    { image: 'assets/rebus/033.png', answers: ['the devil is in the details'] },
    { image: 'assets/rebus/034.jpg', answers: ['disappearing act'] },
    { image: 'assets/rebus/035.jpg', answers: ['he came out of nowhere'] },
    { image: 'assets/rebus/036.jpg', answers: ['catastrophe'] },
    { image: 'assets/rebus/037.png', answers: ['misunderstood'] },
    { image: 'assets/rebus/038.png', answers: ['distant relative'] },
    { image: 'assets/rebus/039.png', answers: ['hiking in the woods'] },
    { image: 'assets/rebus/040.png', answers: ['left for dead'] },
    { image: 'assets/rebus/041.png', answers: ['a grave mistake'] },
    { image: 'assets/rebus/042.png', answers: ['mixed feelings'] },
    { image: 'assets/rebus/043.png', answers: ['hallucinate'] },
    { image: 'assets/rebus/044.png', answers: ['pinky swear'] },
    { image: 'assets/rebus/045.jpg', answers: ['surprise party'] },
    { image: 'assets/rebus/046.jpg', answers: ['back to school'] },
    { image: 'assets/rebus/047.png', answers: ['left on read'] },
    { image: 'assets/rebus/048.jpg', answers: ['go into hiding'] },
    { image: 'assets/rebus/049.png', answers: ['getting back on track'] },
    { image: 'assets/rebus/050.png', answers: ['short and sweet'] },
    { image: 'assets/rebus/051.png', answers: ['a misunderstanding between friends'] },
    { image: 'assets/rebus/052.png', answers: ['a round of drinks'] },
    { image: 'assets/rebus/053.png', answers: ['hand in hand'] },
    { image: 'assets/rebus/054.png', answers: ["it is a small world after all", "it's a small world after all"] },
    { image: 'assets/rebus/055.png', answers: ['engineer'] },
    { image: 'assets/rebus/056.png', answers: ['apple of my eye'] },
    { image: 'assets/rebus/057.png', answers: ['it is the thought that counts'] },
    { image: 'assets/rebus/058.jpg', answers: ['harmony'] },
    { image: 'assets/rebus/059.png', answers: ['noel'] },
    { image: 'assets/rebus/060.png', answers: ['kaitlyn'] },
    { image: 'assets/rebus/061.png', answers: ['goatee'] },
    { image: 'assets/rebus/062.png', answers: ['smarten up'] },
    { image: 'assets/rebus/063.png', answers: ['the root of all evil'] },
    { image: 'assets/rebus/064.png', answers: ['central park'] },
    { image: 'assets/rebus/065.png', answers: ['step sister'] },
    { image: 'assets/rebus/066.png', answers: ['right on cue'] },
    { image: 'assets/rebus/067.jpg', answers: ['but on second thought'] },
    { image: 'assets/rebus/068.jpg', answers: ['highly likely'] },
    { image: 'assets/rebus/069.jpg', answers: ['the jackson 5'] },
    { image: 'assets/rebus/070.jpg', answers: ['almost famous'] },
    { image: 'assets/rebus/071.jpg', answers: ['brownie points'] },
    { image: 'assets/rebus/072.jpg', answers: ['mixed signals'] },
    { image: 'assets/rebus/073.png', answers: ['pisces'] },
    { image: 'assets/rebus/074.png', answers: ['centre of attention'] },
    { image: 'assets/rebus/075.png', answers: ['pikachu'] },
    { image: 'assets/rebus/076.png', answers: ['too little, too late'] },
    { image: 'assets/rebus/077.png', answers: ['ready or not'] },
    { image: 'assets/rebus/078.png', answers: ['light year'] },
    { image: 'assets/rebus/079.png', answers: ['half hearted'] },
    { image: 'assets/rebus/080.png', answers: ['lowercase'] },
    { image: 'assets/rebus/081.png', answers: ['up to date'] },
    { image: 'assets/rebus/082.jpg', answers: ['happy hour'] },
    { image: 'assets/rebus/083.jpg', answers: ['small price to pay'] },
    { image: 'assets/rebus/084.jpg', answers: ['power in numbers'] },
    { image: 'assets/rebus/085.png', answers: ['act out of character'] },
    { image: 'assets/rebus/086.png', answers: ['all messed up'] },
    { image: 'assets/rebus/087.png', answers: ['miracle on 34th street'] },
    { image: 'assets/rebus/088.png', answers: ['life after death'] },
    { image: 'assets/rebus/089.png', answers: ['mayonnaise'] },
    { image: 'assets/rebus/090.png', answers: ['karaoke'] },
    { image: 'assets/rebus/091.png', answers: ['canine'] },
    { image: 'assets/rebus/092.png', answers: ['chicken out'] },
    { image: 'assets/rebus/093.png', answers: ['piece of pie'] },
    { image: 'assets/rebus/094.png', answers: ['wise guy'] },
    { image: 'assets/rebus/095.png', answers: ['politely decline'] },
    { image: 'assets/rebus/096.png', answers: ['drinks are on me'] },
    { image: 'assets/rebus/097.png', answers: ['terminal'] },
    { image: 'assets/rebus/098.png', answers: ['not the faintest idea'] },
    { image: 'assets/rebus/099.png', answers: ['summer'] },
    { image: 'assets/rebus/100.png', answers: ['wait on hand and foot'] },
    { image: 'assets/rebus/101.png', answers: ['missing the point'] },
    { image: 'assets/rebus/102.png', answers: ['getting into it'] },
    { image: 'assets/rebus/103.png', answers: ['light at the end of the tunnel'] },
    { image: 'assets/rebus/104.png', answers: ['breaking bad'] },
    { image: 'assets/rebus/105.png', answers: ['little britain'] },
    { image: 'assets/rebus/106.png', answers: ['two and a half men'] },
    { image: 'assets/rebus/107.png', answers: ['apple cider'] },
    { image: 'assets/rebus/108.png', answers: ['extrovert'] },
    { image: 'assets/rebus/109.png', answers: ['nice guys finish last'] },
    { image: 'assets/rebus/110.png', answers: ['maine'] },
    { image: 'assets/rebus/111.png', answers: ['tennessee'] },
    { image: 'assets/rebus/112.png', answers: ['ohio'] },
    { image: 'assets/rebus/113.jpg', answers: ['down to earth'] },
    { image: 'assets/rebus/114.jpg', answers: ['taxable income'] },
    { image: 'assets/rebus/115.jpg', answers: ['attorney general'] },
    { image: 'assets/rebus/116.png', answers: ['copycat'] },
    { image: 'assets/rebus/117.png', answers: ['no pun intended'] },
    { image: 'assets/rebus/118.png', answers: ['black eyed peas'] },
    { image: 'assets/rebus/119.jpg', answers: ['two thumbs up'] },
    { image: 'assets/rebus/120.jpg', answers: ['a fall from grace'] },
    { image: 'assets/rebus/121.jpg', answers: ['generation gap'] },
    { image: 'assets/rebus/122.png', answers: ['one step forward, two steps back'] },
    { image: 'assets/rebus/123.png', answers: ['giant panda'] },
    { image: 'assets/rebus/124.png', answers: ['lay it on thick'] },
    { image: 'assets/rebus/125.png', answers: ['history repeats itself'] },
    { image: 'assets/rebus/126.png', answers: ['going in circles'] },
    { image: 'assets/rebus/127.png', answers: ['see in the dark'] },
    { image: 'assets/rebus/128.png', answers: ['too funny for words'] },
    { image: 'assets/rebus/129.png', answers: ['a cut above the rest'] },
    { image: 'assets/rebus/130.png', answers: ['seafood'] },
    { image: 'assets/rebus/131.png', answers: ['go down in history'] },
    { image: 'assets/rebus/132.png', answers: ['moral support'] },
    { image: 'assets/rebus/133.png', answers: ['cake mix'] },
    { image: 'assets/rebus/134.png', answers: ['time is on our side'] },
    { image: 'assets/rebus/135.png', answers: ['come full circle'] },
    { image: 'assets/rebus/136.png', answers: ['high income bracket'] },
    { image: 'assets/rebus/137.png', answers: ['free for all'] },
    { image: 'assets/rebus/138.png', answers: ['no escape'] },
    { image: 'assets/rebus/139.png', answers: ['reverse psychology'] },
    { image: 'assets/rebus/140.png', answers: ['space invaders'] },
    { image: 'assets/rebus/141.png', answers: ['keep in touch'] },
    { image: 'assets/rebus/142.png', answers: ['you are in trouble'] },
    { image: 'assets/rebus/143.png', answers: ['ping pong'] },
    { image: 'assets/rebus/144.png', answers: ['first and foremost'] },
    { image: 'assets/rebus/145.jpg', answers: ['one foot in the door'] },
    { image: 'assets/rebus/146.jpg', answers: ['life in the public eye'] },
    { image: 'assets/rebus/147.jpg', answers: ['more often than not'] },
    { image: 'assets/rebus/148.png', answers: ['head in the sand'] },
    { image: 'assets/rebus/149.png', answers: ['less is more'] },
    { image: 'assets/rebus/150.png', answers: ['decide'] },
    { image: 'assets/rebus/151.png', answers: ['searching high and low'] },
    { image: 'assets/rebus/152.png', answers: ['a sight for sore eyes'] },
    { image: 'assets/rebus/153.png', answers: ['at large'] },
    { image: 'assets/rebus/154.png', answers: ['condescending'] },
    { image: 'assets/rebus/155.png', answers: ['just around the corner'] },
    { image: 'assets/rebus/156.png', answers: ['red in the face'] },
    { image: 'assets/rebus/157.jpg', answers: ['third time is a charm'] },
    { image: 'assets/rebus/158.png', answers: ['three blind mice'] },
    { image: 'assets/rebus/159.png', answers: ['exercises'] },
    { image: 'assets/rebus/160.png', answers: ['the joke is on you'] },
    { image: 'assets/rebus/161.png', answers: ['pardon my french'] },
    { image: 'assets/rebus/162.jpg', answers: ['water'] },
    { image: 'assets/rebus/163.jpg', answers: ['thunderstorm'] },
    { image: 'assets/rebus/164.png', answers: ['once in a blue moon'] },
    { image: 'assets/rebus/165.png', answers: ['one thing after another'] },
    { image: 'assets/rebus/166.png', answers: ['absentee'] },
    { image: 'assets/rebus/167.png', answers: ['all over the place'] },
    { image: 'assets/rebus/168.png', answers: ['short end of the stick'] },
    { image: 'assets/rebus/169.png', answers: ['serial killers'] },
    { image: 'assets/rebus/170.png', answers: ['good afternoon'] },
    { image: 'assets/rebus/171.png', answers: ['ready for action'] },
    { image: 'assets/rebus/172.png', answers: ['not a big deal'] },
    { image: 'assets/rebus/173.png', answers: ['laughing gas'] },
    { image: 'assets/rebus/174.png', answers: ['blind faith'] },
    { image: 'assets/rebus/175.png', answers: ['last but not least'] },
    { image: 'assets/rebus/176.png', answers: ['neon signs'] },
    { image: 'assets/rebus/177.png', answers: ['a drop in the ocean'] },
    { image: 'assets/rebus/178.png', answers: ['politically incorrect'] },
    { image: 'assets/rebus/179.png', answers: ['end up behind bars'] },
    { image: 'assets/rebus/180.png', answers: ['listen to your gut'] },
    { image: 'assets/rebus/181.png', answers: ['tall dark and handsome'] },
    { image: 'assets/rebus/182.png', answers: ['madison square garden'] },
    { image: 'assets/rebus/183.png', answers: ['set in stone'] },
    { image: 'assets/rebus/184.png', answers: ['short circuit'] },
    { image: 'assets/rebus/185.png', answers: ['beauty is in the eye of the beholder'] },
    { image: 'assets/rebus/186.png', answers: ['no one to blame'] },
    { image: 'assets/rebus/187.png', answers: ['land on all fours'] },
    { image: 'assets/rebus/188.png', answers: ['an eye for an eye'] },
    { image: 'assets/rebus/189.png', answers: ['a blessing in disguise'] },
    { image: 'assets/rebus/190.png', answers: ['sideburns'] },
    { image: 'assets/rebus/191.png', answers: ['euphoria'] },
    { image: 'assets/rebus/192.png', answers: ['partly cloudy'] },
    { image: 'assets/rebus/193.png', answers: ['capital punishment'] },
    { image: 'assets/rebus/194.png', answers: ['parting of the red sea'] },
    { image: 'assets/rebus/195.png', answers: ['no end in sight'] },
    { image: 'assets/rebus/196.jpg', answers: ['online influencer'] },
    { image: 'assets/rebus/197.png', answers: ['bundle of nerves'] },
    { image: 'assets/rebus/198.png', answers: ['no pain, no gain'] },
    { image: 'assets/rebus/199.png', answers: ['unfinished business'] },
    { image: 'assets/rebus/200.png', answers: ['i told you so'] },
    { image: 'assets/rebus/201.png', answers: ['bad intentions'] },
    { image: 'assets/rebus/202.png', answers: ['step up to the plate'] },
    { image: 'assets/rebus/203.png', answers: ['a splitting headache'] },
    { image: 'assets/rebus/204.png', answers: ['life insurance'] },
    { image: 'assets/rebus/205.png', answers: ['stand up comedy'] },
    { image: 'assets/rebus/206.png', answers: ['through thick and thin'] },
    { image: 'assets/rebus/207.png', answers: ['felonies'] },
    { image: 'assets/rebus/208.png', answers: ['excellency'] },
    { image: 'assets/rebus/209.png', answers: ['the odds are against it'] },
    { image: 'assets/rebus/210.png', answers: ['doctor dolittle'] },
    { image: 'assets/rebus/211.png', answers: ['back to basics'] },
    { image: 'assets/rebus/212.png', answers: ['at rock bottom'] },
    { image: 'assets/rebus/213.png', answers: ['no ifs, ands, or buts'] },
    { image: 'assets/rebus/214.jpg', answers: ['partial custody'] },
    { image: 'assets/rebus/215.png', answers: ['throw in the towel'] },
    { image: 'assets/rebus/216.png', answers: ['turn a blind eye'] },
    { image: 'assets/rebus/217.png', answers: ['you complete me'] },
    { image: 'assets/rebus/218.png', answers: ['period in history'] },
    { image: 'assets/rebus/219.png', answers: ['foul language'] },
    { image: 'assets/rebus/220.png', answers: ['a little under the weather'] },
    { image: 'assets/rebus/221.png', answers: ['electric blanket'] },
    { image: 'assets/rebus/222.png', answers: ['seahorse'] },
    { image: 'assets/rebus/223.png', answers: ['bend over backwards'] },
    { image: 'assets/rebus/224.png', answers: ['nightmare before christmas'] },
    { image: 'assets/rebus/225.png', answers: ['tennis shoes'] },
    { image: 'assets/rebus/226.png', answers: ['safety in numbers'] },
    { image: 'assets/rebus/227.png', answers: ['sunny side up'] },
    { image: 'assets/rebus/228.png', answers: ['elongate'] },
    { image: 'assets/rebus/229.png', answers: ["'a' for effort"] },
    { image: 'assets/rebus/230.png', answers: ['adding insult to injury'] },
    { image: 'assets/rebus/231.png', answers: ['lesser of two evils'] },
    { image: 'assets/rebus/232.png', answers: ['raining cats and dogs'] },
    { image: 'assets/rebus/233.png', answers: ['missing link'] },
    { image: 'assets/rebus/234.png', answers: ['breaking news'] },
    { image: 'assets/rebus/235.png', answers: ['united states of america'] },
    { image: 'assets/rebus/236.png', answers: ['six feet underground'] },
    { image: 'assets/rebus/237.png', answers: ['two peas in a pod'] },
    { image: 'assets/rebus/238.png', answers: ['arctic circle'] },
    { image: 'assets/rebus/239.png', answers: ['the full monty'] },
    { image: 'assets/rebus/240.png', answers: ['negative feedback'] },
    { image: 'assets/rebus/241.png', answers: ["that's beside the point"] },
    { image: 'assets/rebus/242.png', answers: ["writer's block"] },
    { image: 'assets/rebus/243.png', answers: ['an inside job'] },
    { image: 'assets/rebus/244.png', answers: ['half price'] },
    { image: 'assets/rebus/245.png', answers: ['summary'] },
    { image: 'assets/rebus/246.png', answers: ['argon'] },
    { image: 'assets/rebus/247.png', answers: ['painless operation'] },
    { image: 'assets/rebus/248.png', answers: ['one in a million'] },
    { image: 'assets/rebus/249.png', answers: ['long time no see'] },
    { image: 'assets/rebus/250.png', answers: ['three strikes and you are out'] },
    { image: 'assets/rebus/251.jpg', answers: ['high and mighty'] },
    { image: 'assets/rebus/252.jpg', answers: ['ding dong'] },
    { image: 'assets/rebus/253.png', answers: ['repeat after me'] },
    { image: 'assets/rebus/254.png', answers: ['once upon a time'] },
    { image: 'assets/rebus/255.png', answers: ['big fuss over nothing'] },
    { image: 'assets/rebus/256.jpg', answers: ['gross injustice'] },
    { image: 'assets/rebus/257.png', answers: ['tea for two'] },
    { image: 'assets/rebus/258.png', answers: ['positive thinking'] },
    { image: 'assets/rebus/259.png', answers: ['mixing business with pleasure'] },
    { image: 'assets/rebus/260.png', answers: ['things are getting out of hand'] },
    { image: 'assets/rebus/261.png', answers: ['fingers crossed'] },
    { image: 'assets/rebus/262.png', answers: ['free-for-all'] },
    { image: 'assets/rebus/263.jpg', answers: ['eye of the storm'] },
    { image: 'assets/rebus/264.png', answers: ['out on a limb'] },
    { image: 'assets/rebus/265.png', answers: ['sign on the dotted line'] },
    { image: 'assets/rebus/266.png', answers: ['from top to bottom'] },
    { image: 'assets/rebus/267.png', answers: ["it's the thought that counts"] },
    { image: 'assets/rebus/268.png', answers: ['midlife crisis'] },
    { image: 'assets/rebus/269.png', answers: ['upset stomach'] },
    { image: 'assets/rebus/270.png', answers: ['bucket list'] },
    { image: 'assets/rebus/271.png', answers: ['living it up'] },
    { image: 'assets/rebus/272.png', answers: ['up to no good'] },
    { image: 'assets/rebus/273.png', answers: ['son of a gun'] },
    { image: 'assets/rebus/274.png', answers: ['line up in single file'] },
    { image: 'assets/rebus/275.png', answers: ['pace back and forth'] },
    { image: 'assets/rebus/276.png', answers: ['win with ease'] },
    { image: 'assets/rebus/277.png', answers: ['in reverse order'] },
    { image: 'assets/rebus/278.png', answers: ['prime ribs'] },
    { image: 'assets/rebus/279.png', answers: ['at long last'] },
    { image: 'assets/rebus/280.png', answers: ['the start of something big'] },
    { image: 'assets/rebus/281.png', answers: ['you are under arrest'] },
    { image: 'assets/rebus/282.png', answers: ['anyone'] },
    { image: 'assets/rebus/283.png', answers: ['foreigner'] },
    { image: 'assets/rebus/284.png', answers: ['foreign language'] },
    { image: 'assets/rebus/285.png', answers: ['full of baloney'] },
    { image: 'assets/rebus/286.png', answers: ['for once in my life'] },
    { image: 'assets/rebus/287.png', answers: ['the middle of nowhere'] },
    { image: 'assets/rebus/288.png', answers: ['made in china'] },
    { image: 'assets/rebus/289.png', answers: ['eiffel tower'] },
    { image: 'assets/rebus/290.png', answers: ['mixed emotions'] },
    { image: 'assets/rebus/291.png', answers: ['no two ways about it'] },
    { image: 'assets/rebus/292.png', answers: ['bermuda triangle'] },
    { image: 'assets/rebus/293.png', answers: ['receding hairline'] },
    { image: 'assets/rebus/294.png', answers: ['ambiguous'] },
    { image: 'assets/rebus/295.png', answers: ['everything but the kitchen sink'] },
    { image: 'assets/rebus/296.jpg', answers: ['three degrees below zero'] },
    { image: 'assets/rebus/297.jpg', answers: ["he's beside himself"] },
    { image: 'assets/rebus/298.jpg', answers: ["two wrongs don't make a right"] },
    { image: 'assets/rebus/299.jpg', answers: ['enemy within'] },
    { image: 'assets/rebus/300.png', answers: ['go forth and multiply'] },
    { image: 'assets/rebus/301.png', answers: ['south of the border'] },
    { image: 'assets/rebus/302.png', answers: ['short notice'] },
    { image: 'assets/rebus/303.png', answers: ['boys are back in town'] },
    { image: 'assets/rebus/304.png', answers: ['above all else'] },
    { image: 'assets/rebus/305.png', answers: ['nuclear fusion'] },
    { image: 'assets/rebus/306.png', answers: ['summit'] },
    { image: 'assets/rebus/307.png', answers: ['downright stupid'] },
    { image: 'assets/rebus/308.png', answers: ['close quarters'] },
    { image: 'assets/rebus/309.png', answers: ['you will never hear the end of it'] },
    { image: 'assets/rebus/310.png', answers: ['a bad spell of weather'] },
    { image: 'assets/rebus/311.png', answers: ['there are always two sides to every story'] },
    { image: 'assets/rebus/312.jpg', answers: ['i before e except after c'] },
    { image: 'assets/rebus/313.png', answers: ['not a day goes by'] },
    { image: 'assets/rebus/314.png', answers: ['mixed vegetables'] },
    { image: 'assets/rebus/315.jpg', answers: ['neither here nor there'] },
    { image: 'assets/rebus/316.jpg', answers: ['pay through the nose'] },
    { image: 'assets/rebus/317.png', answers: ['turn the place upside down'] },
    { image: 'assets/rebus/318.png', answers: ['men out of work'] },
    { image: 'assets/rebus/319.png', answers: ['time is on my side'] },
    { image: 'assets/rebus/320.png', answers: ['romeo and juliet'] },
    { image: 'assets/rebus/321.png', answers: ['the addams family'] },
    { image: 'assets/rebus/322.png', answers: ['monsters, inc'] },
    { image: 'assets/rebus/323.png', answers: ['hook, line and sinker'] },
    { image: 'assets/rebus/324.png', answers: ['a turn for the worse'] },
    { image: 'assets/rebus/325.png', answers: ['go up in smoke'] },
    { image: 'assets/rebus/326.png', answers: ['catch off guard'] },
    { image: 'assets/rebus/327.png', answers: ['dr. dolittle'] },
    { image: 'assets/rebus/328.png', answers: ['no one is perfect'] },
    { image: 'assets/rebus/329.jpg', answers: ['red herring'] },
    { image: 'assets/rebus/330.jpg', answers: ['love is blind'] },
    { image: 'assets/rebus/331.png', answers: ['eleanor roosevelt'] },
    { image: 'assets/rebus/332.png', answers: ['a brief history of time'] },
    { image: 'assets/rebus/333.jpg', answers: ["can't see the wood for the trees"] },
    { image: 'assets/rebus/334.png', answers: ['hiding in plain sight'] },
    { image: 'assets/rebus/335.png', answers: ['double or nothing'] },
    { image: 'assets/rebus/336.png', answers: ['foregone conclusion'] },
    { image: 'assets/rebus/337.png', answers: ['onion dip'] },
    { image: 'assets/rebus/338.png', answers: ['bloodshot eyes'] },
    { image: 'assets/rebus/339.png', answers: ['tutankhamun'] },
    { image: 'assets/rebus/340.jpg', answers: ['no one understands'] },
    { image: 'assets/rebus/341.png', answers: ['eye shadow'] },
    { image: 'assets/rebus/342.png', answers: ['ice creams'] },
    { image: 'assets/rebus/343.jpg', answers: ['failure is not an option'] },
    { image: 'assets/rebus/344.png', answers: ['one of two ways', 'one way or another'] },
    { image: 'assets/rebus/345.png', answers: ['search high and low'] },
    { image: 'assets/rebus/346.png', answers: ['an outside chance'] },
    { image: 'assets/rebus/347.png', answers: ['excuse me'] },
    { image: 'assets/rebus/348.png', answers: ['crossbow'] },
    { image: 'assets/rebus/349.png', answers: ["i'll be there in a minute"] },
    { image: 'assets/rebus/350.jpg', answers: ['multitasking'] },
    { image: 'assets/rebus/351.png', answers: ['cockpit'] },
  ],

  // FEUD — prompts everyone answers. Ties play another round with a new prompt.
  // 100 prompts. `same` lists answers that count as each other (e.g. couch = sofa) on top of the usual loose matching.
  feud: [
    { q: "Name something you'd find on a nightstand", same: [["lamp", "light"], ["phone", "charger"], ["water", "glass of water"]] }, // Around the house
    { q: "Name something people lose around the house", same: [["keys"], ["phone"], ["remote", "tv remote"]] }, // Around the house
    { q: "Name something you do right before bed", same: [["brush teeth"], ["scroll phone", "phone"], ["shower"]] }, // Around the house
    { q: "Name something you do as soon as you wake up", same: [["check phone", "phone"], ["pee", "bathroom"], ["brush teeth"]] }, // Around the house
    { q: "Name a chore people hate doing", same: [["dishes"], ["laundry"], ["cleaning the bathroom", "toilet"]] }, // Around the house
    { q: "Name a piece of furniture", same: [["couch", "sofa"], ["chair"], ["table"]] }, // Around the house
    { q: "Name something you keep in the freezer", same: [["ice", "ice cubes"], ["ice cream"], ["meat"]] }, // Around the house
    { q: "Name something you plug in every day", same: [["phone", "charger"], ["laptop", "computer"], ["toaster"]] }, // Around the house
    { q: "Name a reason you'd wake up in the middle of the night", same: [["pee", "bathroom"], ["nightmare", "bad dream"], ["noise"]] }, // Around the house
    { q: "Name something in the kitchen that can hurt you", same: [["knife"], ["stove", "oven"], ["blender"]] }, // Around the house
    { q: "Name a kitchen appliance", same: [["fridge", "refrigerator"], ["microwave"], ["oven", "stove"]] }, // Around the house
    { q: "Name something you'd borrow from a neighbor", same: [["sugar"], ["eggs", "egg"], ["tools", "ladder"]] }, // Around the house
    { q: "Name something you'd grab if your house were on fire", same: [["phone"], ["pet", "dog", "cat"], ["wallet"]] }, // Around the house
    { q: "Name something that wakes you up in the morning", same: [["alarm", "phone"], ["sun", "sunlight"], ["pet", "dog", "cat"]] }, // Around the house
    { q: "Name something people put in their coffee", same: [["milk", "cream", "creamer"], ["sugar"], ["ice"]] }, // Food & drink
    { q: "Name a popular pizza topping", same: [["pepperoni"], ["cheese"], ["mushrooms", "mushroom"]] }, // Food & drink
    { q: "Name something you dip in ketchup", same: [["fries", "french fries"], ["chicken nuggets", "nuggets"], ["hot dog"]] }, // Food & drink
    { q: "Name something you eat with chopsticks", same: [["sushi"], ["noodles", "ramen"], ["rice"]] }, // Food & drink
    { q: "Name something you eat with your hands", same: [["pizza"], ["burger", "hamburger"], ["wings", "chicken wings"]] }, // Food & drink
    { q: "Name something you put on a burger", same: [["cheese"], ["lettuce"], ["ketchup"]] }, // Food & drink
    { q: "Name something people eat at the movies", same: [["popcorn"], ["candy"], ["nachos"]] }, // Food & drink
    { q: "Name something people eat when they're sick", same: [["soup", "chicken soup"], ["porridge", "congee", "juk"], ["crackers"]] }, // Food & drink
    { q: "Name something people eat for breakfast", same: [["eggs", "egg"], ["cereal"], ["pancakes", "pancake"]] }, // Food & drink
    { q: "Name something you'd put on toast", same: [["butter"], ["jam", "jelly"], ["avocado"]] }, // Food & drink
    { q: "Name a food that makes your breath stink", same: [["garlic"], ["onion", "onions"], ["fish", "tuna"]] }, // Food & drink
    { q: "Name a food that makes you fart", same: [["beans"], ["dairy", "milk", "cheese"], ["broccoli"]] }, // Food & drink
    { q: "Name a food that's messy to eat", same: [["wings", "chicken wings"], ["ribs"], ["tacos", "taco"]] }, // Food & drink
    { q: "Name a fast food chain", same: [["mcdonalds", "mcdonald's"], ["burger king"], ["wendys", "wendy's"]] }, // Food & drink
    { q: "Name a liquor that gives people the worst hangover", same: [["tequila"], ["vodka"], ["whiskey"]] }, // Food & drink
    { q: "Name a soda", same: [["coke", "coca-cola", "coca cola"], ["sprite"], ["pepsi"]] }, // Food & drink
    { q: "Name a body part people get pierced", same: [["ear", "ears"], ["nose"], ["belly button", "navel"]] }, // Body
    { q: "Name a body part that itches", same: [["back"], ["head", "scalp"], ["nose"]] }, // Body
    { q: "Name a body part you have two of", same: [["eyes", "eye"], ["hands", "hand"], ["ears", "ear"]] }, // Body
    { q: "Name a body part that hurts once you turn 30", same: [["back"], ["knee", "knees"], ["neck"]] }, // Body
    { q: "Name a body part people are ticklish on", same: [["feet", "foot"], ["armpit", "armpits"], ["stomach", "belly"]] }, // Body
    { q: "Name something that comes out of your body", same: [["poop", "shit"], ["pee", "urine"], ["blood"]] }, // Body
    { q: "Name somewhere on the body that gets sweaty", same: [["armpits", "armpit", "pits"], ["back"], ["balls", "crotch"]] }, // Body
    { q: "Name something people do to look more attractive", same: [["makeup"], ["work out", "gym", "exercise"], ["hair", "haircut"]] }, // Body
    { q: "Name a body part people get cosmetic work on", same: [["nose"], ["boobs", "breasts"], ["lips"]] }, // Body
    { q: "Name a noise your body makes", same: [["fart"], ["burp"], ["sneeze"]] }, // Body
    { q: "Name an excuse for calling out of work", same: [["sick"], ["family emergency"], ["doctor", "appointment"]] }, // Work & money
    { q: "Name an excuse for being late", same: [["traffic"], ["overslept", "alarm"], ["train", "subway"]] }, // Work & money
    { q: "Name something people do when they should be working", same: [["scroll phone", "phone", "social media"], ["online shopping", "shopping"], ["nap", "sleep"]] }, // Work & money
    { q: "Name something you'd find on an office desk", same: [["computer", "monitor", "laptop"], ["pen", "pens"], ["mug", "coffee"]] }, // Work & money
    { q: "Name something people say on every Zoom call", same: [["you're on mute", "mute"], ["can you hear me"], ["can you see my screen"]] }, // Work & money
    { q: "Name something people steal from work", same: [["pens", "pen"], ["snacks", "food"], ["toilet paper"]] }, // Work & money
    { q: "Name a big tech company", same: [["google"], ["apple"], ["meta", "facebook"]] }, // Work & money
    { q: "Name a reason people quit their job", same: [["bad boss", "boss"], ["money", "pay"], ["burnout", "stress"]] }, // Work & money
    { q: "Name something you'd buy first if you won the lottery", same: [["house"], ["car"], ["vacation", "trip"]] }, // Work & money
    { q: "Name something adults complain about paying", same: [["rent"], ["taxes"], ["bills", "utilities"]] }, // Work & money
    { q: "Name a job kids say they want when they grow up", same: [["doctor"], ["astronaut"], ["firefighter"]] }, // Work & money
    { q: "Name a profession people love to make jokes about", same: [["lawyer"], ["politician"], ["cop", "police"]] }, // Work & money
    { q: "Name a classic first date activity", same: [["dinner"], ["coffee"], ["drinks", "bar"]] }, // Dating & relationships
    { q: "Name something people lie about on a dating app", same: [["height"], ["age"], ["job"]] }, // Dating & relationships
    { q: "Name something you'd notice first about a person", same: [["eyes"], ["smile", "teeth"], ["height"]] }, // Dating & relationships
    { q: "Name a red flag on a first date", same: [["rude to waiter", "rude"], ["talks about ex", "ex"], ["late"]] }, // Dating & relationships
    { q: "Name something couples fight about", same: [["money"], ["chores", "dishes"], ["kids"]] }, // Dating & relationships
    { q: "Name a gift people give on Valentine's Day", same: [["flowers", "roses"], ["chocolate"], ["jewelry"]] }, // Dating & relationships
    { q: "Name a reason people break up", same: [["cheating"], ["distance", "long distance"], ["money"]] }, // Dating & relationships
    { q: "Name something people do after a breakup", same: [["cry"], ["drink"], ["haircut", "cut hair"]] }, // Dating & relationships
    { q: "Name something a partner does in bed that keeps you awake", same: [["snore", "snoring"], ["steal blanket", "hog blanket"], ["move", "toss and turn"]] }, // Dating & relationships
    { q: "Name something you'd hate to find in your partner's phone", same: [["nudes"], ["dating app", "tinder"], ["texts from ex", "ex"]] }, // Dating & relationships
    { q: "Name a place people have had sex besides the bed", same: [["car"], ["shower"], ["couch", "sofa"]] }, // Dating & relationships
    { q: "Name something people do to set the mood", same: [["music"], ["candles", "candle"], ["dim lights", "lights"]] }, // Dating & relationships
    { q: "Name a romantic city", same: [["paris"], ["venice"], ["rome"]] }, // Dating & relationships
    { q: "Name something your parents nag you about", same: [["marriage", "getting married"], ["kids", "grandkids"], ["job", "career"]] }, // Family & life
    { q: "Name something parents tell their kids not to do", same: [["drugs"], ["talk to strangers", "strangers"], ["lie"]] }, // Family & life
    { q: "Name something people do at a wedding", same: [["dance"], ["drink"], ["cry"]] }, // Family & life
    { q: "Name something people cry at", same: [["movies", "movie"], ["funerals", "funeral"], ["weddings", "wedding"]] }, // Family & life
    { q: "Name something you need a license for", same: [["driving", "car"], ["gun"], ["fishing"]] }, // Family & life
    { q: "Name something people do on New Year's Eve", same: [["drink"], ["kiss"], ["watch the ball drop", "ball drop"]] }, // Family & life
    { q: "Name a New Year's resolution everyone breaks", same: [["gym", "exercise", "work out"], ["diet", "lose weight"], ["drinking", "quit drinking"]] }, // Family & life
    { q: "Name something you'd hate to forget on vacation", same: [["passport"], ["phone"], ["charger"]] }, // Family & life
    { q: "Name something babies do all day", same: [["cry"], ["sleep"], ["poop"]] }, // Family & life
    { q: "Name something people are scared of", same: [["spiders", "spider"], ["heights"], ["death"]] }, // Family & life
    { q: "Name something you'd bring to the beach", same: [["towel"], ["sunscreen"], ["umbrella"]] }, // Out & about
    { q: "Name something you'd find in a purse", same: [["wallet"], ["lipstick", "lip balm", "chapstick"], ["phone"]] }, // Out & about
    { q: "Name a car brand", same: [["toyota"], ["honda"], ["bmw"]] }, // Out & about
    { q: "Name something people do in the car while driving", same: [["sing"], ["text", "phone"], ["eat"]] }, // Out & about
    { q: "Name something that annoys you on a plane", same: [["crying baby", "baby"], ["seat recliner", "reclining"], ["bad smell", "smell"]] }, // Out & about
    { q: "Name a famous landmark", same: [["eiffel tower"], ["statue of liberty"], ["great wall", "great wall of china"]] }, // Out & about
    { q: "Name something people take from a hotel", same: [["shampoo", "toiletries"], ["towel", "towels"], ["soap"]] }, // Out & about
    { q: "Name something you'd see at a gym", same: [["weights", "dumbbells"], ["treadmill"], ["mirror", "mirrors"]] }, // Out & about
    { q: "Name something you'd find at a playground", same: [["slide"], ["swings", "swing"], ["kids"]] }, // Out & about
    { q: "Name something you wear only in winter", same: [["coat", "jacket"], ["gloves"], ["scarf"]] }, // Out & about
    { q: "Name something you'd see at every birthday party", same: [["cake"], ["balloons", "balloon"], ["candles"]] }, // Out & about
    { q: "Name something you'd bring to a house party", same: [["alcohol", "wine", "beer"], ["chips", "snacks"], ["dessert"]] }, // Out & about
    { q: "Name something you'd take camping", same: [["tent"], ["sleeping bag"], ["flashlight"]] }, // Out & about
    { q: "Name something people do when they're drunk", same: [["text ex", "drunk text"], ["dance"], ["throw up", "puke"]] }, // Party & random
    { q: "Name something people do when nobody's watching", same: [["pick nose"], ["fart"], ["dance"]] }, // Party & random
    { q: "Name a board game", same: [["monopoly"], ["chess"], ["scrabble"]] }, // Party & random
    { q: "Name an animal people are afraid of", same: [["snake", "snakes"], ["shark", "sharks"], ["bear"]] }, // Party & random
    { q: "Name a farm animal", same: [["cow"], ["pig"], ["chicken"]] }, // Party & random
    { q: "Name a popular pet that isn't a cat or dog", same: [["fish"], ["hamster"], ["bird"]] }, // Party & random
    { q: "Name something that comes in pairs", same: [["shoes"], ["socks"], ["earrings"]] }, // Party & random
    { q: "Name something with a screen", same: [["phone"], ["tv", "television"], ["computer", "laptop"]] }, // Party & random
    { q: "Name something Santa has", same: [["beard"], ["reindeer"], ["sleigh"]] }, // Party & random
    { q: "Name something you'd find on a Christmas tree", same: [["ornaments", "ornament"], ["star"], ["lights"]] }, // Party & random
    { q: "Name a card game", same: [["poker"], ["uno"], ["blackjack"]] }, // Party & random
    { q: "Name a superhero", same: [["superman"], ["batman"], ["spider-man", "spiderman"]] }, // Party & random
  ],
};
