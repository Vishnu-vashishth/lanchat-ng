// Words for Word Rush. Every entry is exactly five lower-case letters a-z:
// no proper nouns, no slurs.
//
// ANSWERS are the English words a round can be about: common, everyday and
// never a plain plural. GUESSES is the rest of the dictionary (plurals, verb
// forms, rarer words) that English rounds accept as guesses when the
// Dictionary setting is on. Hinglish and 18+ rounds accept any five letters,
// because people spell those words every which way; their lists are only
// the answers.

const ANSWER_TEXT = `
actor acute adapt admit adopt adult after again agent agree ahead alarm album
alert alien alive allow alone angel anger angle angry ankle apple apply apron
arena argue arise arrow aside audio avoid awake award aware awful

bacon badge bagel baker basic basin batch beach beard beast begin being belly
below bench berry birth black blade blame blank blast blaze blend blind blink
block blond blood bloom blown board boast bonus boost booth brain brake brand
brass brave bread break brick bride brief bring broke broom brown brush buddy
build bunch burst buyer

cabin cable camel candy canoe cargo carry catch cause chain chair chalk charm
chart chase cheap cheat check cheek cheer chess chest chick chief child chill
choir chunk cider cigar civil claim clash class clean clear clerk click cliff
climb clock close cloth cloud clown coach coast cobra cocoa comet comic coral
couch cough count court cover crack craft crane crash crawl crazy cream creek
crime crisp crowd crown crumb crush crust curry curve cycle

daily dairy daisy dance death debut decay delay delta demon dense depth diary
dirty ditch dizzy dodge donor donut doubt dough dozen draft drain drama drank
drawn dread dream dress dried drift drill drink drive drone drown dusty dwarf

eager eagle early earth eight elbow elder elect elite empty enemy enjoy enter
entry equal error essay event every exact exist extra

fable faint fairy faith false fancy fault feast fence ferry fever fiber field
fifty fight final flame flash fleet flesh float flock flood floor flour fluid
flush flute focus foggy force forge forty forum found frame fraud fresh front
frost frown froze fruit fudge funny fuzzy

gamer genie ghost giant given glass gleam glide globe gloom glory glove goose
grace grade grain grand grant grape graph grasp grass grave gravy great greed
green greet grief grill grind groan groom gross group grown guard guess guest
guide guilt gummy

habit hairy happy harsh haste hatch haunt heart heavy hedge hello hippo hobby
honey honor horse hotel hound house human humid humor hurry

icing ideal igloo image index inner input irony issue ivory

jelly jewel joint joker jolly judge juice juicy jumbo jumpy

kayak kebab khaki kiosk knack knead kneel knife knock

label labor lager lance large laser latch later laugh layer learn lease least
leave ledge lemon level lever light lilac limit linen liver llama lobby local
lodge logic loose lorry lotus lover loyal lucky lunar lunch

macho magic major maker mango maple march marry match mayor medal media melon
mercy merit merry messy metal meter might minor minus mixer model moist money
month moody moose moral motel motor motto mouse mouth movie muddy mummy music

naive nanny nasty naval nerve never newly night ninja noble noise noisy north
notch novel nurse nutty

oasis occur ocean offer often olive onion opera orbit order organ other otter
ounce outer owner ozone

paint panda panel panic paper party pasta paste patch pause peace peach pearl
pedal penny perch phase phone photo piano piece pilot pinch pitch pizza place
plain plane plank plant plate plaza plead pluck plush point poker polar porch
pouch pound power press price pride prime print prize proof proud prove pulse
punch pupil puppy purse pushy

quack queen query quest queue quick quiet quilt quirk quite quota quote

radar radio rainy raise rally ranch range rapid raven razor reach react ready
realm rebel relax relay remix reply rhino rhyme rider ridge rifle right rigid
rinse risky rival river roast robin robot rocky rogue roomy rough round route
royal rugby ruler rumor rural rusty

sadly salad salon salsa salty sandy sauce sauna scale scare scarf scary scene
scent scoop scope score scout scrap scrub sedan sense serve seven shade shady
shake shaky shame shape share shark sharp shave sheep sheet shelf shell shift
shine shiny shirt shock shoot shore short shout shove shown shrug sight silly
since sixty skate skill skirt skull slate sleep slice slide slime slope sloth
small smart smash smell smile smoke snack snail snake sneak sniff snore snowy
sober solar solid solve sonic sorry sound south space spade spare spark speak
spear speed spell spend spice spicy spike spill spine spoon sport spray squad
stack staff stage stain stair stake stamp stand stare start state steak steal
steam steel steep stick stiff still sting stink stock stomp stone stool store
storm story stove straw stuck study stuff style sugar suite sunny super surge
swamp swarm swear sweat sweep sweet swell swift swing sword

table taboo taste tasty teach teddy teeth tempo tense tenth thick thief thing
think third thorn three throw thumb tiger tight timer tipsy tired title toast
today token tooth topic torch total touch tough towel tower toxic trace track
trade trail train trash treat trend trial tribe trick troll truck truly trunk
trust truth tulip tummy twice twist

ultra uncle under unfit union unite unity until upper upset urban usage usual
utter

vague valid value valve vapor vault venue verse video villa vinyl viper viral
virus visit vital vivid vocal vodka voice voter

wafer wagon waist waste watch water weary weave wedge weird whale wheat wheel
while whirl whisk white whole width wince windy witch woman world worry worse
worst worth wound woven wrath wreck wrist write wrong

yacht yearn yeast yield young youth yummy

zebra zesty
`;

const GUESS_TEXT = `
aback abase abate abbey abbot abhor abide abode abort about above abuse abyss
ached aches acids acing acorn acres acrid acted actor acute adage adapt added
adder adept adieu admin admit adobe adopt adore adorn adult aegis affix afire
afoot afoul after again agape agate agave agent agile aging aglow agony agree
ahead aided aides ailed aimed aired aisle alarm album alder alert algae alias
alibi alien align alike alive alley allot allow alloy aloft aloha alone along
aloof aloud alpha altar alter altos amass amaze amber amble amend amigo amino
amiss among ample amply amuse angel anger angle angry angst anime anise ankle
annex annoy annul anode antic antsy anvil aorta apart aphid aping apnea apple
apply apron aptly arbor arced areas arena argon argue arise armed armor aroma
arose array arrow arson artsy ascot ashen ashes aside asked askew aspen asset
aster atlas atoll atoms atone attic audio audit auger aunts aunty auras autos
avail avert avian avoid await awake award aware awash awful awoke axial axing
axiom axles azure

backs bacon badge badly bagel baggy baked baker bakes balls balmy banal bands
bangs banjo banks barbs bared barge barks barns baron based bases basic basil
basin basis baste batch bathe baths baton batty bawdy bayou beach beads beady
beaks beams beans beard bears beast beats beech beefy beeps beers beets befit
began begin begun beige being belch bells belly below belts bench bends beret
berry berth beset bevel bicep biked biker bikes bills binds binge bingo biome
birch birds birth bison bites black blade blame bland blank blare blast blaze
bleak bleat bleed bleep blend bless blimp blind bling blink bliss blitz bloat
blobs block blogs bloke blond blood bloom blots blown blows bluer blues bluff
blunt blurb blurs blurt blush board boars boast boats bogey boggy bogus boils
bolts bombs bonds boned bones bongo bonus books booms boost booth boots booty
booze boozy bored bores borne bosom bossy botch bough bound bouts bowed bowel
bowls boxed boxer boxes brace brags braid brain brake brand brash brass brats
brave bravo brawl brawn bread break breed brews bribe brick bride brief brims
brine bring brink briny brisk broad broil broke brood brook broom broth brown
brows brunt brush brute bucks buddy budge buffs buggy bugle build built bulbs
bulge bulky bulls bully bumps bumpy bunch bunks bunny buoys burly burns burnt
burps burst buses bushy buyer bylaw bytes

cabin cable cacao cache cacti caddy cadet cafes caged cages cagey cakes calls
calms camel cameo camps canal candy canes canny canoe canon caped caper capes
carat carbs cards cared carer cares cargo carob carol carry carts carve cased
cases casks catch cater catty cause caulk caved caves cease cedar cello cells
cents chafe chaff chain chair chalk champ chant chaos chaps chard charm chart
chase chasm chats cheap cheat check cheek cheer chefs chess chest chews chewy
chick chide chief child chili chill chime chimp china chins chips chirp chive
choir choke chomp chops chord chore chose chuck chugs chump chunk churn chute
cider cigar cinch circa cited cites civic civil clack claim clamp clams clang
clank clans claps clash clasp class claws clean clear cleat cleft clefs clerk
click cliff climb cling clink clips cloak clock clogs clone close cloth clots
cloud clout clove clown clubs cluck clued clues clump clung coach coals coast
coats cobra cocky cocoa coded codes coils coins colas colds colon color colts
comas combo combs comet comfy comic comma conch condo cones cooed cooks cools
coped copes coral cords cored cores corgi corks corny corps costs couch cough
could count coupe coups court cover coves covet cower coyly crabs crack craft
cramp crane crank crash crass crate crave crawl craze crazy creak cream credo
creed creek creep crepe crept crest crews cribs cried cries crime crimp crisp
croak crock crook crops cross crowd crown crows crude cruel crumb crush crust
crypt cubby cubed cubes cubic cuffs cults cumin curbs curds cured cures curls
curly curry curse curve curvy cushy cuter cutie cyber cycle cynic

daddy daffy daily dairy daisy dally dance dandy dared dares darts dated dates
datum daunt dawns deals dealt deans dears death debit debts debug debut decaf
decal decay decks decor decoy decry deeds deems deity delay delis delta delve
demon demos denim dense dents depot depth derby desks deter detox deuce devil
diary diced dices dicey diets digit dimes dimly dined diner dines dingo dingy
diode dirge dirty disco discs disks ditch ditto ditty divan divas dived diver
dives divvy dizzy docks dodge dodgy doers doggy dogma doing dolls dolly domed
domes donor donut doors dopey dorms dosed doses doted dotty doubt dough doves
dowdy dowel downs downy dowry dozed dozen dozes draft drags drain drake drama
drank drape drawl drawn draws dread dream dregs dress dried drier dries drift
drill drink drips drive droll drone drool droop drops drove drown drugs drums
drunk dryer dryly ducks ducts dudes duels duets dukes dully dummy dumps dumpy
dunes dunks duped dusky dusts dusty duvet dwarf dweeb dwell dwelt dying

eager eagle early earns earth eased easel eases eaten eater eaves ebbed ebony
edged edges edict edits eerie egret eight eject elbow elder elect elegy elite
elope elude elves email embed ember emcee emits emoji empty enact ended endow
enemy enjoy ensue enter entry envoy epics epoch epoxy equal equip erase erect
erode erred error erupt essay ether ethic ethos evade event every evict evils
evoke exact exalt exams excel exert exile exist exits expat expel extol extra

fable faced faces facet facts faded fades fails faint fairs fairy faith faked
fakes falls false famed fancy fangs farce fared fares farms fasts fatal fated
fates fatty fault fauna favor fawns faxed fazed fears feast feats feeds feels
feign feint fella felon fence fends feral ferns ferry fetal fetch fetus feuds
fever fewer fiber fibre fiend fiery fifth fifty fight filed files fills filly
films filth final finch finds fined finer fines fired fires firms first fishy
fists fiver fives fixed fixer fixes fizzy fjord flags flail flair flake flaky
flame flank flaps flare flash flask flats flaws fleas fleck flees fleet flesh
flick flier flies fling flint flips flirt float flock flood floor flops flora
floss flour flout flown flows fluff fluid fluke flung flunk flush flute flyer
foams foamy focal focus foggy foils folds folks folly fonts foods fools foray
force forge forgo forks forms forte forth forty forum fouls found fours foxes
foyer frail frame frank fraud freak freed freer frees fresh friar fried fries
frill frisk frizz frock frogs front frost froth frown froze fruit fudge fuels
fully fumed fumes funds fungi funky funny furor furry fused fuses fussy fuzzy

gable gaffe gains galas gales gamer games gamma gamut gangs gaped gapes gases
gasps gated gates gator gaudy gauge gaunt gauze gavel gawky gazed gazes gears
gecko geeks geeky geese genes genie genre gents germs ghost ghoul giant giddy
gifts gills girls girth given giver gives gizmo glade gland glare glass glaze
gleam glean glide glint gloat globe gloom glory gloss glove glows glued glues
glyph gnash gnats gnome goals goats godly going golly goner gongs goods goody
gooey goofs goofy goose gorge gouge gourd gowns grabs grace grade grads graft
grail grain grams grand grant grape graph grasp grass grate grave gravy graze
great greed green greet greys grids grief grill grime grimy grind grins gripe
grips groan groin groom grope gross group grout grove growl grown grows grubs
gruel gruff grump grunt guard guava guess guest guide guild guile guilt guise
gulch gulfs gulls gully gulps gumbo gummy guppy gusto gusts gusty gutsy

habit hacks hairs hairy halls halos halts halve hands handy hangs happy hardy
harms harps harsh haste hasty hatch hated hater hates hauls haunt haven havoc
hawks hazel heads heady heals heaps heard hears heart heats heave heavy hedge
heeds heels hefty heirs heist helix hello helms helps hence henna herbs herds
heron hiked hiker hikes hills hilly hinge hints hippo hippy hired hires hitch
hives hoard hobby hoist holds holes holly homes homey honed honey honks honor
hoods hooks hoops hoots hoped hopes horde horns horse hosed hoses hosts hotel
hotly hound hours house hovel hover howdy howls hubby huffy hulks human humid
humor humps humus hunch hunks hunky hunts hurls hurry hurts husky hutch hyena
hymns hyped hyper

icing icons ideal ideas idiom idols igloo image imply inane inbox incur index
indie inept inert infer ingot inked inlay inlet inner input intro ionic irate
irked irons irony islet issue itchy items ivory

jacks jaded jails jaunt jazzy jeans jeers jelly jerks jerky jests jetty jewel
jiffy jocks joins joint joist joked joker jokes jolly jolts joust jowls judge
juice juicy jumbo jumps jumpy junky juror

kappa karat karma kayak kebab keels keeps keyed khaki kicks kiddo kills kilns
kilos kinda kinds kings kiosk kites kitty knack knead kneel knees knelt knife
knits knobs knock knoll knots known knows koala kooky kudos

label labor laced laces lacks laden ladle lager lakes lambs lamps lance lands
lanes lanky lapel lapse large larks larva laser lasso lasts latch later latex
lathe latte laugh lawns layer leads leafy leaks leaky leans leaps leapt learn
lease leash least leave ledge leech leeks leery lefty legal leggy lemon lemur
lends level lever liars libel licks lifts light liked liken likes lilac limbo
limbs limes limit lined linen liner lines lingo links lions lists liter lithe
lived liven liver lives livid llama loads loans loath lobby lobes local locks
locus lodge lofty logic login logos loins loner looks looms loony loops loopy
loose loots lords lorry loser loses lotto lotus louse lousy loved lover loves
lower lowly loyal lucid lucky lumps lumpy lunar lunch lunge lungs lurch lured
lures lurks lying lymph lyric

macaw macho macro madam madly mafia magic magma maids mails maize major maker
makes males malls mamba mambo mango mangy mania manic manly manor manta maple
march mares marks marry marsh masks mason masts match mated mates mauls mauve
maxed maxim maybe mayor mazes meals mealy means meant meats meaty medal media
medic meets melee melon melts memes memos mends menus mercy merge merit merry
messy metal meter metro micro midst might miles milks milky mills mimed mimic
mince minds mined miner mines minks minor mints minty minus mirth miser mists
misty mitts mixed mixer mixes moats mocha mocks model modem modes mogul moist
molar molds moldy moles mommy money monks month moods moody moons moose moped
mopes moral morph mossy motel moths motif motor motto mould mound mount mourn
mouse mousy mouth moved mover moves movie mowed mower mucus muddy muggy mulch
mules mummy munch mural murky mused muses mushy music musky musty muted mutes
mutts myths

nacho nails naive naked named names nanny nasal nasty naval navel needs needy
neigh nerds nerdy nerve nervy nests never newer newly newts nicer niche niece
nifty night ninja ninth nippy nixed noble nobly nodes noise noisy nomad nooks
noose norms north nosed noses nosey notch noted notes novel nudge nurse nutty
nylon nymph

oasis oaths obese obeys occur ocean octet odder oddly odors offal offer often
oiled older oldie olive omega omens omits onion onset oomph oozed opals opera
opine opium opted optic orbit orcas order organ other otter ought ounce outdo
outer ovals ovary ovens overt owing owlet owned owner oxide ozone

paced pacer paces packs pacts padre pagan paged pager pages pails pains paint
pairs paled palms panda panel panes pangs panic pants paper pared parka parks
parry parse parts party pasta paste pasty patch paths patio patty pause paved
paves pawns payee payer peace peach peaks pearl pears pecan pecks pedal peeks
peels peeps peers penal pence penne penny peony peppy perch peril perks perky
pesky pesto pests petal petty phase phone phony photo piano picks picky piece
piety piggy piled piles pilaf pills pilot pinch pined pines pinky pints pious
piped piper pipes pitch pithy pivot pixel pixie pizza place plaid plain plane
plank plans plant plate plays plaza plead pleas pleat plots plows ploys pluck
plugs plumb plume plump plums plunk plush poach poems poets point poise poked
poker pokes polar poles polls polka ponds pooch pools poppy porch pored pores
ports posed poser poses posse posts potty pouch pound pours pouts power prank
prawn prays preen press preys price pricy pride pried pries prime print prior
prism privy prize probe prods promo prone prong proof props prose proud prove
prowl proxy prude prune pudgy puffs puffy pulls pulpy pulse pumas pumps punch
punks pupil puppy puree purer purge purse pushy putty pylon

quack quail quake qualm quark quart quasi queen quell query quest queue quick
quiet quill quilt quips quirk quite quota quote

rabid raced racer races racks radar radio rafts raged rages raids rails rainy
raise raked rakes rally ramen ramps ranch range ranks rants rapid rarer raspy
rated rates ratio raved raven raves rayon razor reach react reads ready realm
rebel rebut recap recur redid reeds reefs reeks reels refer regal rehab reign
reins relax relay relic remit remix renew rents repay repel reply rerun reset
resin rests retro retry reuse revel rhino rhyme rider rides ridge rifle rifts
right rigid rigor riled rinds rings rinks rinse riots ripen riper risen riser
rises risks risky rites ritzy rival river rivet roach roads roams roars roast
robed robes robin robot rocks rocky rodeo rogue roles rolls romps roofs rooks
rooms roomy roost roots roped ropes roses rotor rouge rough round rouse route
rover rowdy rowed rower royal ruddy ruder rugby ruins ruled ruler rules rumba
rummy rumor runes rungs runny rural rusts rusty

sadly safer safes sagas saggy sails saint salad sales salon salsa salts salty
salve samba sands sandy saner sappy sassy sated satin sauce saucy sauna saved
saver saves savor savvy sawed scabs scald scale scalp scaly scamp scams scans
scant scare scarf scars scary scene scent scoff scold scone scoop scoot scope
score scorn scour scout scowl scram scrap screw scrub scuba scuff seals seams
sears seats sects sedan seeds seedy seeks seems seeps seize sells sends sense
sepia serum serve setup seven sever sewed sewer shack shade shady shaft shake
shaky shall shame shank shape shard share shark sharp shave shawl shear sheds
sheen sheep sheer sheet shelf shell shift shine shins shiny ships shirk shirt
shock shoes shone shook shoot shops shore short shots shout shove shown shows
showy shred shrew shrub shrug shunt shush shuts shyer shyly sided sides siege
sieve sighs sight sigma signs silky silly since sinew singe sings sinks sinus
siren sitar sites sixes sixth sixty sized sizes skate skids skied skier skies
skiff skill skimp skims skins skips skirt skits skulk skull skunk slabs slack
slain slams slang slant slaps slash slate slats slays sleek sleep sleet slept
slice slick slide slime slimy sling slink slips slits slobs slope slosh sloth
slots slows slugs slump slums slung slurp slush slyly smack small smart smash
smear smell smelt smile smirk smith smock smoke smoky snack snags snail snake
snaps snare snarl sneak sneer snide sniff snipe snips snobs snoop snore snort
snout snowy snuck snuff soaks soapy soars sober socks sodas sofas softy soggy
solar soles solid solos solve sonar songs sonic sorry sorts souls sound soups
soupy sours south sowed space spade spans spare spark spasm spawn speak spear
speck specs speed spell spend spent spews spice spicy spied spies spike spiky
spill spilt spine spiny spire spite splat split spoil spoke spoof spook spool
spoon spore sport spots spout spray spree sprig spuds spurn spurs spurt squad
squat squid stack staff stage stags staid stain stair stake stale stalk stall
stamp stand stank stare stark stars start stash state stats stays steak steal
steam steed steel steep steer stems steps stern stews stick stiff still stilt
sting stink stint stirs stock stoic stoke stole stomp stone stony stood stool
stoop stops store stork storm story stout stove straw stray strip strum strut
stuck studs study stuff stump stung stunk stunt style suave sugar suing suite
suits sulks sulky sully sunny super surer surge surly sushi swabs swamp swans
swaps swarm swath swats sways swear sweat sweep sweet swell swept swift swigs
swill swims swine swing swipe swirl swish swoon swoop sword swore sworn swung
syrup

tabby table taboo tacky tacos taffy tails taint taken taker takes tales talks
talon tamed tamer tango tangy tanks taped taper tapes tapas tapir tardy tarot
tarps tarts tasks taste tasty taunt taxed taxes taxis teach teams tears teary
tease teddy teens teeny teeth telly tells tempo tempt tends tenor tense tenth
tents tepid terms terse tests testy texts thank thaws theft their theme there
these thick thief thigh thing think third thong thorn those three threw throb
throw thuds thugs thumb thump tiara tidal tides tiers tiger tight tilde tiled
tiles tills tilts timed timer times timid tinge tints tipsy tired tires titan
title toads toast today togas toils token tolls tombs tomes tonal toned toner
tones tongs tonic tools tooth topaz topic torch torso total toted totem totes
touch tough tours towed towel tower towns toxic toxin toyed trace track tract
trade trail train trait tramp trams traps trash trawl trays tread treat trees
trend trial tribe trick tried tries trims trios trips trite troll troop trope
trots trout trove truce truck truer truly trunk truss trust truth tryst tubas
tubby tubes tucks tufts tulip tummy tumor tunas tuned tuner tunes tunic turbo
turns tusks tutor twang tweak tweed tweet twice twigs twine twins twirl twist
tying typed types

udder ulcer ultra uncle uncut under undid undue unfit unify union unite units
unity unlit untie until unzip upper upset urban urged urges urine usage users
usher using usual usurp utter

vague valet valid valor value valve vanes vapid vapor vases vault veers vegan
veils veins venom vents venue verbs verge verse verve vests vexed vials vibes
video views vigil vigor villa vines vinyl viola viper viral virus visas visit
visor vista vital vivid vixen vlogs vocal vodka vogue voice voids volts vomit
voted voter votes vouch vowed vowel vying

wacky waded wades wafer waged wager wages wagon wails waist waits waive wakes
walks walls waltz wands waned wanes wants wards wares warms warns warps warts
wasps waste watch water watts waved waver waves waxed waxes weary weave wedge
weeds weedy weeks weeps weepy weigh weird wells whack whale wharf wheat wheel
where which whiff while whims whine whiny whips whirl whisk white whole whoop
whose wicks widen wider widow width wield wimpy wince winch winds windy wines
wings winks wiped wiper wipes wired wires wiser wisps wispy witch witty wives
woken woman women wonky woods woody wooed woofs woozy words wordy works world
worms worry worse worst worth would wound woven wowed wraps wrath wreak wreck
wrens wring wrist write writs wrong wrote wrung wryly

xenon

yacht yanks yards yarns yawns yearn years yeast yells yelps yield yodel yokel
yolks young yours youth yucky yummy

zebra zeros zesty zilch zippy zoned zones zooms
`;

// Desi and Hinglish words, in their most common spelling: food, home, the
// street, family and everyday talk. No religion, no politics, no insults.
const HINGLISH_TEXT = `
dosti masti pyaar dhaba chaat lassi pagal kurta tikka paani mirch jaldi yaari
jaanu chalo arrey accha pakka theek bahut thoda zyada kabhi nahin lekin dekho
kitna kaise kahan yahan pehle khush udaas gussa sharm izzat dhoka nasha kasam
aaram dhoom halla panga lafda dimag jaadu khwab sapna jalwa nazar aankh bindi
payal choli saree dhoti lungi pagdi jutti mandi galli basti chowk kamra matka
thela tanga gaadi dabba jhola razai khaat lattu gilli tabla sitar kheer kulfi
halwa jeera haldi pulao rajma chana kadhi khana achar chole papad ladoo barfi
rabri thali tadka methi palak gobhi momos mooli ganna nimbu badam kesar malai
rasam korma tikki petha gajak bhaji behen mausi dulha sasur banda bandi ekdum
chalu faltu bekar garam kadak filmi gaana naach nakli sasta paisa hafta funda
bhidu daaru sutta beedi theka ghoda bakra murga billi chuha makhi titli bhalu
kauwa bijli garmi sardi dhoop badal mitti patta phool pahad sadak rasta kursi
chabi taala belan kadai handi munna bacha devar mazaa mazak kalti fokat bhaag
khelo
`;

// 18+ answers, used only when the host picks them: explicit on purpose, in
// English and Hinglish. No slurs, and nothing that is mainly an insult.
const ADULT_TEXT = `
boobs dildo horny penis kinky booty naked nudes gaand lauda tatte choot jhaat
nanga nangi lulli hawas mujra doodh pappi thoko kamuk titty pussy balls boner
thong spank strip lusty porno butts screw erect semen sperm vulva labia pubes
busty nudie twerk panty bulge moans kinks whips latex sexts strap lubed booby
boink nooky tushy
`;

function list(text: string): string[] {
  return [...new Set(text.split(/\s+/).filter(Boolean))];
}

export const ANSWERS: readonly string[] = list(ANSWER_TEXT);
export const HINGLISH: readonly string[] = list(HINGLISH_TEXT);
export const ADULT: readonly string[] = list(ADULT_TEXT);
/** Every word an English round takes as a guess with the Dictionary on. */
export const VALID: ReadonlySet<string> = new Set([...list(GUESS_TEXT), ...ANSWERS]);

export type PackId = 'english' | 'hinglish' | 'adult';

export interface Pack {
  label: string;
  answers: readonly string[];
  /** Guesses must be dictionary words (when the Dictionary setting is on). */
  dict: boolean;
}

export const PACKS: Record<PackId, Pack> = {
  english: { label: 'English', answers: ANSWERS, dict: true },
  hinglish: { label: 'Hinglish', answers: HINGLISH, dict: false },
  adult: { label: '18+', answers: ADULT, dict: false },
};
