/*
  All the words and jokes. Add your own!

  readyMade is a list of complete band names, used exactly as written.
  names / albums are patterns. {thing} picks a random entry from that genre's
  "thing" list. In an album, {=thing} reuses the word already in the band name
  (that pattern is skipped if the name didn't use one).
*/
const GENRES = {
  doom: {
    label: "Doom metal",
    readyMade: ["Terminal Sump", "Handful of Calf", "Morons & Sadness", "The Crevicel", "Actual Vomit", "Taxidermy Fox", "Multiple Attached Tentacles", "Burning Pete", "Colonel Detritus", "The Rising Gas", "Big Stink & The Gremlin Line", "The Snowman Remnants", "Hot Desk Sadness", "Deathwish Ladybird"],
    names: ["{place} of {misery}", "{adj} {place}", "{misery} {beast}", "{adj} {beast}"],
    albums: ["Eternal {misery}", "Hymns to {misery}", "{number} Winters of {misery}", "The {adj} Teatime", "Still No {comfort}", "Beyond the {adj} {place}", "{=misery} II: More {=misery}", "Funeral for a {comfort}", "A {comfort} in the Darkness", "{adj} Is the {place}", "We Buried the {comfort}", "{number} Verses About {misery}", "Last Bus to the {adj} {place}", "{misery} and Other Hobbies"],
    place: ["Cathedral", "Crypt", "Conservatory", "Tomb", "Car Park", "Abyss", "Utility Room", "Monolith", "Bungalow", "Garden Centre", "Throne", "Airing Cupboard"],
    misery: ["Damp", "Sorrow", "Mildew", "Condensation", "Dread", "Admin", "Drizzle", "Gout", "Regret", "Lukewarm Soup", "Decay", "Mild Peril", "Rust"],
    adj: ["Frostbitten", "Moist", "Ancient", "Disappointed", "Unholy", "Slightly Haunted", "Blackened", "Overcast", "Wretched", "Beige", "Forsaken", "Poorly Lit"],
    beast: ["Wizard", "Goat", "Serpent", "Badger", "Raven", "Landlord", "Leviathan", "Goose", "Warlock", "Caretaker", "Moth", "Tortoise"],
    comfort: ["Biscuit", "Radiator", "Cardigan", "Kettle", "Hot Water Bottle", "Slipper"],
    number: ["Nine", "Forty", "A Thousand", "Six and a Half"]
  },
  folk: {
    label: "Indie folk",
    readyMade: ["The Old Tunic Tug", "Biscuit & Smells", "Frumpy Aunt", "The Grimsby Staple", "Memories of Barnyard", "The Pasta Apology", "Secret Loaf", "Papa Snood", "The Hard of Hearing Emu", "With Intruding Foot", "The Bacon Biscuits", "Interim Rations", "Well Done Merengue", "The Roving Homeless"],
    names: ["The {adj} {veg}", "{person} & the {veg}", "{person}'s {object}", "{adj} {object}", "The {veg} of {village}"],
    albums: ["Letters to a {object}", "Songs for a {adj} {object}", "I Whittled This for {person}", "{village} in the Rain", "Leaving {village} (By Bus)", "My {object} Has Your Eyes", "Oh, {person}, the {veg}", "The {=object} Sessions", "Somebody Moved My {object}", "{person} Went to {village}", "A Short Walk Round {village}", "Song for the {adj} {veg}", "{village}, Population {person}", "Nobody Waters the {veg}"],
    adj: ["Reluctant", "Gentle", "Wistful", "Barefoot", "Woollen", "Hand-Reared", "Sleepy", "Apologetic", "Unvarnished", "Foraged", "Tearful", "Free-Range"],
    veg: ["Turnips", "Parsnips", "Hedgehogs", "Beekeepers", "Mushrooms", "Otters", "Lentils", "Shepherds", "Radishes", "Wrens", "Marrows", "Carpenters"],
    person: ["Agnes", "Old Tom", "Barnaby", "Uncle Keith", "Clementine", "Wilfred", "Marjorie", "Little Gary", "Rowan", "Aunt Pam"],
    object: ["Shed", "Wheelbarrow", "Teapot", "Jumper", "Canoe", "Compost Heap", "Banjo", "Beard", "Lantern", "Porridge", "Trowel", "Harmonium"],
    village: ["Lower Wobbling", "Nettlebottom", "Much Fussing", "Little Snoring-on-Sea", "Crumpet Magna", "Upper Sock", "Mossington"]
  },
  synth: {
    label: "Synthwave",
    readyMade: ["Project Bungalow", "Big Button Phone", "Fat Separator", "Eggnet", "Faded Beige", "Sizable Dent", "The Airport Knives", "Better Liquids", "Nasal Mist", "Buffalo Hollyoaks", "Carbonara Stains", "Safety Shoes"],
    names: ["{neon} {job}", "{job} {year}", "{neon} {thing}", "{thing} {year}", "{city} {job}"],
    albums: ["{neon} {part}", "{city} After Dark", "Drive to the {errand}", "{neon} {errand}", "Midnight at the {errand}", "{year}: The Year of the {thing}", "Return of the {=job}", "Insert {part} to Continue", "{neon} {thing}", "Last Train to {city}", "{city}, {year}", "Hot Nights in the {errand}", "My Other Car Is a {thing}", "{part} Not Found"],
    neon: ["Laser", "Neon", "Turbo", "Chrome", "Cyber", "Midnight", "Hyper", "Vector", "Infra-Red", "Electric", "Mega", "Holographic"],
    job: ["Dentist", "Plumber", "Accountant", "Detective", "Librarian", "Estate Agent", "Optician", "Cop", "Lollipop Man", "Vet", "Geography Teacher", "Notary"],
    thing: ["Falcon", "Toaster", "Panther", "Fax Machine", "Moustache", "Speedboat", "Pager", "Caravan", "Dolphin", "Calculator", "Hatchback", "Mullet"],
    part: ["Molar", "Moustache", "Floppy Disk", "Shoulder Pad", "Spreadsheet", "Sunglasses", "Coin", "Invoice"],
    city: ["Miami", "Swindon", "Tokyo", "Slough", "Los Angeles", "Croydon", "Night City", "Hull"],
    errand: ["Carpet Shop", "Tip", "Car Wash", "Post Office", "Arcade", "Multi-Storey", "Leisure Centre"],
    year: ["1984", "1987", "2084", "3000", "1985", "1986½"]
  },
  punk: {
    label: "Punk",
    readyMade: ["Junkie Mum", "List of my Lifefails", "My Many Misdemeanors", "General Stickiness", "Corona Swabs", "Fat Jabs", "Dog Pram", "MAGA Sandals", "They Give You Spoons", "Medium Level Chaos", "Hold Out Leftie", "The Ombudsman", "Emergency Egg Trip", "Pac-a-mac Sog", "Micky Skin & The Flint"],
    names: ["{adj} {noun}", "The {plural}", "{verb} the {plural}", "{noun} {event}"],
    albums: ["Wrong {noun}", "{verb} Your {noun}", "No {plural}, No Masters", "Never Mind the {plural}", "{adj} and Proud of It", "Who Ate My {noun}?", "Banned From the {place}", "14 Songs, 9 Minutes", "Oi! {plural}!", "Sick of the {place}", "{plural} Out!", "Down With the {place}", "Give Us Back Our {noun}", "{verb} the {place}", "Songs About {plural}", "My {noun}, My Rules"],
    adj: ["Rancid", "Angry", "Soggy", "Expired", "Illegal", "Stapled", "Feral", "Unpaid", "Greasy", "Grounded", "Itchy", "Overdue"],
    noun: ["Bin", "Sock", "Pigeon", "Sausage", "Trolley", "Elbow", "Verruca", "Kebab", "Bus Pass", "Gravy", "Sandwich", "Hamster"],
    plural: ["Nostrils", "Parking Fines", "Wet Socks", "Delinquents", "Traffic Cones", "Scabs", "Bad Eggs", "Sofa Thieves", "Pensioners", "Bin Lids", "Crisps", "Rejects"],
    verb: ["Smash", "Boil", "Ban", "Kick", "Microwave", "Abolish", "Lick", "Refund", "Unfollow"],
    event: ["Day", "Riot", "Attack", "Panic", "Strike", "Police", "Emergency", "Amnesty"],
    place: ["Library", "Garden Centre", "Swimming Baths", "Soft Play", "Co-op", "Bowls Club"]
  },
  psych: {
    label: "Psychedelic rock",
    readyMade: ["Gorilla Yeast", "Tickle Scramble", "Aubergine Mystery", "Peanut Dust", "One Banana Lunchtime", "Foreign Asparagus", "The Curry Whispers", "Session Lemon 🍋", "Absolute Ocelot", "Reciprocal Sandwich", "Eight Hour Salah", "The Hash Brown Emergency Scenario", "The Six Pence Standoff"],
    names: ["The {colour} {snack} {group}", "{number} {adj} {animals}", "{adj} {snack}", "The {adj} {animals}", "Captain {snack}'s {group}"],
    albums: ["Inside the {snack}", "{colour} Is a {shape}", "My {organ} Is a {shape}", "The {adj} World of {gent}", "Have You Seen My {organ}?", "{gent} and the {colour} {shape}", "Tuesday Is a {snack}", "Side Two Is Just {animals}", "{number} {animals} in a {snack}", "Please Stop Looking at My {organ}", "Lunch With {gent}", "{colour} {snack}, {colour} Sky", "The {animals} Have My {organ}", "A {shape} Full of {animals}"],
    colour: ["Tangerine", "Purple", "Marmalade", "Turquoise", "Paisley", "Crimson", "Mustard", "Invisible"],
    snack: ["Crumpet", "Trifle", "Custard", "Pickle", "Marzipan", "Pancake", "Jelly", "Scotch Egg", "Flapjack", "Blancmange"],
    group: ["Experience", "Conspiracy", "Explosion", "Orchestra", "Committee", "Expedition", "Emporium"],
    number: ["Seven", "Eleven", "Forty-Two", "Several", "Infinite", "Two or Three"],
    adj: ["Cosmic", "Melting", "Wobbly", "Velvet", "Sideways", "Electric", "Levitating", "Bewildered", "Kaleidoscopic", "Transcendental"],
    animals: ["Walruses", "Snails", "Lobsters", "Owls", "Giraffes", "Llamas", "Newts", "Haddocks", "Peacocks", "Moles"],
    shape: ["Triangle", "Staircase", "Doughnut", "Doorknob", "Spiral", "Trapezium", "Teacup"],
    organ: ["Knee", "Mind", "Hat", "Elbow", "Left Foot", "Moustache"],
    gent: ["Mr Pumblechook", "Lady Marmalade-Smythe", "Professor Wibble", "Colonel Fig", "Auntie Nebula"]
  },
  jazz: {
    label: "Jazz fusion",
    readyMade: ["Sophisticated Scallop", "Steve Saunders and the Semitones", "Seminal Goatie", "MasterTrousers", "Odd Weiner", "Sandwich Miguel", "Serious Ham", "Sausage Lobby", "Johnny Restaurant", "Jizzy Dish", "Dad Mum Dave", "More Naan"],
    names: ["{person} {size}", "{adj} {noun}", "The {adj} {size}", "{noun} in {time}", "{person}'s {adj} {noun}"],
    albums: ["{noun} in {time}", "Live at the {place}", "{adj} {noun} (Parts 1–{big})", "Sorry About the {solo}", "The {solo} Continues", "Conversations With a {noun}", "Where Is Beat One?", "{big} Minutes of {solo}", "{=person} Finds the Tune", "{adj} {noun} in {time}", "An Evening of {solo}", "{noun} for {person}", "The {place} Asked Us to Leave", "{big} Takes of the Same {solo}", "More {solo}, Please"],
    person: ["Clive Bongo", "Herbie Handbag", "Chet Biscuit", "Miles Offbeat", "Lonnie Trousers", "Big Nigel", "Wendell Sprong", "Dizzy Geoff", "Pat Matinee", "Thelonious Mop"],
    size: ["Quartet", "Septet", "Trio (Plus Dave)", "Octopus", "Ensemble", "Arkestra", "One-and-a-Halftet", "Collective"],
    adj: ["Syncopated", "Modal", "Elastic", "Diminished", "Slippery", "Angular", "Suspended", "Polyrhythmic", "Unresolved", "Lopsided"],
    noun: ["Weather Vane", "Trousers", "Omelette", "Escalator", "Turtleneck", "Aubergine", "Filing Cabinet", "Giraffe", "Tangent", "Fondue"],
    time: ["7/8", "13/16", "5/4", "11/8", "π/4"],
    place: ["Dentist's", "Village Vanguard Car Park", "Carpet Warehouse", "Wrong Venue", "Salad Bar"],
    solo: ["Bass Solo", "Drum Solo", "Flute", "Key Change", "Fretless", "Triangle Solo"],
    big: ["9", "17", "46", "112"]
  },
  boyband: {
    label: "Boy band",
    readyMade: ["Liam and The Lion King Moment", "Manscaping", "Swoon", "Squishy", "Big Features", "Mum Chat", "Micky Speedos", "Flabby Mamma", "Kinky Biscuit", "Back for Tacos 🌮"],
    names: ["{number} {dream}", "{dream} {number}", "{dream} {place}", "{odd} {guys}", "{number} {odd} {guys}", "Boyz II {role}"],
    albums: ["Girl, You're My {thing}", "{thing} of Love", "Matching {clothes}", "Baby, {plea}", "{plea} (Ooh Yeah)", "Tears on My {clothes}", "Five Stools, One Key Change", "Hold My {thing}", "Straight Outta {place}", "{thing} (Acoustic)", "You Left Your {thing} at Mine", "{plea} (Reprise)", "Dance in Your {clothes}", "I Bought You a {thing}", "Last Slow Dance at the {place}"],
    number: ["4", "5", "Six", "N", "98%", "2 Many", "One and a Half", "Just 3"],
    dream: ["Heartthrob", "Dreamboat", "Crush", "Swoon", "Blush", "Cuddle", "Smoulder", "Forever", "Wink", "Cologne", "Pinky Promise"],
    odd: ["Sensible", "Backstreet", "Moisturised", "Punctual", "Hair Gel", "Polite", "Double Denim", "Shirtless", "Supervised"],
    guys: ["Boyz", "Ladz", "Guyz", "Sonz", "Nephewz", "Dudez", "Bruvz"],
    role: ["Dentists", "Managers", "Uncles", "Men (Eventually)", "Dads"],
    place: ["Avenue", "Boulevard", "Cul-de-Sac", "Retail Park", "Roundabout", "Zone", "Bypass"],
    thing: ["Radiator", "Wi-Fi", "Packed Lunch", "Bus Stop", "Satnav", "Casserole", "Umbrella", "Loyalty Card"],
    clothes: ["Cargo Pants", "White Suits", "Waistcoats", "Fleeces", "Puffa Jackets", "Vests"],
    plea: ["Don't Go to Leeds", "Come Back (I Have Snacks)", "Text Me Back", "I Learned to Dance", "Please Meet My Mum"]
  },
  euro: {
    label: "Eurodance",
    readyMade: ["Chicken Tikka Wipeout", "Cowabunga", "Banging Season", "Brazilian Butt Cream", "Aroma Zona", "Big Meat"],
    names: ["{prefix} {noun}", "{prefix} {noun} feat. {mc}", "DJ {food}", "DJ {food} feat. {mc}", "{noun} {number}", "{prefix} {number}"],
    albums: ["{verb} the {body}", "{verb} It! ({verb} It!)", "La La {food}", "Rhythm of the {food}", "Boom Boom {noun}", "{verb} to the {noun}", "Saturday Night {food}", "Move Your {body}", "No Limit on {food}", "{food} All Night", "{verb} That {noun}", "Everybody {verb}", "{noun} in the Air", "One Night in {food}", "{verb}! {verb}! {verb}!"],
    prefix: ["Mega", "Techno", "Maxi", "Turbo", "Euro", "Ultra", "Hyper", "Disko", "Super", "Aqua"],
    noun: ["Schnitzel", "Dolphin", "Beat", "Trampoline", "Fantasy", "Velcro", "Bizarre", "Motion", "Ferret", "Galaxy", "Tracksuit", "Whistle"],
    mc: ["MC Helmut", "Sandra", "Captain Rave", "MC Fondue", "Lady Volt", "Big Jürgen", "Mr Bassline", "Ingrid X"],
    food: ["Croissant", "Paprika", "Gherkin", "Banana", "Fondue", "Waffle", "Meatball", "Pesto", "Strudel", "Halloumi"],
    verb: ["Pump", "Feel", "Jump", "Bounce", "Shake", "Touch", "Laminate"],
    body: ["Knees", "Bass", "Body", "Shoulders", "Spatula", "Ankles"],
    number: ["2000", "Unlimited", "4 U", "666½", "In Motion", "XXL", "9000"]
  }
};

/* Poster details, shared by every genre. */
const GIG = {
  venues: ["The Damp Ferret, Slough", "Upstairs at Greggs", "Kettering Leisure Centre (Sports Hall B)", "The Slug & Regret", "Dave's Garage", "Car Park Level 4", "The Old Carpet Warehouse", "Scout Hut, Lower Wobbling", "The Wrong Arms", "Behind the Big Tesco", "The O3 Arena", "St Barry's Church Hall",
    "The Leaky Trombone, Grimsby", "Multi-Storey, Level 6 (Roof if Dry)", "Wetherspoons Fire Exit", "The Back of a Van, Rhyl", "Pontefract Bowls Club",
    "The Limp Badger, Hull", "Swindon Magic Roundabout", "Nan's Conservatory", "Aisle 7, B&Q Croydon", "The Moist Cellar", "Platform 3, Crewe",
    "The Regrettable Goose, Norwich", "Upper Sock Village Fete", "Bingo Hall (Between Games)", "Scunthorpe Soft Play", "The Queen's Elbow, Wigan",
    "Bognor Regis Crazy Golf", "Lidl Middle Aisle", "The Haunted Spoon", "Ikea, Bedrooms Section", "Skegness Pier (What's Left)", "The Cheese Rooms, Cheddar",
    "Self-Storage Unit 14B", "The Dog & Paperwork, Leeds", "A Field, Ask Keith", "Watford Gap Services", "Madison Square Garden Centre", "The Royal Albert Hall Car Park"],
  dates: ["Tuesday, after the bins", "Friday the 13th-ish", "31st February", "Next Thursday (or the one after)", "Sunday, 6am sharp", "Whenever Gary's free", "Saturday, weather permitting", "Bank Holiday Monday, 11.45pm", "Last Wednesday", "Every night until asked to stop", "Thursday, straight after swimming", "Monday 1st, or Monday 8th", "The day after the fireworks", "Sunday lunchtime, bring a pudding", "Saturday, if the van starts",
    "Wednesday (half-day closing)", "Boxing Day, 7am", "First dry evening in June", "29th February only", "Friday, once the kids are down", "Tonight! (Was last night)", "Saturday, after the football results", "Every other Tuesday in Lent",
    "Thursday 14th. Or is it Friday?", "When the clocks go back", "Sunday, between church and roast", "The Tuesday before payday", "Saturday, 4pm for 9pm", "Whichever night Pam isn't working", "Easter Monday, weather awful", "Friday, doors when we find the key",
    "Next month, probably", "St Swithin's Day, indoors", "Saturday (not that Saturday)", "The longest night of the year", "Wednesday, instead of Pilates", "Half term, all of it", "Sunday 5th, 11.50am to noon", "Two weeks ago, sorry", "Friday, same time as the darts"],
  supports: ["Dave's Cousin", "a man with a kazoo", "The Raffle", "someone's dad", "a very long soundcheck", "DJ Admin", "an uncertain magician", "nobody, they cancelled", "the bar staff", "Gary (Acoustic)", "half of a better band", "a PowerPoint about ferries", "The Fire Safety Talk", "two brothers, not speaking", "a ventriloquist's dummy, alone", "Bingo", "Keith's Slides of Portugal", "The Lost Property Box", "whoever's in the van", "a tribute to the next act", "Local MP (Bongos)", "a hypnotist, we think", "an owl (weather permitting)", "The Substitute Teachers", "a silent disco for one", "Sheila's Tap Class", "a cashpoint", "the ghost of last week's band", "an escaped choir", "a goose. Do not approach", "a recorder group, sorry", "The Other Dave", "a spoken word piece about gravel", "three mimes (sold separately)", "The Interval"],
  smallPrint: ["Bring your own chair.", "No refunds. No encores. No eye contact.", "Doors 7pm. Windows 7.30.", "Tickets £4 or a decent sandwich.", "Buffet closes at nine.", "The bass player is new. Be kind.", "Earplugs strongly advised.", "Under-12s must bring a grown-up. So must the drummer.", "Merch: one tea towel.", "Please return the trolley afterwards.", "Contains flashing lights and one flute.", "Cash only. The machine ate Keith's card.", "No dogs, except Bruno.", "Coats left at your own risk, on the floor.", "Raffle at half time. First prize: meat.", "Last bus is at 9.42.", "Parking behind the chip shop.", "Shoes must be worn on the dance floor.",
    "Glasses to be returned to the bar, please.", "Over-60s half price before six.", "Toilets are next door in the library.", "Hot food until the oven trips.", "No filming. Drawing is fine.", "Bring a torch for the car park.", "Seats are for Sheila's group.", "Someone has to be out by ten to lock up.", "Tickets from Barry, who's away till Monday."]
};
