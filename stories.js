"use strict";
/*
  What makes each genre's gigs and bands different. Add your own!

  venues / smallPrint   mixed in with the shared lists in data.js
  people / plays        band members and what they do
  towns                 where they're from
  start / middle / end  the band's story. {town}, {member}, {other}, {album}, {song}
                        and {venue} are filled in from that band.
*/
const SCENES = {
  doom: {
    venues: ["The Crypt (Mind Your Head)", "Garden Centre, After Dark", "Whitby, Generally", "Crematorium Overflow Car Park", "The Bottom of a Well, Stoke", "Unit 6, The Abyss, Luton"],
    smallPrint: ["No smiling.", "First song ends at 9.40pm.", "Cloaks must be hung up.", "Goats by prior arrangement.", "Bring a cardigan. It's cold in the void.", "Riffs may take several days to arrive."],
    people: ["Grimwald (Colin)", "Mortis", "Baroness Sheila", "Keith the Unblinking", "Big Sorrow", "Little Sorrow", "Janet of the Crypt", "Vorgoth (Tim)", "The Caretaker", "Doomhilda"],
    plays: ["slow guitar", "slower guitar", "sighing", "one drum", "church organ, uninvited", "vocals, mostly weather", "bass and paperwork", "fog", "standing at the back", "bell"],
    towns: ["Grimsby", "a layby near Hull", "Scunthorpe", "the darker half of Swindon", "Whitby"],
    start: ["Formed in {town} when a boiler broke and nobody fixed it.", "Began as a support group for people in {town} with damp.", "Met in {town} at a funeral none of them had been invited to.", "Started in {town} after {member} looked at the sea for too long."],
    middle: ["Recording “{album}” took nine years. Eight were spent tuning down.", "The song “{song}” is still going.", "{member} once held a note until the pub closed.", "Their only merch was a black candle in the shape of a slightly shorter black candle."],
    end: ["Split up when {other} was seen enjoying a sandwich.", "Ended when {other} bought a yellow coat.", "They never split up. They just got slower until they stopped.", "Broke up after the sun came out during “{song}”."]
  },
  folk: {
    venues: ["Barn (The Good One)", "Much Fussing Village Hall", "The Harvest Tent, Nettlebottom", "Aunt Pam's Allotment", "The Mossy Stile, Dorset", "Yurt 3, Upper Sock"],
    smallPrint: ["Please don't feed the banjo.", "Soup provided. Bring a mug.", "Clapping on two and four only.", "Quiet, please: a hen is sitting.", "Knitting is permitted during ballads.", "Parking in the lower field. Shut the gate."],
    people: ["Agnes", "Old Tom", "Young Tom (72)", "Barnaby", "Clementine", "Wilfred", "Uncle Keith", "Marjorie", "Rowan", "Little Gary", "Moss"],
    plays: ["banjo, reluctantly", "whisper", "spoons", "a jug", "other jug", "fiddle", "stomping", "harmonium", "bird noises", "holding the lantern", "squeezebox"],
    towns: ["Lower Wobbling", "Much Fussing", "Crumpet Magna", "a hedge near Totnes", "Nettlebottom"],
    start: ["Formed in {town} while waiting for a bus that has never come.", "Met in {town} reaching for the same turnip.", "Began in {town} when {member} inherited a barn and a bad knee.", "Started in {town} as a dispute over a hedge."],
    middle: ["“{album}” was recorded in a shed, then again without the wasp.", "“{song}” is about a real wheelbarrow, who has asked not to be named.", "{member} made all the instruments, which is why they sound like that.", "They toured by canal and reached two gigs."],
    end: ["Split up when {other} was spotted using a microwave.", "Broke up over who left the gate open.", "Ended when {other}'s beard got its own record deal.", "On a break until the lambs are sorted."]
  },
  synth: {
    venues: ["Multi-Storey, Sunset Level", "Miami Nights Tanning, Stockport", "Blockbuster Video (Closed)", "Laser Zone, Bracknell", "The Neon Dolphin, Slough", "Motorway Services, 2am"],
    smallPrint: ["Sunglasses must be worn indoors.", "Shoulder pads left at owner's risk.", "The smoke machine is doing its best.", "Set in the future, starting at 7.30.", "Please rewind before leaving.", "No drinks near the wires. Or the other wires."],
    people: ["Dirk Chrome", "Vanessa 3000", "Rick Turbo (Richard)", "Kaz Vector", "Lance Midnight", "Sheila Laser", "DX Kevin", "Trixie Voltage", "Chad Horizon", "The Computer"],
    plays: ["keyboard", "smaller keyboard", "keyboard you wear", "looking at the horizon", "drum machine (switching on)", "saxophone on a roof", "driving gloves", "smoke", "typing", "a very long cable"],
    towns: ["Slough, but at night", "Milton Keynes", "Basingstoke", "a flat above a tanning salon in Bolton", "Miami (Lancashire)"],
    start: ["Formed in {town} in 1985. It was 2017.", "Met in {town} reaching for the same VHS.", "Began in {town} when lightning struck {member}'s calculator.", "Started in {town} after {member} refused to take off the sunglasses."],
    middle: ["“{album}” is the soundtrack to a film that doesn't exist, about a car that does.", "{member} drove the tour van into three sunsets. One was a billboard.", "“{song}” has a nine-minute intro and no song.", "They played every gig one second behind {member}'s keyboard."],
    end: ["Split up when somebody found the fuse box.", "Ended when {other} needed the car back.", "Broke up after {other} pressed “demo” and nobody could tell.", "They drove off into the night. They were back by ten."]
  },
  punk: {
    venues: ["Squat Above a Nail Bar", "The Back Room (No, Further Back)", "Bus Shelter, Deptford", "Skip Behind Argos", "Mum's Garage", "The Sticky Floor, Leeds"],
    smallPrint: ["All songs under a minute or your money back.", "Spitting is so last year.", "Stage diving at own risk. There's no stage.", "Rules are for idiots. See rules overleaf.", "Finished by 9. Dez has work.", "Smash the system. Stack the chairs."],
    people: ["Dez Bin", "Trace Elements", "Knuckles (Nigel)", "Gaz Leak", "Mandy Riot", "Skidmark Steve", "Vom", "Polly Tax", "Rat", "Other Rat"],
    plays: ["shouting", "guitar (three strings)", "drums, briefly", "shouting back", "bass, allegedly", "being asked to leave", "broken amp", "kicking things", "spare trousers", "writing on walls"],
    towns: ["Croydon", "a skip in Hackney", "Wolverhampton", "Basildon", "the back of a night bus"],
    start: ["Formed in {town} at 4pm. First gig, 4.15.", "Met in {town} while being thrown out of the same Greggs.", "Began in {town} when {member} found a guitar and most of another guitar.", "Started in {town} to annoy one particular neighbour."],
    middle: ["“{album}” was recorded in eleven minutes, including lunch.", "They were banned from {venue} for tidying up.", "“{song}” was a protest song about parking.", "{member} smashed a guitar every night. It was the same guitar. It was the shop's."],
    end: ["Split up on stage, during the soundcheck.", "Broke up when {other} was caught paying for a train ticket.", "Ended when {other} got a mortgage.", "Lasted a week. Reunion tour starts Friday."]
  },
  psych: {
    venues: ["The Wobbly Tent, Glastonbury (Tesco)", "Inside a Lava Lamp", "The Purple Teapot, Brighton", "Wherever You Think You Are", "A Hill Shaped Like Your Nan", "The Melting Clock, Hove"],
    smallPrint: ["The carpet is not moving. Please stop asking.", "Doors open. Doors breathe. Doors 8pm.", "Colours may taste different on the night.", "Set times are a state of mind. 7.45.", "Don't make eye contact with the wallpaper.", "Free sitar with every sitar."],
    people: ["Marmalade Dave", "Lady Cumulus", "Captain Lentil", "Starflower (Susan)", "The Colonel", "Moon Geoff", "Twig", "Professor Paisley", "Nigel of the Sky", "Tangerine Pam"],
    plays: ["sitar", "backwards guitar", "forwards guitar, by mistake", "gong", "wah-wah", "tambourine and prophecy", "staring", "the colour orange", "flute", "projector"],
    towns: ["Brighton", "a field that may have been Kent", "Hebden Bridge", "a cupboard in Bath", "Totnes"],
    start: ["Formed in {town} in the summer of love, which was a Wednesday.", "Met in {town} when {member} mistook the others for a hedge.", "Began in {town} as one person. Then {member} looked in a mirror.", "Started in {town} on the advice of a biscuit."],
    middle: ["“{album}” has four sides. Nobody knows how.", "“{song}” was written by {member}'s hat.", "They once played for nine hours to a coat stand and got an encore.", "{member} toured on foot, having seen what the van was thinking."],
    end: ["Split up when they realised {other} was a lamp.", "They never split up, they just became a smell.", "Ended when the carpet asked for songwriting credits.", "Broke up last Tuesday, and again next March."]
  },
  jazz: {
    venues: ["The Beige Note, Croydon", "Basement of a Different Basement", "Hotel Lobby, Near the Fern", "Ronnie's (Not That One)", "The Reluctant Cat, Bath", "Lift 2, Birmingham New Street"],
    smallPrint: ["Please nod.", "Clap after solos. We'll tell you which bits.", "The wrong notes are the expensive ones.", "Two-drink minimum. One-drink maximum.", "Songs may contain other songs.", "If you know the tune, please keep it to yourself."],
    people: ["Big Nigel", "Smooth Alan", "“Fingers” Pemberton", "Dizzy Maureen", "Clarence", "Lonnie Trousers", "Cool Brenda", "Professor Sax", "Theo (just Theo)", "Slim Geoffrey"],
    plays: ["double bass", "single bass", "trumpet, muted by request", "brushes", "scatting", "piano, the black bits", "nodding", "tenor sax", "a different time signature", "triangle"],
    towns: ["Cheltenham", "a hotel lobby in Reading", "Harrogate", "Surbiton", "the good end of Croydon"],
    start: ["Formed in {town} in 5/4.", "Met in {town} trying to leave each other's gigs.", "Began in {town} as a trio, until {member} counted.", "Started in {town} when a lift got stuck for six hours."],
    middle: ["“{album}” is one 74-minute solo. {member} apologises.", "“{song}” is played differently every night, never on purpose.", "{member} hasn't played the tune since 1998, but can hear it.", "Critics called them “technically a band”."],
    end: ["Split up when somebody in the audience tapped a foot.", "Broke up mid-solo. {other} is still finishing.", "Ended when {other} played a chord people recognised.", "They split over a bar bill of exactly four bars."]
  },
  boyband: {
    venues: ["Arndale Centre, by the Fountain", "Butlins, Rainy Stage", "School Disco, Year 9 Only", "Boots, Hair Gel Aisle", "Top Deck of a Promotional Bus", "The Dry Ice Dome, Crewe"],
    smallPrint: ["Screaming permitted until 9pm.", "Stools provided for the key change.", "White suits must be dry-cleaned.", "Please throw soft toys only.", "Meet and greet. Mostly greet.", "Wind machine subject to availability."],
    people: ["Jase", "Jaz", "Jayce", "Lee", "Other Lee", "Kian", "Big Shane", "Ricky-Lee", "Tyler", "Dean from Accounts"],
    plays: ["the cheeky one", "the quiet one", "the one with the hair", "the dad", "pointing", "high notes", "getting off the stool", "abs", "spoken bit in the middle", "stands behind the others"],
    towns: ["Burnley", "an audition queue in Leeds", "Romford", "Doncaster", "a car park in Wigan"],
    start: ["Put together in {town} by a man with two phones.", "Met in {town} auditioning to be the same person.", "Formed in {town} when five haircuts were delivered to one address.", "Started in {town} as security for a better band."],
    middle: ["“{album}” sold a million copies, all to {member}'s mum.", "“{song}” changes key four times and trousers twice.", "{member} was insured against frizz.", "They won Smile of the Year as a group. {member}'s didn't count."],
    end: ["Split up when {other} went solo. Nobody noticed for a year.", "Broke up after there were four stools and five Lees.", "Ended when {other} finally unbuttoned the last button.", "On a break to spend more time with their hair."]
  },
  euro: {
    venues: ["Klub Trampoline, Hull", "Ferry to Zeebrugge, Deck 4", "Car Showroom, Düsseldorf", "Aqua Aerobics, Lane 3", "Discotheque Gary, Magaluf", "The Foam Pit, Skegness"],
    smallPrint: ["Foam at 10. Mop at 11.", "Hands must be in the air like you're insured.", "The bass will drop. Mind your feet.", "Free glow stick with every glow stick.", "Lyrics translated twice for safety.", "Whistles must be blown responsibly."],
    people: ["DJ Halloumi", "Günther", "Lady Voltage", "MC Spatula", "Sven (from Kent)", "Captain Rave", "Ulrika 2", "Doktor Bounce", "Big Andreas", "Inga the Unstoppable"],
    plays: ["shouting “hey”", "rapping about dancing", "pressing play", "sunglasses", "vocals (recorded by someone else)", "whistle", "leather waistcoat", "air horn", "bouncing", "one hand in the air"],
    towns: ["Rotterdam", "Magaluf", "an industrial estate near Ghent", "Hull (via Hamburg)", "a very small airport"],
    start: ["Formed in {town} at 140 beats per minute.", "Met in {town} in the same revolving door.", "Began in {town} when {member} fell on a keyboard and it charted.", "Started in {town} after a mix-up with some gym equipment."],
    middle: ["“{album}” reached number one in a country that has since closed.", "“{song}” has six words. Two of them are “hey”.", "{member} never sang on the records, or knew about them.", "They once performed on a moving forklift. The forklift got the better reviews."],
    end: ["Split up when the fog cleared and there were only two of them.", "Ended when {other} asked what the words meant.", "Broke up because {other} could not, in fact, feel it.", "Still touring. Please send help to Zeebrugge."]
  }
};

// Always gives a band the same story, so bands saved before stories existed get one too.
function makeStory(b) {
  const r = seeded(b.seed ^ 0x2f6b1c3d), s = SCENES[b.genre];
  const some = (list, n) => { const left = [...list]; return Array.from({ length: n }, () => left.splice(Math.floor(r() * left.length), 1)[0]); };
  const size = b.genre === "boyband" ? 5 : 3 + Math.floor(r() * 2);
  const names = some(s.people, size), jobs = some(s.plays, size), plain = n => n.replace(/ \(.*\)$/, "");
  const words = { town: pick(s.towns, r), member: plain(names[0]), other: plain(names[1]), album: b.album, song: b.songs?.length ? pick(b.songs, r) : b.album, venue: b.venue };
  const tell = list => pick(list, r).replace(/\{(\w+)\}/g, (_, key) => words[key]);
  return { members: names.map((n, i) => [n, jobs[i]]), start: tell(s.start), middle: tell(s.middle), end: tell(s.end) };
}
