import { SPELLINGS, accepts, norm } from './words.js';

// Word pairs for Imposter. Each line is `word | word | Category`: two related
// but clearly different things, plus the category an imposter sees in "No
// word" mode. Which of the two the table gets is decided every round.
//
// Other ways of saying a word follow it after slashes ("pani puri/golgappa").
// They count as that word when a clue or a chat line gives it away, and when
// a caught imposter guesses it. The first form is the one players see.

export interface WordPair {
  a: string[]; // [shown form, ...other forms]
  b: string[];
  cat: string;
}

export interface Pack {
  label: string;
  pairs: WordPair[];
}

const EVERYDAY = `
coffee | tea | Hot drinks
milkshake | smoothie | Blended drinks
lemonade | soda | Cold drinks
pizza | burger | Fast food
pancake | waffle | Breakfast
sushi | ramen | Japanese food
ketchup | mustard | Sauces
butter | cheese | Dairy
apple | pear | Fruit
orange | lemon | Citrus
strawberry | cherry | Red fruit
cat | dog | Pets
lion | tiger | Big cats
dolphin | shark | Sea creatures
eagle | owl | Birds of prey
bee | wasp | Buzzing insects
spider | scorpion | Creepy crawlies
bicycle/bike/cycle | motorbike/motorcycle | Two wheels
train | plane/aeroplane/airplane | Ways to travel
beach | swimming pool/pool | Places to swim
mountain | volcano | Landforms
rain | snow | Weather
sun | moon | In the sky
piano | guitar | Instruments
tennis | badminton | Racket sports
doctor | nurse | Hospital jobs
teacher | principal | School staff
pilot | astronaut | Flying jobs
chef/cook | waiter | Restaurant jobs
pen | pencil | Writing tools
laptop | tablet | Gadgets
clock | watch | Telling time
chair | sofa/couch | Furniture
shower | bathtub/bath tub | Bathroom
fork | spoon | Cutlery
fridge/refrigerator | oven | Kitchen appliances
umbrella | raincoat | Rain gear
boots | sandals | Footwear
hat/cap | helmet | Headwear
birthday | wedding | Celebrations
halloween | christmas/xmas | Holidays
cinema | theatre/theater | Places to see a show
library | bookshop/bookstore | Places full of books
zoo | aquarium | Animal attractions
castle | palace | Royal buildings
ghost | zombie | Spooky things
vampire | werewolf | Monsters
dragon | dinosaur | Giant beasts
wizard | magician | Magic
pirate | sailor | Life at sea
robot | alien | Sci-fi
candle | lamp | Light sources
soap | shampoo | Bath time
summer | winter | Seasons
cupcake | muffin | Bakery
popcorn | chips/crisps | Snacks
salt | sugar | Kitchen staples
honey | jam | Spreads
hotel | hostel | Places to stay
surfing | skiing | Board sports
mirror | window | Glass
wallet | purse | Carrying money
ring | necklace | Jewellery
perfume | deodorant | Smelling nice
star | planet | Space
earthquake | tornado | Disasters
river | lake | Fresh water
beard | moustache/mustache | Facial hair
sneeze | cough | Sick noises
dream | nightmare | Sleep
homework | exam | School stress
elevator/lift | escalator | Going up
bridge | tunnel | Crossings
newspaper | magazine | Reading
pillow | blanket | Bedding
broom | mop | Cleaning
hammer | screwdriver | Tools
balloon | bubble | Floating things
drone | helicopter | Flying machines
camping | picnic | Days out
`;

// Indian life: food, festivals, cricket, the movies, home and travel.
const DESI = `
chai | coffee | Hot drinks
lassi | chaas/chhaas/chaach/buttermilk | Dahi drinks
nimbu pani/nimbu paani/shikanji | jaljeera/jal jeera | Summer coolers
coconut water/nariyal pani/nariyal paani | sugarcane juice/ganne ka ras | Roadside drinks
samosa | kachori | Fried snacks
pani puri/golgappa/gol gappa/puchka | bhel puri/bhel | Chaat
vada pav/wada pav | pav bhaji | Mumbai street food
momos | spring roll | Street snacks
biryani/biriyani/briyani | pulao/pulav/pilaf | Rice dishes
dosa | idli/idly | South Indian breakfast
paratha/parantha | naan/nan | Indian breads
rajma | chole/chhole/chana | Curries
paneer | tofu | Protein
gulab jamun | rasgulla/rasgolla/rosogolla | Syrupy sweets
jalebi/jilebi | laddoo/ladoo/laddu | Mithai
kulfi | ice cream | Frozen desserts
achaar/achar/pickle | chutney/chatni | On the side
paan | supari | After dinner
pakora/pakoda/bhajiya | vada/wada | Monsoon snacks
poha | upma | Breakfast
kheer/payasam | halwa/halva | Desserts
ghee | malai | Dairy
diwali/deepavali | holi | Festivals
raksha bandhan/rakhi | bhai dooj/bhaiya dooj | Sibling festivals
garba | dandiya | Navratri dances
mehendi/mehndi/henna | haldi | Wedding rituals
diya | candle | Festive lights
sparkler/phuljhadi | firecracker/patakha/cracker | Diwali night
kite/patang | manjha/manja | Sankranti
shaadi/shadi | sagai/engagement | Family functions
baraat/barat | sangeet | Wedding nights
saree/sari | lehenga/lehnga | Outfits
kurta | sherwani | Menswear
dupatta/chunni | shawl | Drapes
bindi | tilak | Forehead marks
bangles/chudiyan | anklet/payal | Jewellery
cricket | kabaddi | Sports
sixer/six | boundary/four | Big hits
bowler | batsman/batter | Cricket roles
umpire | commentator | Cricket
carrom | ludo | Indoor games
gilli danda/gulli danda | kho kho | Street games
hero | villain | Filmi roles
interval | climax | Movie moments
auto/rickshaw/auto rickshaw | taxi/cab | Rides
local train/local | metro | City trains
railway station/station | bus stand/bus stop | Travel hubs
dhaba | canteen | Places to eat
kirana store/kirana | supermarket | Shops
pressure cooker/cooker | mixer grinder/mixie | Kitchen machines
tawa/tava | kadhai/kadai/karahi | Cookware
chappal | jutti/juttis/mojari | Footwear
jhadu/jhaadu | pocha/pochha | Cleaning day
cooler | ceiling fan/pankha | Summer relief
inverter | generator | Power cuts
monsoon | winter | Seasons
gulal/abir | pichkari/pichkaari | Holi
goa | manali | Holiday spots
taj mahal | red fort/lal qila | Monuments
mumbai/bombay | delhi/dilli | Big cities
tuition | coaching | After-school classes
engineer | doctor | Parents' dream jobs
arranged marriage | love marriage | Getting hitched
saas | bahu | TV serials
sasural/sasuraal | mayka/maika | Family homes
dhol | tabla | Drums
bhangra | kathak | Dances
antakshari/antaakshari | dumb charades/charades | Party games
mango/aam | papaya/papita | Fruits
toll plaza | petrol pump | Highway stops
bollywood | hollywood | Film industries
lungi | dhoti | Wraps
`;

// 18+ — explicit on purpose, with Hinglish, for adult groups; only used when
// the host picks it. No slurs, and no words that are mainly insults.
const ADULT = `
dildo | vibrator | Sex toys
condom/rubber/nirodh | lube/lubricant | Bedside drawer
boobs/tits/breasts/chuche | butt/ass/booty/bum/gaand/pichwada | Curves
penis/dick/cock/willy/lund/lauda | vagina/pussy/chut | Private parts
balls/testicles/nuts/tatte | nipples | Sensitive spots
blowjob | handjob | Favours
doggy style/doggy | missionary | Positions
cowgirl | sixty nine | Fancy positions
threesome | orgy | Group fun
strip tease | lap dance | Private shows
stripper | porn star | Adult jobs
porn/porno | sex tape | Adult videos
sexting | phone sex | Remote fun
dick pic | nude selfie/nudes | Risky photos
love bite/hickey | scratch marks | Marks left behind
bra | thong | Underwear
lingerie | nightie/nighty | Bedroom wear
blindfold | handcuffs | Kinky gear
whip | paddle | Spanking gear
bondage | roleplay/role play | Kinks
suhagraat | honeymoon | After the wedding
kama sutra | tantra | Ancient arts
foreplay | making out/make out | Warming up
orgasm/climax | afterglow | The big finish
masturbate/masturbation/muth/fap | wet dream | Alone time
horny | tharki | Feeling frisky
virgin/virginity | first kiss | Firsts
shilajit | blue pill/viagra | Stamina boosters
chumma/kiss | jhappi/hug | Desi affection
nanga/naked | chaddi/underwear | Getting undressed
jhaant/pubes | bikini wax | Down-there grooming
one night stand | friends with benefits | Casual flings
quickie | all nighter | How long?
walk of shame | hangover | Next morning
strip club | bachelor party | Wild nights
backseat | hotel room | Where it happens
moaning | dirty talk | Bedroom noises
twerking/twerk | pole dance/pole dancing | Sexy moves
skinny dipping | streaking | Bare in public
spanking/spank | tickling | Bedroom play
sugar daddy | cougar | Age gaps
ex | booty call | Late-night texts
kinky | vanilla | Bedroom styles
dominant/dom | submissive/sub | Power play
boner/erection/hard on | camel toe | Awkward bulges
sex on the beach | screaming orgasm | Naughty cocktails
pregnancy test | morning after pill | Oops moments
chudai | romance | Love or lust
`;

function parse(src: string): WordPair[] {
  const out: WordPair[] = [];
  for (const line of src.split('\n')) {
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length !== 3) continue;
    const forms = (p: string) => p.split('/').map((w) => w.trim()).filter(Boolean);
    out.push({ a: forms(parts[0]!), b: forms(parts[1]!), cat: parts[2]! });
  }
  return out;
}

export const PACKS: Record<string, Pack> = {
  everyday: { label: 'Everyday', pairs: parse(EVERYDAY) },
  desi: { label: 'Desi', pairs: parse(DESI) },
  adult: { label: '18+', pairs: parse(ADULT) },
};

/**
 * accepts(), plus plurals of short words: accepts() leaves those alone so a
 * guess of "as" never counts for "ass", but a whole "teas" is still "tea".
 */
function same(form: string, text: string): boolean {
  if (accepts(form, text)) return true;
  const f = norm(form);
  const t = norm(text);
  return f.length > 1 && (t === `${f}s` || t === `${f}es`);
}

/**
 * Does `text` name the word in any of its forms? Every run of words is tried
 * on its own, so a plural inside a longer line ("two samosas") counts too.
 */
export function names(forms: readonly string[], text: string): boolean {
  const toks = norm(text).split(' ').filter(Boolean);
  for (let i = 0; i < toks.length; i++)
    for (let j = i + 1; j <= Math.min(toks.length, i + 5); j++) {
      const run = toks.slice(i, j).join(' ');
      if (forms.some((f) => same(f, run))) return true;
    }
  return false;
}

const FILLER = new Set(['a', 'an', 'the', 'it', 'its', 's', 'is', 'i', 'think', 'guess', 'maybe', 'my', 'was']);

/**
 * Is this one guess at the word? As forgiving as names() (case, spacing, a
 * plural, other spellings, a leading "it's" or "I think"), but it has to be a
 * single guess: "coffee tea chai" names three things and counts for none.
 */
export function guessed(forms: readonly string[], text: string): boolean {
  const toks = norm(text).split(' ').filter(Boolean);
  let k = 0;
  while (k < toks.length - 1 && FILLER.has(toks[k]!)) k++;
  const tries = [toks.join(' '), toks.slice(k).join(' ')].filter(Boolean);
  return forms.some((f) => {
    const most = Math.max(...[f, ...(SPELLINGS[f] ?? [])].map((x) => norm(x).split(' ').length));
    return tries.some((g) => g.split(' ').length <= most && same(f, g));
  });
}
