"use strict";
/*
  Illustrations. The one shown is chosen by matching words in the band name,
  then the album title.

  Each entry is:  name: ["words that trigger it", "drawing"]
  Words marked ~ are only used when nothing else in the text matches, so
  "Hot Desk Sadness" gets a desk phone rather than something merely hot.
  Drawings are parts split by "|", on a sheet from -100 to 100 each way.
  A part is a colour (a, b, c = palette colours, l = light, k = dark, - = just a line)
  then either an SVG path or "o x y radiusX radiusY" for an oval.
  A leading "=" draws the part again as a mirror image.
*/
const ART = {
  egg: ["egg eggs eggnet omelette merengue pancake custard yeast", "l M-88 0C-96-50-50-84-6-78C40-92 94-60 86-10C100 40 60 84 10 74C-40 92-84 50-88 0z|a o 4 -4 38 36|l o -10 -18 10 7"],
  ham: ["ham meat meatball calf tikka chicken schnitzel kebab gravy ~fat bacon", "l M-40 36L-74 66C-92 58-100 80-84 86C-84 104-60 102-60 82L-28 54z|a M-52 8C-60-50-10-90 40-72C92-54 100 2 68 38C36 72-10 78-42 54C-56 42-54 26-52 8z|b o 32 -18 36 30|l o 32 -18 12 11|- M-34 6C-34-20-20-42 0-52"],
  goose: ["goose emu", "c M-6 66L-10 92H-34V98H0L6 66zM26 66L24 92H2V98H34L40 62z|l M-70 28C-60 72 20 84 70 40C86 24 96 0 98-16C70 2 50-6 30-4C0-2-14 0-20-10C-26-30-8-44-12-66C-16-94-60-98-66-66C-66-42-46-36-50-10C-54 6-72 8-70 28z|c M-64-74L-99-60L-62-50z|k o -42 -70 5|b M-12 20C10 2 50 8 78 10C60 42 8 54-12 20z"],
  fox: ["fox taxidermy badger badgers", "a M0 90L-34 54C-70 38-92 8-88-12L-84-92L-34-48Q0-58 34-48L84-92L88-12C92 8 70 38 34 54z|=l M-3 84L-34 54C-62 42-80 20-86 0C-56-8-20 12-3 44z|=k M-72-66L-73-32L-46-44z|k o 0 82 14 11|=k o -36 2 8 10"],
  taco: ["taco tacos naan", "=b M-70 6C-84-20-60-26-62-44C-40-40-44-66-22-62C-14-80 0-70 4-60V20z|c o -36 -34 13 13|c o 6 -52 14 13|c o 44 -34 13 13|a M-96 50C-90-34 90-34 96 50Q96 62 84 62H-84Q-96 62-96 50z|- M-60 26l8 6M-20 8l8 8M30 14l10-6M56 38l8-8M-6 42l10 4"],
  house: ["bungalow conservatory shed ~airing room garage avenue boulevard hall caravan barnyard greggs", "b M44-74H66V-20H44z|l M-76 74V-14H76V74z|a M-96-8L0-82L96-8L84 8L0-56L-84 8z|c M-16 74V20H16V74z|b M-62 14H-32V44H-62zM32 14H62V44H32z|- M-47 14V44M47 14V44M-62 29H-32M32 29H62|k o 8 50 3"],
  turnip: ["turnip turnips parsnip parsnips radish radishes marrow marrows asparagus lentils compost salad", "c M-4-28C-10-60-40-60-46-88C-18-90-4-66 0-30C4-70 12-90-2-99C26-94 26-60 8-28C18-60 40-62 54-80C54-50 34-40 8-26z|l M-52-4C-56 44-16 58 0 98C16 58 56 44 52-4C40-38-40-38-52-4z|a M-52-4C-40-38 40-38 52-4C52 16 30 24 0 22S-52 16-52-4z|- M-32 38h16M12 46h14M-10 64h14"],
  teapot: ["teapot teatime kettle soup teacup porridge", "a M54-14C98-30 98 46 48 40L50 24C74 26 76-4 54 2z|a M-54 0C-76-4-74-40-98-46L-90-58C-62-54-60-20-48-16z|b M-58 10C-58-48 58-48 58 10C58 70-58 70-58 10z|c M-34-34C-30-54 30-54 34-34z|a o 0 -58 11 10|l o -4 14 26 22|- M-34 56H34"],
  mushroom: ["mushroom mushrooms ~cosmic ~foraged trowel ~fantasy ~tuesday", "l M-22 0Q-12 50-30 90H30Q12 50 22 0z|a M-92 10C-88-84 88-84 92 10Q0 40-92 10z|l o -44 -22 16 14|l o 6 -46 17 13|l o 48 -14 14 12|l o -4 2 11 8"],
  bin: ["bin bins ~stink ~rancid ~detritus ~gas ~unpaid ~rejects ~crevicel", "k o -40 86 13 13|k o 40 86 13 13|a M-62-52H62L48 84H-48z|b M-72-74H64Q78-74 76-54H-72z|k M64-74H88V-62H70z|- M-30-34L-24 66M0-34V66M30-34L24 66"],
  cone: ["cone cones roundabout bypass parking ~emergency hazard police lollipop", "a M-15-90H15L58 72H-58z|l M-27-42H27L36-8H-36zM-45 22H45L53 52H-53z|b M-88 70H88V92H-88z"],
  sock: ["sock socks foot verruca slipper itchy", "a M-26-92H26V14Q32 34 70 40Q94 46 86 78Q84 88 72 88H-20Q-44 86-40 56z|b M-32-92H32V-66H-32z|c M58 38Q50 62 60 88H72Q84 88 86 78Q94 46 70 40zM-41 60Q-10 60-8 88H-20Q-44 86-41 60z|- M-28-48H26M-30-32H26"],
  banana: ["banana bananas bananarama", "a M52-84C74 10 10 84-78 62C-90 58-92 46-82 42C-20 36 26-10 34-82z|b M32-98H54V-78L34-76z|- M44-60C46 10-4 58-66 54"],
  lemon: ["lemon citrus zest tangerine", "c M16-48C24-88 60-92 90-84C80-54 50-40 16-48z|a M-92 38C-80 26-86 4-66-20C-40-54 20-64 54-34C70-20 84-24 92-12C84-2 90 16 74 40C44 78-20 84-54 60C-68 50-82 52-92 38z|l M-50-6C-40-24-22-34-6-36L-4-26C-20-22-32-12-40 2z"],
  sandwich: ["sandwich sandwiches lunch lunchtime rations miguel buffet", "b M-92 18H92L78 42L50 28L20 46L-14 28L-46 46L-76 30z|c M-84 8H84V22H-84z|a M-80 6C-104-60 104-60 80 6z|l M-84 44H84Q86 72 66 72H-66Q-86 72-84 44z|- M-40-22l10-4M0-30h10M38-20l10 4M-10-12h10"],
  biscuit: ["biscuit biscuits crumpet flapjack crisps smells cookie fondue peanut doughnut", "a o 0 0 88 86|b o -34 -34 13 12|b o 26 -44 10 10|b o 44 8 14 12|b o -6 6 12 11|b o -46 28 11 10|b o 12 50 13 11|- M-66-6l4-8M8-70l10 2M-22 62l8 6M62-26l4 10"],
  wizard: ["wizard warlock magician ~haunted ~unholy hat", "l M-46 26C-60 70-20 90 0 99C20 90 60 70 46 26z|b M-28 14H28V38H-28z|a M-78 22C-40 6-26-50-4-98C24-92 36-60 28-52C22-60 12-62 8-62C24-20 40 8 78 22Q0 44-78 22z|c M-10-26L-5-14L8-14L-2-6L2 8L-10 0L-21 8L-17-6L-28-14L-15-14z|=k o -13 42 4 5|- M-12 58Q0 66 12 58"],
  goat: ["goat goats goatie ~beast ~abyss ~blackened kid shepherds", "=b M-24-40C-50-90-96-60-88-10C-84 12-66 14-64 0C-76-20-66-48-40-26z|=a M-32-14L-78 6L-70 24L-30 14z|a M-34-40Q0-60 34-40C40 0 26 40 18 62H-18C-26 40-40 0-34-40z|l M-12 60C-14 80-4 86 0 99C4 86 14 80 12 60z|=k o -17 -8 6 8|=k o -7 46 3 4|- M-8 56H8"],
  skull: ["skull crypt tomb ~dread deathwish ~terminal ~morons funeral ~decay sump ~sorrow ~remnants", "l M-74-16C-76-108 76-108 74-16C74 12 58 22 48 32V66H-48V32C-58 22-74 12-74-16z|=k o -33 -10 20 22|k M0 14L-11 34H11z|- M-24 48V66M-8 48V66M8 48V66M24 48V66|b M-40 72H40V88Q0 104-40 88z"],
  snake: ["snake serpent tangent ~spiral ~feral", "a M-70 86C-108 76-96 26-50 28C-10 30 34 40 34 12C34-6-20-2-44-20C-76-46-46-96 8-92C44-90 74-82 76-60C74-42 40-44 14-56C-8-62-26-54-16-42C0-26 74-34 76 14C78 72 10 62-46 60C-66 60-60 82 40 78V90z|k o 44 -68 5|c M74-62L98-70L90-58L98-50L74-54z|- M-30-28l-8 10M4-18l-2 12M50-8l-8 10M60 24l-14-4M24 48l-2-12M-18 46l2-14M-50 44l-2-14"],
  cat: ["panther ocelot cat hamster ferret otter otters lion ~king ~absolute", "a M-70-92L-24-66Q0-72 24-66L70-92L80-6C82 56 40 84 0 84S-82 56-80-6z|=b M-62-72L-64-42L-40-58z|=l o -34 -8 18 15|=k o -34 -8 6 14|c M-11 18H11L0 32z|- M0 32V44M0 44Q-14 58-26 46M0 44Q14 58 26 46M-40 30L-96 22M-40 38L-94 46M40 30L96 22M40 38L94 46"],
  bird: ["bird raven wren wrens crow owls crevice falcon pigeon peacock peacocks", "k M-6 60L-12 92H4L6 60zM18 58L18 92H34L30 54z|a M-60-56C-50-90 0-90 12-50C22-20 60 10 96 60C60 60 40 74 0 70C-50 66-70 20-60-56z|c M-58-62L-96-44L-58-38z|l o -30 -56 11 11|k o -31 -56 5 5|b M-14-10C16-6 46 20 66 48C20 54-14 34-14-10z"],
  tooth: ["dentist molar dentists tooth dentist's laser", "l M-66-40C-64-92-20-84 0-72C20-84 64-92 66-40C68 0 50 16 44 60C40 96 18 98 14 62C10 32-10 32-14 62C-18 98-40 96-44 60C-50 16-68 0-66-40z|- M-28-60Q0-42 24-58|a M44-92l7 17l17 7l-17 7l-7 17l-7-17l-17-7l17-7z"],
  moustache: ["moustache manscaping beard mustard hair gent", "a M0-14C-16-44-56-40-66-8C-72 8-84 12-98 2C-94 44-30 52 0 16C30 52 94 44 98 2C84 12 72 8 66-8C56-40 16-44 0-14z|=- M-14 6C-34 26-60 24-78 20"],
  shades: ["sunglasses ~swag cop detective ~midnight ~cool smoulder skin optician", "a M-98-40H98V-22L88-18C86 40 24 48 10-14Q0-24-10-14C-24 48-86 40-88-18L-98-22z|k M-78-22H-20C-26 24-70 26-78-22zM78-22H20C26 24 70 26 78-22z|l M-66-14H-52L-42 8L-52 10zM32-14H46L56 8L46 10z"],
  car: ["car hatchback ~drive tesco multi-storey cab satnav ~leaving", "a M-96 40V4C-90-8-70-10-54-14L-30-46Q-24-54-12-54H30Q42-54 50-44L70-14C90-10 98 0 96 40z|l M-38-14L-20-40H2V-14zM12-14V-40H32L50-14z|k o -52 42 23 23|k o 52 42 23 23|l o -52 42 9 9|l o 52 42 9 9|c M82-4H96V12H82z|- M-90 16H90"],
  phone: ["phone pager fax text chat wi-fi desk button call ~mum", "k M22-98H36V-60H22z|a M-42-66Q-42-76-32-76H32Q42-76 42-66V88Q42 98 32 98H-32Q-42 98-42 88z|l M-28-60H28V-20H-28z|b M-28-6H-12V8H-28zM-8-6H8V8H-8zM12-6H28V8H12zM-28 18H-12V32H-28zM-8 18H8V32H-8zM12 18H28V32H12zM-28 42H-12V56H-28zM-8 42H8V56H-8zM12 42H28V56H12z|c M-20 68H20V82H-20z"],
  calculator: ["calculator accountant invoice spreadsheet admin ombudsman notary fines ~overdue numbers", "a M-62-90H62V90H-62z|l M-46-74H46V-34H-46z|b M-46-20H-20V0H-46zM-13-20H13V0H-13zM-46 12H-20V32H-46zM-13 12H13V32H-13zM-46 44H-20V72H-46zM-13 44H13V72H-13z|c M20-20H46V0H20zM20 12H46V72H20z|- M26-62V-46M38-62V-46M10-62V-46"],
  toaster: ["toaster ~electric ~electrical toast ~hot microwave", "l M-48-30V-66C-62-88-6-92-8-66V-30zM8-30V-66C-6-88 50-92 48-66V-30z|a M-80 64V-10Q-78-40-50-40H50Q78-40 80-10V64z|k M-62 64H-38V78H-62zM38 64H62V78H38z|b M80-6H94V12H80z|- M-60 36H60M-60 20H60|c o 0 -8 12 12"],
  dolphin: ["dolphin haddock haddocks fish walrus walruses leviathan ~smooth aqua sea-monkey grimsby", "a M-98 30C-80 20-74-60 10-62C24-84 40-86 50-84C46-70 48-60 50-52C78-34 84 0 78 40C92 50 98 66 90 80C76 70 66 66 52 72C44 78 34 82 24 80C30 64 40 56 56 44C40 14 10 14-20 24C-24 44-40 54-54 52C-52 42-50 36-50 26C-66 34-82 40-98 30z|l M-84 30C-60 28-30 4 6 10C-14 14-50 34-84 30z|k o -50 -4 5 6"],
  floppy: ["floppy disk disko ~cyber ~hyper ~insert vector eighty", "a M-80-80H62L82-60V82H-80z|l M-52 6H52V82H-52z|b M-40-80H36V-24H-40z|k M10-72H26V-34H10z|- M-38 28H38M-38 44H38M-38 60H20"],
  cutlery: ["knife knives spoon spoons fork restaurant ~catering ~smash ~give spatula", "a M-62-94H-54V-54H-48V-94H-40V-54H-34V-94H-26V-44Q-28-26-36-22V84Q-44 100-52 84V-22Q-60-26-62-44z|b M26-94C58-80 66-30 56 6H42V84Q34 100 26 84z|- M36-70C46-50 46-30 44-6"],
  trousers: ["trousers pants cargo tracksuit denim hollyoaks trews mastertrousers waistcoats", "a M-50-90H50L64 92H14L0-24L-14 92H-64z|b M-51-90H51L53-70H-53z|- M0-70V-24M-48-60Q-26-50-24-70M48-60Q26-50 24-70M-60 78H-16M60 78H16|c o 0 -80 5 5"],
  jumper: ["jumper cardigan tunic tug vests fleeces jackets puffa suits turtleneck woollen velcro tracksuits snood", "a M-40-72L-92-20L-68 14L-48-4V84H48V-4L68 14L92-20L40-72Q0-44-40-72z|b M-40-72Q0-44 40-72L30-84Q0-66-30-84z|c M-48 14L-32 28L-16 14L0 28L16 14L32 28L48 14V34L32 48L16 34L0 48L-16 34L-32 48L-48 34z|- M-48 72H48"],
  shoe: ["shoe shoes sandals ~safety trainer ~kick ~grounded ~barefoot ~dance", "a M-90 40V-44Q-68-34-46-50L-6-12Q30 14 70 14Q96 18 94 40z|b M-94 38H96V62H-94z|l M-46-50L-34-62L8-20L-6-12z|c M-88-8L-44-14L-20 38H-46z|- M-30-32l12-10M-18-22l12-10"],
  ladybird: ["ladybird beetle scabs bug ~bewildered moth beekeepers", "=- M-14-70C-20-90-34-92-42-90|=- M-60-20L-90-34M-68 14H-98M-58 44L-86 66|k M-34-40C-34-84 34-84 34-40z|a o 0 14 66 66|- M0-50V80|=k o -30 -12 12 12|=k o -38 28 12 12|=k o -16 54 10 10|=l o -14 -60 6 7"],
  shell: ["scallop shell ~sophisticated beach miami surf", "b M-28 62H28L38 84H-38z|a M0 70C-20 70-40 60-60 38C-100 10-94-24-76-30C-80-56-54-72-42-62C-34-88-8-92 0-78C8-92 34-88 42-62C54-72 80-56 76-30C94-24 100 10 60 38C40 60 20 70 0 70z|- M0 62V-66M-12 60L-38-50M12 60L38-50M-24 54L-70-20M24 54L70-20"],
  snail: ["snail snails ~sleepy ~little slippery newts slug ~lukewarm", "b M-94-20C-96-40-70-44-62-24C-54 4-50 40-30 40H60C80 40 94 52 98 70H-50C-78 70-88 20-94-20z|- M-86-34L-96-70M-72-36L-66-74|k o -96 -74 5 5|k o -66 -78 5 5|a o 16 -8 56 54|- M16-8C10-20 32-26 38-8C44 20 0 32-14 4C-26-34 30-56 56-28"],
  lobster: ["lobster lobsters crab pinch crimson claw", "=a M-26-26C-50-30-56-46-52-58C-86-50-96-92-60-98C-64-84-56-78-48-78C-44-90-36-92-28-88C-14-70-26-54-38-54C-40-44-30-40-18-40z|=- M-26-6L-62-14M-26 10L-66 14M-24 26L-58 42M-10-46C-14-70-10-84-4-96|a M-24-42Q0-60 24-42L28 20L16 66H-16L-28 20z|b M-14 64H14L34 92Q0 104-34 92z|- M-26 20H26M-22 36H22M-18 52H18|=k o -10 -36 4 5"],
  snowman: ["snowman ~frostbitten ~winter ~winters brrr snow", "l o 0 46 50 46|l o 0 -34 34 34|a M-26-62H26V-98H-26z|a M-42-66H42V-56H-42z|c M0-32L-38-22L0-20z|=k o -12 -42 4 5|k o 0 30 4 4|k o 0 52 4 4|b M-32-10Q0 10 32-10L36 4Q28 10 22 10L28 42H12L8 14Q-20 14-36 4z"],
  lips: ["lips kiss ~kinky ~squishy lick wink ~baby kissing jizzy ~girl", "a M-94 0C-60-34-40-60-20-54Q0-48 0-42Q0-48 20-54C40-60 60-34 94 0C60 50 30 60 0 60S-60 50-94 0z|k M-74 0C-40-10-20-14 0-8C20-14 40-10 74 0C40 24 20 26 0 26S-40 24-74 0z|l M-50-6C-30-12-16-12 0-8C16-12 30-12 50-6Q30 6 0 6T-50-6z"],
  heart: ["heart love heartthrob crush swoon dreamboat blush cuddle ~forever ~sadness ~regret ~apology ~gentle ~tears", "a M0 84C-110 10-104-72-50-72C-20-72-4-54 0-36C4-54 20-72 50-72C104-72 110 10 0 84z|l M-74-22C-74-44-62-54-48-56L-46-44C-56-42-62-34-62-20z"],
  octopus: ["octopus tentacles octet ~attached tentacle squid ~multiple stickiness", "=b M-24 20C-34 60-60 40-66 58C-72 82-94 78-96 62C-98 90-60 104-50 74C-40 66-10 70-6 30z|=a M-14 26C-14 60-30 70-34 82C-30 98-12 92-10 80C-2 66 0 50 0 30z|a M-52-20C-52-100 52-100 52-20C52 10 40 34 0 36S-52 10-52-20z|=l o -20 -22 13 15|=k o -18 -20 6 8|- M-10 8Q0 16 10 8"],
  eye: ["eye ~mind vision invisible scallops ~hour ~seen crevice ~standoff ~mystery", "l M-96 0Q0-86 96 0Q0 86-96 0z|a o 0 0 40 40|k o 0 0 20 20|l o 9 -11 8 8|=- M-52-44L-64-66M-22-56L-28-82"],
  drum: ["drum drummer beat ~rhythm bongo ~boom ~syncopated ~polyrhythmic ~sweaty ~season", "=c M-70-92L-60-98L10-34L4-26z|b M-70-20V46C-70 84 70 84 70 46V-20z|l M-70-20C-70-54 70-54 70-20S-70 14-70-20z|- M-70 4L-44 66L-20 14L0 74L20 14L44 66L70 4"],
  trumpet: ["trumpet fluegel arkestra ensemble quartet septet ~scramble ~modal miles whistle flute ~loudly", "a M40-14C64-20 74-40 80-62H92V54H80C74 32 64 12 40 6z|a M-92-12H40V6H-92zM-98-18H-86V12H-98z|b M-44-34H-34V34H-44zM-20-34H-10V34H-20zM4-34H14V34H4z|- M-56 6C-76 6-76 40-56 40H18C38 40 38 6 20 6|c M-48-46H-30V-36H-48zM-24-46H-6V-36H-24zM0-46H18V-36H0z"],
  guitar: ["guitar banjo bass fretless bongos strum ~handful harmonium songs semitones", "b M-9-80H9V10H-9z|c M-15-99H15L11-76H-11z|a M-28-10C-56-10-56 24-38 30C-70 40-66 96 0 96S70 40 38 30C56 24 56-10 28-10z|k o 0 34 15 15|b M-22 68H22V78H-22z|- M-4-76V68M4-76V68"],
  mic: ["mic mc singer vocal dj tune ~lobby ~whispers ~fame ~liam", "a o -30 -48 42 40|- M-62-72L4-24M-68-44L-28-12M-34-88L10-58M-66-28L-8-86M-46-14L10-70|b M-14-16L4-34L72 74Q74 92 56 90z|c M8 18L22 6L30 18L15 31z"],
  umbrella: ["umbrella drizzle rain ~overcast mist weather pac-a-mac sog forecast brolly", "k M-4-80H4V74C4 104-40 100-38 74H-28C-28 86-6 88-6 74z|a M-94 6C-88-104 88-104 94 6C78-10 58-10 46 6C36-10 14-12 0 4C-14-12-36-10-46 6C-58-10-78-10-94 6z|- M0-76C-34-60-44-30-46 6M0-76C34-60 44-30 46 6"],
  candle: ["candle lantern ~burning wax monolith cathedral hymn hymns ~poorly throne", "c M0-99C30-70 24-44 0-42C-24-44-26-66 0-99z|a M0-76C12-62 12-50 0-48C-12-50-12-62 0-76z|l M-26-34H26V68H-26z|l M-26-34H26V-6Q20 14 14-4Q6-10 4 20Q-4 30-8 2Q-18-6-26 8z|b M-66 66H66Q60 94 0 94T-66 66z|- M0-44V-34"],
  radiator: ["radiator condensation bottle-bank damp mildew moist soggy bath", "a M-84-46H84V52H-84z|b M-72-60H-50V66H-72zM-41-60H-19V66H-41zM-10-60H12V66H-10zM21-60H43V66H21zM52-60H74V66H52z|k M-66 66H-56V84H-66zM58 66H68V84H58z|c M84 32H98V48H84z"],
  trolley: ["trolley supermarket carpet warehouse shop sandals wheelbarrow", "a M-66-54H88L70 20H-50z|- M-98-80H-76L-46 44H72M-24-54L-18 20M10-54V20M44-54L38 20M-60-30H82M-55-6H76|k o -32 70 14 14|k o 56 70 14 14"],
  bus: ["bus ~pass speedboat charter dent wheels ~expedition ~trip leeds", "a M-92-64Q-92-74-80-74H76Q92-74 92-56V50H-92z|l M-78-58H-46V-18H-78zM-38-58H-6V-18H-38zM2-58H34V-18H2zM44-58H78V-10H44z|b M-92-4H40V12H-92z|k o -50 52 22 22|k o 52 52 22 22|l o -50 52 8 8|l o 52 52 8 8"],
  loaf: ["loaf bread ~secret pastry scotch", "a M-86 60V-6C-112-60-60-76-30-66C-10-80 20-80 34-66C70-76 108-54 86-4V60z|l M-70 48V-10C-86-44-56-58-30-50C-10-62 14-62 30-50C54-58 86-42 70-8V48z|- M-30-16L-10-30M6 0L30-18M-40 24L-16 6M10 34L36 14"],
  croissant: ["croissant strudel waffle halloumi pesto french", "a M-92 46C-100-10-60-66 0-66S100-10 92 46C74 56 60 40 52 18C40-4 20-10 0-10S-40-4-52 18C-60 40-74 56-92 46z|- M-30-60C-20-40-22-24-28-6M30-60C20-40 22-24 28-6M-72-30C-54-20-50-4-50 14M72-30C54-20 50-4 50 14"],
  tortoise: ["tortoise ~ancient ~eternal turtle ~slow ~hour cowabunga", "b M-84 46C-86 20-60 20-54 40zM-50 40H-18V78H-46zM26 40H56V78H30z|b M54 30C54-20 98-24 98 4C98 26 80 34 78 46z|k o 84 0 5 5|a M-70 44C-70-70 66-70 68 44z|- M-30 44L-18 0L20 0L34 44M-18 0L-34-32M20 0L36-32|c M-76 40H72V54H-76z"],
  hedgehog: ["hedgehog hedgehogs ~barnaby prickly spiky moles", "a M-40 62L-92 48L-66 34L-96 14L-64 8L-84-20L-52-18L-58-52L-28-36L-20-70L4-42L24-66L36-34L60-46L58-14L70 62z|l M34 62C26 20 40-10 56-10C66 20 80 34 98 44C96 60 80 62 70 62z|k o 97 44 6 6|k o 64 22 5 6|b M-30 62H-8V74H-30zM34 62H56V74H34z"],
  bottle: ["bottle cologne cream liquids aroma moisturised lotion pickle marmalade custard-jar vomit whiskey dish", "k M-14-98H14V-78H-14z|c M-18-80H18V-62H-18z|a M-18-62H18C20-40 50-40 50-10V88Q50 96 42 96H-42Q-50 96-50 88V-10C-50-40-20-40-18-62z|l M-50 8H50V62H-50z|- M-30 26H30M-30 42H14"],
  syringe: ["syringe jabs swabs corona nasal", "b M-8-62H8V-88H26V-98H-26V-88H-8z|l M-24-56H24V46H-24z|a M-24-10H24V46H-24z|b M-40-66H40V-52H-40z|c M-12 46H12L6 62H-6z|k M-2 62H2V99H-2z|- M-24-34H-6M-24-14H-6M-24 6H-6M-24 26H-6"],
  pram: ["pram pramface buggy ~dad ~dave nephewz", "a M-70 0H72C70 44 40 52 0 52S-66 40-70 0z|b M-70-6C-70-60-30-82 4-80V-6z|- M4-6L-30-72M4-6L-64-40M72 0L94-34H80M-40 48L-30 76M40 48L30 76|k o -40 76 17 17|k o 40 76 17 17|l o -40 76 6 6|l o 40 76 6 6"],
  gorilla: ["gorilla ape gremlin landlord caretaker monkey", "a M-76 14C-84-10-60-20-58-40C-52-104 52-104 58-40C60-20 84-10 76 14C74 60 40 90 0 90S-74 60-76 14z|b M-46-22C-44-48-8-46 0-34C8-46 44-48 46-22C46 0 60 12 58 32C54 60 30 74 0 74S-54 60-58 32C-60 12-46 0-46-22z|=k o -21 -18 7 8|=k o -9 18 5 6|- M-34 44Q0 62 34 44M-44-34Q-22-46 0-32Q22-46 44-34"],
  llama: ["llama llamas giraffe giraffes buffalo bizarre", "=b M-26-62L-38-98Q-16-96-12-66z|a M-30-64Q0-80 30-64C40-40 36-30 32-14C44 30 46 60 48 98H-48C-46 60-44 30-32-14C-36-30-40-40-30-64z|l o 0 -18 23 19|=k o -17 -42 5 7|=k o -6 -24 3 3|- M0-20V-10M0-10Q-8-4-12-8M0-10Q8-4 12-8|c M-40 22Q0 40 40 22L43 42Q0 60-43 42z"],
  aubergine: ["aubergine eggplant courgette wiener weiner sausage sausages gherkin paprika ~foreign", "b M34-54L58-94L72-86L54-50z|a M56-52C94-20 60 40 6 78C-40 108-98 78-88 30C-80-14-20-6 20-46z|c M14-46C22-70 56-74 68-40C58-40 58-26 50-24C44-34 40-34 32-28C30-40 24-44 14-46z|l M-70 34C-68 12-44 10-30 2L-26 12C-44 20-56 24-58 38z"],
  cake: ["cake trifle jelly blancmange marzipan crumble pudding trampoline ~wobbly ~party", "a M-50-40C-48-72 48-72 50-40L70 50H-70z|b M-50-40C-48-72 48-72 50-40C40-10 34-28 20-24S-4 0-14-14S-46-14-50-40z|c o 0 -74 14 13|l M-94 48H94Q86 76 50 76H-50Q-86 76-94 48z|- M-44 10L-50 40M0 14V40M44 10L50 40"],
  clock: ["clock ~second ~time ~interim eight ~late punctual ~day ~friday ~tuesday ~minutes", "=b M-74-60C-84-92-40-100-30-78z|k M-60 66L-74 94H-60L-44 76zM60 66L74 94H60L44 76z|a o 0 0 78 78|l o 0 0 60 60|- M0 0V-42M0 0L28 16M0-56V-48M0 56V48M-56 0H-48M56 0H48|k o 0 0 6 6"],
  suitcase: ["~airport suitcase ~back holiday backstreet ~travel ~memories ~list ukulele", "k M-34-74H34V-44H22V-62H-22V-44H-34z|a M-88-46H88V74H-88z|b M-60-46H-42V74H-60zM42-46H60V74H42z|c o -8 16 22 22|l M10-26H36V0H10z|- M-20 16H4M-8 4V28"],
  pasta: ["pasta carbonara spaghetti noodle curry bowl hash stains casserole", "=b M-70-2C-80-50-40-70-20-48C0-84 50-70 40-40C80-50 84-14 70 0z|- M-50-4C-50-40-20-40-20-6M-20-20C-10-60 30-50 20-6M6-30C30-56 60-30 48-4|c o -24 -44 13 12|c o 26 -48 12 12|a M-92-4H92C88 50 50 72 0 72S-88 50-92-4z|l M-34 70H34V84H-34z|- M-70 20Q0 40 70 20"],
  pants: ["speedos nostrils butt pant underwear intimate shirtless", "a M-86-46H86L78 0C40 6 24 28 18 56H-18C-24 28-40 6-78 0z|b M-88-46H88L86-28H-86z|- M0-28V36M-16 40C-16 10-14-8-20-28M16 40C16 10 14-8 20-28|=c o -52 -14 6 6"],
  carrot: ["steak veg apothecary vegetable", "c M20-50C10-80 26-96 40-98C42-80 40-66 34-50C46-76 66-84 84-78C80-62 60-46 40-42z|a M44-44C66-20 30 10-8 44C-40 72-70 92-90 94C-84 70-66 40-36 2C-8-34 20-66 44-44z|- M8-28l14 14M-20 10l16 14M-44 44l12 10"]
};

const ART_WORDS = {};
for (const [icon, [words]] of Object.entries(ART)) for (const w of words.split(" ")) ART_WORDS[w] ??= icon;

// The illustrations that match a piece of text: actual things first, then ~ words.
function artFor(text) {
  const words = text.toLowerCase().split(/[^a-zà-ÿ'-]+/).map(w => w.replace(/'s$|'$/, ""));
  const find = mark => words.flatMap(w => {
    const icon = [w, w.replace(/s$/, ""), w.replace(/es$/, "")].filter(v => Object.hasOwn(ART_WORDS, mark + v)).map(v => ART_WORDS[mark + v])[0];
    return icon ? [icon] : [];
  });
  return [...find(""), ...find("~")];
}

// c = colours {a,b,c,l,k}. outline = outline width (0 for none). solid = draw a plain silhouette in one colour.
// icon is a name from ART, or a combined picture from art-combos.js.
function drawArt(icon, c, outline = 5, solid) {
  return typeof icon === "string" ? drawParts(ART[icon][1], c, outline, solid) : drawCombo(icon, c, outline, solid);
}
function drawParts(drawing, c, outline, solid) {
  const colour = key => solid || c[key];
  const parts = drawing.split("|").map(part => {
    const mirror = part[0] === "=";
    if (mirror) part = part.slice(1);
    const key = part[0], body = part.slice(2);
    const look = key === "-" ? `fill="none" stroke="${colour("k")}"${outline ? "" : ' stroke-width="4"'}` : `fill="${colour(key)}"`;
    let svg;
    if (body[0] === "o") {
      const [x, y, rx, ry = rx] = body.slice(2).split(" ");
      svg = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${look}/>`;
    } else svg = `<path d="${body}" ${look}/>`;
    return mirror ? `${svg}<g transform="scale(-1 1)">${svg}</g>` : svg;
  }).join("");
  return `<g stroke="${outline ? colour("k") : "none"}" stroke-width="${outline}" stroke-linejoin="round" stroke-linecap="round">${parts}</g>`;
}
