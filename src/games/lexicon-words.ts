// Words for Lexicon: almost 3,000 real English words from everyday to expert,
// each with a plain-English meaning, an example sentence and similar /
// opposite words, all written for this game.
//
// One entry per line:   word pos|meaning|example|similar,words|opposites
//   pos: n noun, v verb, a adjective, r adverb
//   example: a sentence that uses the word once, in braces, in whatever form
//     the sentence needs: "The storm finally {abated} after midnight."
//   similar and opposite words are optional, comma-separated.
// The meaning never uses the word itself. Levels go by how often a word turns
// up in English (short words count as a little easier): Everyday words most
// people know, then Intermediate, Advanced and Expert. Within a level the
// words are in alphabetical order; a new word goes in the level it fits.

const EVERYDAY = `
abandon v|to leave someone or something behind for good|The crew had to {abandon} the sinking ship.|desert,leave|keep
absorb v|to take in a liquid, information or energy|A sponge can {absorb} a surprising amount of water.|soak up,take in
abstract a|based on ideas rather than real, physical things|Love and justice are {abstract} ideas.|theoretical,conceptual|concrete
absurd a|completely silly and unreasonable|It is {absurd} to expect a child to work twelve hours a day.|ridiculous,ludicrous|sensible
accident n|something bad that happens by chance, often causing injury|He broke his arm in a cycling {accident}.|mishap,crash
accurate a|correct in every detail; exact|The weather forecast was surprisingly {accurate} this week.|correct,precise|inaccurate
achieve v|to succeed in reaching a goal through effort|She worked hard to {achieve} her dream of becoming a pilot.|attain,accomplish|fail
acquire v|to get or gain something|He {acquired} a taste for filter coffee while living in Chennai.|obtain,gain|lose
acute a|very serious or severe; also, very sharp|There is an {acute} shortage of water in the city this summer.|severe,intense|mild
adapt v|to change in order to suit a new situation|Children usually {adapt} quickly to a new school.|adjust,modify
adequate a|good enough for a purpose|The room was small but {adequate} for our needs.|sufficient,enough|inadequate
adjacent a|next to or very near something|Our office is {adjacent} to the railway station.|neighbouring,next|distant
admire v|to respect and approve of someone or something|I {admire} her patience with difficult customers.|respect,esteem|despise
admit v|to agree, often unwillingly, that something is true|She {admitted} that she had eaten the last laddoo.|confess,acknowledge|deny
adopt v|to take up an idea or method; to legally take a child as your own|The company decided to {adopt} a four-day working week.|embrace,take up|reject
adore v|to love and admire someone very much|The children {adore} their grandmother.|love,cherish|hate
adverse a|harmful or unfavourable|The medicine has no {adverse} effects for most people.|harmful,unfavourable|favourable
advocate v|to publicly support an idea or policy|The doctor {advocates} regular exercise for all ages.|support,champion|oppose
aggressive a|angry and ready to attack or argue|The dog became {aggressive} when strangers came near.|hostile,combative|peaceful
akin a|similar in nature or character|Learning a language is {akin} to learning music.|similar,like|unlike
alert a|quick to notice danger or change|The {alert} guard spotted the thief at once.|watchful,vigilant|inattentive
alliance n|an agreement between groups to work together|The two parties formed an {alliance}.|union,partnership
ally n|a person or country that supports another|France was a close {ally} during the negotiations.|supporter,partner|enemy
amateur n|someone who does an activity for pleasure, not money|The race is open to every {amateur} runner in the city.|hobbyist,layman|professional
amazing a|very surprising and wonderful|The view from the top was {amazing}.|astonishing,wonderful|ordinary
ample a|more than enough|There is {ample} time to finish the test.|plentiful,abundant|insufficient
ancient a|very old; from a time long ago|They visited the {ancient} ruins of a Roman temple.|old,antique|modern
announce v|to tell people something officially|The principal will {announce} the results tomorrow.|declare,proclaim|conceal
anonymous a|made or done by someone whose name is not known|An {anonymous} donor paid for the new library.|unnamed,nameless|named
anxious a|worried and nervous|She felt {anxious} before her job interview.|worried,nervous|calm
apex n|the top or highest point|At the {apex} of her career, she won three awards in a year.|peak,summit|bottom
apologize v|to say you are sorry for something|He {apologized} for arriving late.|say sorry
apparent a|clear and easy to see or understand|It was {apparent} that she had been crying.|obvious,evident|hidden
apparently r|according to what you have heard or seen|{Apparently}, the shop has closed down.|seemingly,evidently
appropriate a|suitable for a particular situation|Jeans are not {appropriate} for a formal wedding.|suitable,fitting|inappropriate
approve v|to think something is good or acceptable; to agree officially|My parents don't {approve} of late nights.|accept,endorse|disapprove
apt a|suitable; also likely to do something|"The Wall" was an {apt} nickname for the patient batsman.|fitting,suitable|unsuitable
archive n|a collection of historical records|The newspaper's {archive} goes back a hundred years.|records,repository
argue v|to disagree with someone, often angrily|The brothers {argue} about everything.|quarrel,bicker|agree
arrange v|to put in order; to plan|She {arranged} the flowers in a vase.|organize,plan
array n|a large group of things displayed together|The shop sells a wide {array} of spices.|range,assortment
arrest v|to take someone to a police station for a crime|The police {arrested} the thief at the station.|detain,capture|release
artificial a|made by people, not natural|The stadium has an {artificial} pitch.|synthetic,man-made|natural
ashamed a|feeling guilty or embarrassed about something|He was {ashamed} of the lie he had told.|embarrassed,guilty|proud
assess v|to judge the quality, value or importance of something|Engineers came to {assess} the damage after the earthquake.|evaluate,judge
asset n|a useful or valuable thing or person|Her experience is a great {asset} to the team.|advantage,resource|liability
assume v|to suppose something is true without proof|I {assumed} you had already left.|presume,suppose
attempt n|an effort to do something difficult|He passed the driving test on his first {attempt}.|try,effort
attract v|to make someone interested in something|The festival {attracts} thousands of tourists.|draw,lure|repel
avoid v|to keep away from someone or something|Try to {avoid} the main road during rush hour.|evade,shun|seek
aware a|knowing about something|Are you {aware} that the shop closes early today?|conscious,informed|unaware
awe n|a feeling of wonder mixed with respect or fear|We stood in {awe} at the foot of the Himalayas.|wonder,amazement|contempt
awkward a|embarrassing and uncomfortable; clumsy|There was an {awkward} silence after his joke.|uncomfortable,clumsy|graceful
bait n|food used to attract fish or animals; a temptation|He used bread as {bait} to catch fish.|lure,decoy
ballot n|a secret vote, or the paper used for it|The election was decided by secret {ballot}.|vote,poll
barely r|only just; almost not|I could {barely} hear him over the music.|hardly,scarcely
bargain n|something bought for less than its usual price|At half price, the jacket was a real {bargain}.|deal,steal
barrier n|something that blocks the way or prevents progress|Language can be a {barrier} to making friends abroad.|obstacle,hurdle
beg v|to ask for something in a desperate way|The puppy {begged} for scraps under the table.|plead,implore
behave v|to act in a particular way, especially politely|The children {behaved} well at the wedding.|act,conduct oneself|misbehave
bias n|an unfair preference for or against someone|The referee was accused of {bias} towards the home team.|prejudice,partiality|fairness
bitter a|having a sharp taste; angry about something unfair|The coffee was too {bitter} without sugar.|sharp,resentful|sweet
bizarre a|very strange and unusual|She had a {bizarre} dream about flying elephants.|weird,odd|normal
blame v|to say that someone is responsible for something bad|Don't {blame} me for the delay; the train was late.|accuse,fault|excuse
blaze n|a large, strong fire|Firefighters fought the {blaze} for six hours.|fire,inferno
blend v|to mix things together smoothly|{Blend} the mangoes with milk to make a shake.|mix,combine|separate
blink v|to shut and open your eyes quickly|She didn't {blink} when the balloon burst.|wink,flicker
bliss n|perfect happiness|A cup of hot tea on a rainy day is pure {bliss}.|joy,delight|misery
blunt a|not sharp; speaking honestly without being polite|To be {blunt}, your essay needs a lot of work.|frank,direct|tactful
blur v|to make something unclear or hard to see|Tears {blurred} her vision.|cloud,obscure|sharpen
bold a|brave and confident; also, clear and strong in colour|It was a {bold} decision to quit her job and start a business.|daring,brave|timid
boost v|to help something increase or improve|The new park {boosted} tourism in the town.|increase,raise|reduce
borrow v|to take something for a while and promise to give it back|Can I {borrow} your pen for a minute?||lend
bother v|to annoy or disturb someone|Sorry to {bother} you, but do you know the time?|disturb,trouble
bounce v|to spring back after hitting a surface|The ball {bounced} off the wall and into the street.|rebound,spring
boundary n|a line that marks the edge of an area|The river forms the {boundary} between the two states.|border,limit
brave a|willing to face danger, pain or fear|The {brave} firefighter ran back into the burning house.|courageous,bold|cowardly
breach n|an act of not obeying a rule, law or agreement|Sharing the files was a {breach} of company policy.|violation,infringement
breathe v|to take air into your body and let it out|{Breathe} slowly and try to relax.|inhale,respire
breed v|to keep animals so they produce young; to cause|Poverty often {breeds} crime.|produce,cause
brief a|lasting only a short time; using few words|There will be a {brief} pause before the second half.|short,quick|long
brilliant a|extremely clever or skilful; very bright|She came up with a {brilliant} idea to save money.|excellent,clever|dull
brutal a|very cruel and violent; harsh|The summer heat in Delhi can be {brutal}.|savage,harsh|gentle
budget n|a plan for how much money you will spend|We need to stay within our {budget} for the trip.|allowance,plan
bully v|to hurt or frighten someone weaker|Older students must never {bully} the younger ones.|intimidate,torment
burden n|a heavy load; a difficult duty or worry|The loan became a heavy {burden} on the family.|load,weight
bury v|to put something in the ground and cover it|The dog {buried} its bone in the garden.|inter,hide|dig up
calm a|peaceful and not worried or excited|She stayed {calm} even when the fire alarm went off.|composed,serene|agitated
capable a|having the ability or skill to do something|She is perfectly {capable} of fixing the tap herself.|able,competent|incapable
capture v|to catch someone or something|The rangers {captured} the leopard safely.|catch,seize|release
casual a|relaxed and informal; not planned|We wore {casual} clothes to the picnic.|informal,relaxed|formal
cease v|to stop happening or doing something|The noise {ceased} as soon as the teacher walked in.|stop,end|continue
celebrate v|to do something enjoyable for a special occasion|We {celebrated} her birthday with a big cake.|commemorate,party|mourn
celebrity n|a famous person, especially in entertainment|A film {celebrity} opened the new mall.|star,personality
challenge n|something difficult that tests your ability|Climbing the mountain was a real {challenge}.|test,trial
chaos n|complete disorder and confusion|The power cut caused {chaos} on the roads.|disorder,mayhem|order
charm n|the power to please or attract people|The old hill station has a quiet {charm}.|appeal,allure
chase v|to run after someone to catch them|The dog {chased} the cat up a tree.|pursue,run after
cheat v|to act dishonestly to gain an advantage|He was caught trying to {cheat} in the exam.|deceive,swindle
chronic a|lasting for a long time; constantly recurring|She suffers from {chronic} back pain.|persistent,long-term|acute
cite v|to mention something as an example or proof|She {cited} three studies to support her argument.|quote,mention
civil a|polite in a formal way; also relating to citizens|Although they disagreed, they kept the discussion {civil}.|polite,courteous|rude
clarity n|the quality of being clear|Her explanation had great {clarity}.|clearness,lucidity|confusion
clever a|quick to learn and understand; intelligent|The {clever} child solved the puzzle in a minute.|smart,bright|stupid
coalition n|a temporary union of groups or parties|A {coalition} of parties formed the government.|alliance,union
collapse v|to fall down suddenly; to fail completely|The old bridge {collapsed} during the storm.|fall,crumble
combat v|to fight against something harmful|The city is planting trees to {combat} air pollution.|fight,tackle
comfort v|to make someone feel less sad or worried|She {comforted} her friend after the bad news.|console,soothe|upset
compete v|to try to win against others|Twenty teams will {compete} in the tournament.|contend,vie
complain v|to say that you are unhappy about something|Customers {complained} about the long queues.|grumble,protest|praise
comply v|to obey a rule or request|All visitors must {comply} with the dress code.|obey,follow|disobey
confident a|sure of yourself and your abilities|She felt {confident} before the final exam.|self-assured,sure|insecure
confirm v|to say or show that something is definitely true|Please {confirm} your booking by email.|verify,affirm|deny
consent n|permission for something to happen|You need your parents' {consent} to go on the trip.|permission,approval|refusal
consistent a|always behaving or happening in the same way|Her work has been {consistent} all year.|steady,reliable|erratic
console v|to comfort someone who is sad|She tried to {console} her friend after the loss.|comfort,soothe
constant a|happening all the time|The {constant} noise from the road kept me awake.|continuous,endless|occasional
consume v|to eat, drink or use up something|The old fridge {consumes} too much electricity.|use,devour
contemporary a|belonging to the present time|The gallery shows {contemporary} art.|modern,current|old-fashioned
content a|happy and satisfied|The cat lay {content} in the sun.|satisfied,pleased|discontented
context n|the situation or words around something that explain it|You need the {context} to understand the joke.|background,setting
contrary a|opposite in nature or direction|{Contrary} to popular belief, bats are not blind.|opposite,conflicting|similar
convey v|to communicate an idea or feeling; to carry|Words cannot {convey} how grateful I am.|express,communicate
convince v|to make someone believe something|She {convinced} me to try the spicy curry.|persuade,assure
corrupt a|willing to act dishonestly for money or power|The {corrupt} official took bribes from builders.|dishonest,crooked|honest
courage n|the ability to do something that frightens you|It took real {courage} to stand up in front of everyone.|bravery,valour|cowardice
crisis n|a time of great danger or difficulty|The country faced a water {crisis}.|emergency,disaster
crisp a|firm, dry and easy to break; fresh and cool|We walked in the {crisp} morning air.|crunchy,fresh|soggy
crowded a|full of people|The train was so {crowded} we had to stand.|packed,busy|empty
crucial a|extremely important|Sleep is {crucial} for good health.|vital,essential|unimportant
crude a|simple and rough; also rude|They built a {crude} shelter from branches.|rough,primitive|refined
cruel a|causing pain or suffering on purpose|It is {cruel} to keep a bird in a tiny cage.|heartless,brutal|kind
curb v|to control or limit something|The city plans to {curb} pollution from trucks.|restrain,limit
cure v|to make someone healthy again; to solve a problem|The doctor {cured} his infection with antibiotics.|heal,remedy
curious a|eager to know or learn about something|The {curious} child kept asking how the radio worked.|inquisitive|indifferent
custom n|a traditional way of doing something|It is a {custom} to touch elders' feet for blessings.|tradition,practice
dare v|to be brave enough to do something; to challenge someone|Nobody {dared} to ask the strict teacher a question.|venture,risk
deadline n|the latest time by which something must be done|The {deadline} for applications is Friday.|time limit,due date
debris n|scattered pieces of something broken|Workers cleared the {debris} after the storm.|rubble,wreckage
decay v|to rot or become gradually worse|Sugar can make your teeth {decay}.|rot,decompose
decent a|good enough; honest and respectable|They found a {decent} hotel near the station.|respectable,adequate|shabby
decline v|to become smaller or weaker; to refuse politely|She {declined} the invitation to the party.|refuse,decrease|accept
decree n|an official order|The king issued a {decree} banning hunting.|order,edict
defeat v|to win against someone in a fight or game|India {defeated} Australia by six wickets.|beat,conquer|lose
defend v|to protect from attack or criticism|The lawyer {defended} her client in court.|protect,guard|attack
delay v|to make something happen later than planned|Fog {delayed} our flight by three hours.|postpone,hold up|hurry
delicate a|easily broken or damaged; needing care|Handle the {delicate} glass ornaments carefully.|fragile,dainty|sturdy
delicious a|having a very pleasant taste|Grandma makes {delicious} gulab jamuns.|tasty,scrumptious|disgusting
delight n|great pleasure|To her {delight}, she won the first prize.|joy,pleasure|dismay
deliver v|to take goods or letters to a place|The courier {delivered} the parcel this morning.|bring,convey
demand v|to ask for something firmly|The workers {demanded} better pay.|insist on,require
dense a|closely packed together; thick|We got lost in the {dense} forest.|thick,compact|sparse
deny v|to say that something is not true|He {denied} breaking the vase.|refute,reject|admit
deserve v|to have earned something because of your actions|After all that hard work, you {deserve} a holiday.|merit,earn
desire n|a strong wish for something|She has a {desire} to travel the world.|wish,longing
desperate a|feeling hopeless and ready to try anything|The {desperate} parents searched everywhere for their son.|frantic,hopeless|calm
destroy v|to damage something so badly it cannot be used|The fire {destroyed} the entire building.|ruin,demolish|create
detect v|to notice or discover something|The machine can {detect} even tiny amounts of smoke.|discover,sense
determined a|having firmly decided to do something|She was {determined} to finish the marathon.|resolute,firm|irresolute
dignity n|the quality of deserving respect; calm self-control|She accepted the defeat with {dignity}.|self-respect,honour|indignity
dire a|extremely serious or urgent|The refugees are in {dire} need of food.|urgent,terrible
disaster n|a sudden event causing great damage or loss|The oil spill was an environmental {disaster}.|catastrophe,calamity
discover v|to find something for the first time|Scientists {discovered} a new species of frog.|find,uncover
dispute n|a serious disagreement|The two neighbours had a {dispute} over the fence.|argument,quarrel|agreement
distinct a|clearly different; easy to notice|There is a {distinct} smell of gas in here.|separate,clear|vague
diverse a|showing a lot of variety|India has a {diverse} range of languages.|varied,assorted|uniform
dodge v|to move quickly to avoid something|He {dodged} the ball.|avoid,evade
domain n|an area of knowledge or activity|Computer security is her {domain}.|field,sphere
dominant a|most powerful or important|Cricket is the {dominant} sport in India.|leading,main|minor
donate v|to give money or goods to help others|She {donates} blood every six months.|give,contribute
doom n|death, ruin or a terrible fate|The ship sailed on to its {doom}.|destruction,ruin
doubt n|a feeling of not being sure|There is no {doubt} she is the best player.|uncertainty,suspicion|certainty
drown v|to die from being under water too long|The lifeguard saved the boy from {drowning}.|sink,submerge
dull a|boring; not bright or sharp|The lecture was so {dull} that I fell asleep.|boring,tedious|exciting
duty n|something you must do because it is right or required|It is our {duty} to help those in need.|responsibility,obligation
dynamic a|full of energy and new ideas|The company has a {dynamic} young leader.|energetic,lively|static
eager a|wanting to do or have something very much|The children were {eager} to open their presents.|keen,enthusiastic|reluctant
earn v|to get money or respect by working or doing something|She {earns} enough to support her whole family.|make,gain|lose
efficient a|working well without wasting time or energy|The new metro is fast and {efficient}.|effective,productive|wasteful
effort n|the physical or mental energy needed to do something|It took a lot of {effort} to move the cupboard.|exertion,endeavour
elderly a|old, used politely about people|We helped an {elderly} man cross the road.|aged,old|young
elegant a|graceful and stylish|She looked {elegant} in a simple silk saree.|graceful,stylish|clumsy
eligible a|having the right qualities to be chosen or to do something|You are {eligible} to vote at eighteen.|qualified,entitled|ineligible
eliminate v|to remove or get rid of completely|The team was {eliminated} in the first round.|remove,eradicate|include
elite n|the richest, most powerful or most skilled group|Only the {elite} could afford to study abroad then.|aristocracy,best|masses
embrace v|to hug someone; to accept something eagerly|The town {embraced} the new festival.|hug,welcome|reject
emerge v|to come out or appear|The sun {emerged} from behind the clouds.|appear,surface|disappear
emergency n|a sudden, dangerous situation needing quick action|In an {emergency}, call one hundred and twelve.|crisis,urgency
encounter v|to meet or face something unexpectedly|We {encountered} heavy traffic on the highway.|meet,face
encourage v|to give someone support or confidence|Her parents {encouraged} her to apply to the university.|support,motivate|discourage
endure v|to suffer patiently; to last|The villagers {endured} a long, dry summer.|bear,tolerate
enhance v|to improve the quality or value of something|Good lighting can {enhance} a photograph.|improve,boost|diminish
enormous a|extremely large|An {enormous} crowd gathered for the concert.|huge,gigantic|tiny
enterprise n|a business; a bold new project|She started a small {enterprise} making pickles.|business,venture
entire a|whole; complete|We spent the {entire} day at the beach.|whole,complete|partial
entity n|something that exists as a separate unit|The two companies are separate {entities}.|being,body
envy n|the feeling of wanting what someone else has|His new bike was the {envy} of the whole street.|jealousy,resentment
epic a|very great and impressive; heroic|They set off on an {epic} journey across Asia.|heroic,grand
escape v|to get away from a place or danger|The parrot {escaped} through the open window.|flee,break free
essential a|absolutely necessary|Water is {essential} for life.|vital,crucial|optional
esteem n|respect and admiration|She is held in high {esteem} by her colleagues.|respect,regard|contempt
estimate v|to guess the size, cost or value of something|The builder {estimated} the cost at two lakh rupees.|calculate,judge
eternal a|lasting forever|The poet wrote of {eternal} love.|everlasting,endless|temporary
ethical a|morally right and good|Is it {ethical} to test cosmetics on animals?|moral,principled|unethical
eventually r|in the end, after a long time|We {eventually} found the right house.|finally,ultimately
evidence n|facts or signs that show something is true|There was no {evidence} that he stole the money.|proof,sign
evident a|clear and obvious|It was {evident} that he was nervous.|obvious,apparent|unclear
evil a|morally very bad|The {evil} king locked the princess in a tower.|wicked,villainous|good
exact a|completely correct; precise|What is the {exact} time?|precise,accurate|approximate
examine v|to look at something carefully|The doctor {examined} the boy's injured arm.|inspect,study
exceed v|to be more than a limit or amount|The cost {exceeded} our budget.|surpass,top
excel v|to be very good at something|She {excels} at chess.|shine,stand out
excessive a|more than is necessary or reasonable|They charged an {excessive} fee for delivery.|extreme,undue|moderate
exclusive a|limited to only a few people; expensive|They live in an {exclusive} neighbourhood.|select,private|inclusive
excuse n|a reason given to explain a mistake or failure|"The dog ate my homework" is an old {excuse}.|justification,pretext
exempt a|free from a rule or duty that others must follow|Senior citizens are {exempt} from the entry fee.|excused,free|liable
exile n|being forced to live away from your country|The poet spent ten years in {exile}.|banishment,expulsion
expand v|to become or make larger|The company plans to {expand} into new cities.|grow,enlarge|shrink
explore v|to travel through a place to learn about it|We spent a week {exploring} the hills of Sikkim.|investigate,tour
expose v|to uncover or reveal something hidden|The journalist {exposed} the scandal.|reveal,uncover|conceal
extend v|to make something longer or larger|They {extended} the deadline by a week.|lengthen,prolong|shorten
extensive a|covering a large area; large in amount|The storm caused {extensive} damage.|wide,widespread|limited
extract v|to take out, often with effort|The dentist {extracted} two teeth.|remove,draw out|insert
faint v|to lose consciousness for a short time|She {fainted} in the heat.|pass out,collapse
fair a|treating people equally and reasonably|The referee was strict but {fair}.|just,impartial|unfair
faithful a|staying loyal and true|The dog remained {faithful} to its master.|loyal,devoted|disloyal
fame n|being known by many people|The young singer found {fame} overnight.|renown,celebrity|obscurity
familiar a|well known because you have seen or heard it before|The song sounded {familiar}, but I couldn't name it.|known,recognizable|strange
fatal a|causing death; leading to failure|The disease can be {fatal} if not treated.|deadly,lethal|harmless
fault n|a mistake or weakness; responsibility for something bad|It was my {fault} that we missed the train.|blame,error
favour n|a kind act done to help someone|Could you do me a {favour} and lock the door?|kindness,service
feast n|a large, special meal|The wedding {feast} lasted for hours.|banquet,spread
fetch v|to go and bring back something|Could you {fetch} me a glass of water?|get,bring
feud n|a long and bitter quarrel|The two families had a {feud} lasting fifty years.|quarrel,vendetta|peace
fierce a|angry and violent; very strong|A {fierce} wind blew all night.|ferocious,intense|mild
firm a|solid and not soft; strong and determined|She gave a {firm} handshake.|solid,resolute|soft
flank v|to be on each side of something|Two tall trees {flank} the gate.|border,line
flaw n|a fault or weakness|The only {flaw} in the plan was its cost.|defect,weakness
flee v|to run away from danger|Thousands {fled} the city as the fire spread.|escape,run away
flexible a|able to bend easily; able to change|The job has {flexible} working hours.|adaptable,pliable|rigid
foil v|to stop someone from succeeding in a plan|The guard {foiled} the robbery.|thwart,frustrate|aid
foolish a|silly; not sensible|It was {foolish} to swim in the flooded river.|silly,unwise|sensible
forecast n|a statement about what will happen, especially the weather|The {forecast} says it will rain tomorrow.|prediction,outlook
forge v|to make an illegal copy; to create something strong|He {forged} his father's signature.|fake,counterfeit
forgive v|to stop being angry with someone for something they did|She {forgave} him for breaking her phone.|pardon,excuse|blame
fortune n|a large amount of money; luck|He made a {fortune} selling software.|wealth,luck|misfortune
foster v|to encourage the development of something|The school tries to {foster} a love of reading.|promote,encourage|hinder
frankly r|honestly and directly|{Frankly}, I don't like the plan.|honestly,candidly
frequent a|happening often|She makes {frequent} trips to Mumbai for work.|regular,common|rare
fringe n|the outer edge; a group outside the mainstream|The house is on the {fringe} of the forest.|edge,margin|centre
furious a|extremely angry|She was {furious} when she saw the scratch on her car.|enraged,livid|calm
fury n|extreme anger|She could not hide her {fury} at the unfair decision.|rage,wrath|calm
fuss n|unnecessary excitement or worry about small things|Don't make a {fuss} about a tiny scratch.|commotion,bother
gamble v|to risk money or something valuable on an uncertain result|He {gambled} his savings on a new business.|bet,risk
gather v|to come or bring together|A crowd {gathered} to watch the street play.|collect,assemble|scatter
gauge v|to estimate or judge something|It's hard to {gauge} how he feels.|judge,assess
generic a|not specific to one thing; sold without a brand name|The doctor prescribed a cheaper {generic} medicine.|nonspecific,unbranded|specific
generous a|happy to give money, time or help to others|My {generous} neighbour lent us his car for the whole week.|giving,kind|stingy
genre n|a particular type of art, writing or music|Horror is her favourite film {genre}.|category,type
gentle a|kind and calm; not rough|She has a {gentle} voice.|mild,tender|rough
genuine a|real and true; sincere|The painting turned out to be {genuine}.|authentic,real|fake
gesture n|a movement of the hand or head that shows a meaning; a kind act|Bringing flowers was a thoughtful {gesture}.|signal,sign
glance v|to look quickly at something|He {glanced} at his watch.|peek,glimpse|stare
glorious a|having great beauty or glory|We had a {glorious} sunny day at the beach.|splendid,magnificent|dull
glow v|to give off a steady light|The fireflies {glowed} in the dark.|shine,gleam
gorgeous a|very beautiful|The bride looked {gorgeous} in red.|beautiful,stunning|ugly
gossip n|casual talk about other people's private lives|The office was full of {gossip} about the new boss.|rumour,chatter
grab v|to take hold of something suddenly|She {grabbed} her umbrella and ran out.|seize,snatch|release
gradually r|slowly, over a period of time|The pain {gradually} disappeared.|slowly,steadily|suddenly
graphic a|showing unpleasant details clearly|The film has some {graphic} scenes of war.|explicit,vivid
grasp v|to hold firmly; to understand|She quickly {grasped} the rules of the game.|grip,understand
grateful a|feeling thankful|I'm {grateful} for all your help.|thankful,appreciative|ungrateful
grave a|very serious and worrying|The patient is in a {grave} condition.|serious,critical|trivial
grief n|deep sadness, especially after a death|She was overcome with {grief}.|sorrow,mourning|joy
grim a|serious, gloomy and unpleasant|The doctor's face was {grim} as he gave the news.|stern,bleak|cheerful
grin v|to smile widely|He {grinned} when he saw his results.|smile,beam|frown
guarantee v|to promise that something will happen|We {guarantee} delivery within two days.|promise,assure
guilty a|having done something wrong; feeling bad about it|She felt {guilty} about lying to her friend.|culpable,ashamed|innocent
habit n|something you do often, almost without thinking|Biting your nails is a hard {habit} to break.|routine,custom
habitat n|the natural home of an animal or plant|The forest is the tiger's natural {habitat}.|home,environment
handy a|useful and easy to use; nearby|A torch is {handy} during power cuts.|useful,convenient|useless
hardy a|strong and able to survive difficult conditions|Camels are {hardy} animals that need little water.|tough,robust|delicate
harmful a|causing damage or hurt|Too much sugar is {harmful} to your teeth.|damaging,hurtful|harmless
harmony n|peaceful agreement; pleasing musical sound|People of different faiths live in {harmony} here.|accord,peace|conflict
harsh a|unpleasantly rough or severe|The punishment seemed too {harsh}.|severe,cruel|gentle
harvest n|the gathering of crops; the crops gathered|The farmers celebrated a good {harvest}.|crop,yield
hatred n|a very strong feeling of dislike|The film shows how {hatred} can destroy families.|hate,loathing|love
haven n|a safe place|The library is a {haven} of peace.|refuge,sanctuary
hazard n|a danger or risk|Wet floors are a safety {hazard}.|danger,risk|safety
heal v|to become well again; to cure|The cut on his knee {healed} quickly.|cure,mend
hedge v|to avoid giving a clear answer|The minister {hedged} when asked about the budget.|equivocate,dodge
heir n|a person who will receive someone's property or title|The prince is {heir} to the throne.|successor,inheritor
hence r|for this reason|The road was flooded, {hence} the delay.|therefore,thus
herald v|to be a sign that something is coming|The cuckoo's call {heralds} the arrival of spring.|announce,signal
heritage n|traditions and buildings passed down from the past|The fort is part of our national {heritage}.|legacy,tradition
hilarious a|extremely funny|The comedian's show was {hilarious}.|hysterical,uproarious|serious
hire v|to pay someone to work for you; to rent|They {hired} a car for the trip.|employ,rent|fire
hoax n|a trick to make people believe something false|The bomb threat turned out to be a {hoax}.|prank,trick
hollow a|having an empty space inside|The children hid in a {hollow} tree.|empty|solid
honest a|telling the truth and not cheating or stealing|Thank you for being {honest} about the mistake.|truthful,sincere|dishonest
horror n|a strong feeling of fear and shock|She watched in {horror} as the car skidded.|terror,dread
hostile a|unfriendly and aggressive|The crowd was {hostile} towards the visiting team.|unfriendly,aggressive|friendly
hug v|to hold someone tightly in your arms|She {hugged} her grandmother at the station.|embrace,cuddle
humble a|not proud; modest|Despite her fame, she remained {humble}.|modest,unassuming|arrogant
humour n|the quality of being funny; the ability to see what is funny|She has a great sense of {humour}.|comedy,wit
hybrid n|something made by combining two different things|The car is a {hybrid} that runs on petrol and electricity.|mixture,blend
iconic a|very famous and seen as a symbol of something|The Gateway of India is an {iconic} landmark.|famous,celebrated|obscure
identical a|exactly the same|The twins wore {identical} shirts.|same,alike|different
identify v|to recognize and name someone or something|Can you {identify} the man in the photo?|recognize,pinpoint
ideology n|a set of beliefs, especially political ones|The two parties have very different {ideologies}.|doctrine,beliefs
idle a|not working or active; lazy|The machines stood {idle} during the strike.|inactive,lazy|busy
ignorant a|lacking knowledge or information|I was {ignorant} of the new rules.|unaware,uninformed|knowledgeable
ignore v|to pay no attention to someone or something|She {ignored} his rude comments.|disregard,overlook|notice
immediate a|happening at once|The medicine had an {immediate} effect.|instant,prompt|delayed
immense a|extremely large|The project needs an {immense} amount of money.|huge,vast|tiny
immune a|protected from a disease; not affected by something|After the vaccine, you are {immune} to measles.|resistant,protected|susceptible
implement v|to put a plan or decision into action|The school will {implement} the new timetable next month.|carry out,execute
imply v|to suggest something without saying it directly|Are you {implying} that I'm lazy?|suggest,hint
impose v|to force a rule, tax or burden on someone|The government {imposed} a new tax on luxury cars.|enforce,levy|lift
impress v|to make someone admire you|Her speech {impressed} the judges.|amaze,inspire
improve v|to make or become better|Your English has {improved} a lot this year.|better,enhance|worsen
incident n|an event, especially an unusual or unpleasant one|The police are investigating the {incident}.|event,occurrence
independent a|free from the control of others|India became {independent} in 1947.|self-governing,free|dependent
influence n|the power to affect people or events|Her teacher had a big {influence} on her career.|effect,impact
innocent a|not guilty of a crime; harmless|The court found her {innocent}.|guiltless,blameless|guilty
insight n|a deep and clear understanding|The book gives an {insight} into village life.|understanding,perception
insist v|to demand firmly; to say firmly that something is true|She {insisted} on paying for dinner.|demand,maintain
inspire v|to fill someone with the wish to do something|Her story {inspired} many young girls.|motivate,encourage|discourage
instant a|happening immediately|The film was an {instant} success.|immediate,quick|slow
insult n|a rude remark or action that offends someone|Calling him a coward was an {insult}.|affront,slight|compliment
integrity n|the quality of being honest and having strong moral principles|She is a woman of great {integrity}.|honesty,honour|dishonesty
intend v|to plan to do something|I {intend} to finish this book tonight.|plan,mean
interim a|temporary, until something permanent is arranged|She was named {interim} director.|temporary,provisional|permanent
intimate a|very close and personal|They had an {intimate} wedding with only family.|close,personal|distant
irony n|a situation that is the opposite of what you expect|The {irony} is that the fire station burned down.|paradox,sarcasm
jealous a|unhappy because someone has something you want|He was {jealous} of his brother's success.|envious,resentful|content
journey n|a trip from one place to another|The train {journey} to Goa took twelve hours.|trip,voyage
judge v|to form an opinion about someone or something|Don't {judge} people by their clothes.|assess,evaluate
justify v|to give a good reason for something|How can you {justify} spending so much?|defend,explain
keen a|eager and enthusiastic|She is {keen} to learn how to swim.|eager,enthusiastic|reluctant
kin n|a person's family and relatives|Her next of {kin} were informed.|family,relatives
kindle v|to start a fire; to arouse a feeling|The teacher {kindled} his interest in science.|ignite,spark|extinguish
knowledge n|information and understanding gained through learning|She has a deep {knowledge} of history.|understanding,learning|ignorance
laughter n|the act or sound of laughing|The room was filled with {laughter}.|mirth,amusement|tears
lax a|not strict or careful enough|Security at the gate was {lax}.|slack,careless|strict
lazy a|not wanting to work or make an effort|The {lazy} cat slept in the sun all day.|idle,indolent|hardworking
leap v|to jump high or far|The deer {leapt} over the fence.|jump,spring
legacy n|something handed down from the past|The old library is a {legacy} of the king's love for books.|heritage,inheritance
legend n|an old, traditional story; a very famous person|The cricketer is a living {legend}.|myth,icon
legion a|very many|His fans are {legion}.|countless,numerous|few
leisure n|free time when you are not working|She reads novels in her {leisure} time.|free time,relaxation|work
lend v|to give something to someone for a short time|Could you {lend} me some money until Friday?|loan,advance|borrow
lethal a|able to cause death|The snake's bite can be {lethal}.|deadly,fatal|harmless
liable a|legally responsible; likely to do something|You will be {liable} for any damage to the car.|responsible,accountable
liberal a|open to new ideas; generous|She has {liberal} views on education.|tolerant,progressive|conservative
liberty n|the freedom to live as you wish|The prisoners longed for {liberty}.|freedom,independence|captivity
lively a|full of life and energy|The market is {lively} in the evening.|energetic,vibrant|dull
lobby v|to try to influence lawmakers|Farmers {lobbied} the government for better prices.|campaign,petition
lonely a|sad because you are alone|He felt {lonely} in the big city.|isolated,lonesome|sociable
lore n|traditional knowledge and stories|The village is rich in local {lore}.|tradition,folklore
loyal a|faithful and supportive|He has been a {loyal} friend for twenty years.|faithful,devoted|disloyal
lure v|to tempt someone into a place or action|Cheap prices {lured} shoppers to the sale.|entice,tempt|repel
lush a|growing thickly and green|The hills are {lush} after the monsoon.|green,verdant|barren
luxury n|great comfort, usually at great expense|A day off feels like a real {luxury}.|indulgence,extravagance|necessity
mandate n|an official order or authority to act|The new government has a clear {mandate} for change.|authority,approval
mandatory a|required by law or rules|Wearing a seat belt is {mandatory}.|compulsory,obligatory|optional
mar v|to spoil something|The rain {marred} an otherwise perfect day.|spoil,ruin|enhance
marvel v|to be filled with wonder|We {marvelled} at the size of the waterfall.|wonder,gape
mature a|fully grown; sensible like an adult|She is very {mature} for her age.|grown-up,sensible|childish
meanwhile r|at the same time; while something else happens|She cooked dinner; {meanwhile}, he set the table.|simultaneously
mercy n|kindness or forgiveness shown to someone you could punish|The prisoner begged for {mercy}.|compassion,clemency|cruelty
merely r|only; just|It was {merely} a suggestion.|only,simply
merge v|to combine into one|The two companies {merged} last year.|combine,unite|separate
mighty a|very strong and powerful|The {mighty} river flooded the plains.|powerful,strong|weak
mild a|gentle and not extreme|We had a {mild} winter this year.|gentle,moderate|severe
mock v|to laugh at someone unkindly|They {mocked} his old-fashioned clothes.|ridicule,tease|praise
moderate a|average in size or amount; not extreme|Cook the curry on a {moderate} heat.|medium,reasonable|extreme
modest a|not boasting about yourself; not large|Despite her success, she remained {modest}.|humble,unassuming|arrogant
moist a|slightly wet|The cake was soft and {moist}.|damp,humid|dry
momentum n|the force that keeps something moving or growing|The campaign gained {momentum}.|impetus,drive
mutual a|felt or done by each of two people|They have a {mutual} respect for each other.|shared,reciprocal|one-sided
myth n|a traditional story; a widely held false belief|It's a {myth} that goldfish have a three-second memory.|legend,misconception|fact
naive a|having too little experience to understand how the world works|It was {naive} of me to trust a stranger with my bag.|innocent,gullible|worldly
narrative n|a story or account of events|The film follows a simple {narrative}.|story,account
narrow a|small from one side to the other|The lane was too {narrow} for a car.|thin,tight|wide
nasty a|very unpleasant or unkind|He made some {nasty} comments about her dress.|unpleasant,mean|nice
native a|connected with the place where you were born|Her {native} language is Malayalam.|indigenous,local|foreign
neat a|tidy and well arranged|Her handwriting is very {neat}.|tidy,orderly|messy
nervous a|worried and anxious|She was {nervous} before her first speech.|anxious,tense|calm
neutral a|not supporting either side|Switzerland stayed {neutral} during the war.|impartial,unbiased|biased
noble a|having fine personal qualities; belonging to a high class|It was a {noble} act to return the money.|honourable,virtuous|base
norm n|what is usual or expected|Working from home has become the {norm} for many.|standard,convention|exception
notable a|important and worth noticing|The town is {notable} for its handwoven silk.|remarkable,noteworthy|ordinary
notably r|especially; in a way that is easy to notice|Several stars, {notably} the captain, played well.|particularly,especially
notion n|an idea or belief|She has no {notion} of what the job involves.|idea,concept
novel a|new and unusual|They came up with a {novel} way to recycle plastic.|new,original|familiar
oath n|a formal promise|The president took the {oath} of office.|vow,pledge
obey v|to do what you are told|Dogs can learn to {obey} simple commands.|follow,comply|disobey
objective a|based on facts, not personal feelings|A judge must be {objective}.|impartial,unbiased|subjective
observe v|to watch carefully; to notice|Scientists {observed} the birds for a year.|watch,notice
obtain v|to get something, especially with effort|You must {obtain} a visa before travelling.|get,acquire
obvious a|easy to see or understand|It was {obvious} that she was tired.|clear,evident|hidden
occasion n|a special event; a time when something happens|A wedding is a happy {occasion}.|event,celebration
occupy v|to fill a space or time; to live in|The meeting {occupied} the whole morning.|fill,take up
odd a|strange or unusual|There was something {odd} about his story.|strange,peculiar|normal
onset n|the beginning of something, usually unpleasant|The {onset} of winter brought heavy fog.|start,beginning|end
oppose v|to disagree with and try to stop something|Many residents {opposed} the new factory.|resist,object to|support
opt v|to choose|Most students {opted} for the science stream.|choose,select
ordinary a|normal and not special|It was just an {ordinary} day at the office.|normal,usual|extraordinary
outlook n|a person's attitude; what is likely to happen|She has a positive {outlook} on life.|attitude,prospect
outstanding a|extremely good; not yet paid or done|She gave an {outstanding} performance.|excellent,exceptional|mediocre
overcome v|to succeed in dealing with a problem|She {overcame} her fear of water.|conquer,defeat|succumb
pale a|having less colour than usual|She looked {pale} after the long illness.|pallid,wan|flushed
panic n|sudden, uncontrollable fear|The fire alarm caused {panic} in the cinema.|fear,alarm|calm
parallel a|side by side and never meeting; similar|The road runs {parallel} to the river.|side by side,similar|perpendicular
pardon v|to forgive; to officially free from punishment|The president {pardoned} the prisoner.|forgive,excuse|condemn
parody n|a funny imitation of someone or something|The show was a {parody} of reality TV.|spoof,satire
partial a|not complete; also favouring one side|The plan was only a {partial} success.|incomplete,limited|complete
partially r|not completely|The door was {partially} open.|partly,somewhat|completely
passive a|accepting what happens without acting|He took a {passive} role in the meeting.|inactive,submissive|active
pathetic a|causing pity; also weak and useless|The injured bird looked {pathetic}.|pitiful,sorry
patience n|the ability to wait calmly or deal with problems without anger|Teaching small children requires {patience}.|tolerance,forbearance|impatience
patient a|able to wait calmly without getting annoyed|Please be {patient}; the doctor will see you soon.|tolerant,calm|impatient
pause v|to stop for a short time|She {paused} to catch her breath.|halt,stop|continue
peaceful a|quiet and calm; without violence|We had a {peaceful} morning by the lake.|calm,tranquil|violent
perform v|to do an action or task; to entertain an audience|The surgeon {performed} the operation in two hours.|carry out,execute
permanent a|lasting for a very long time or forever|She got a {permanent} job at the bank.|lasting,enduring|temporary
permit v|to allow something|Smoking is not {permitted} in the building.|allow,let|forbid
perspective n|a particular way of thinking about something|Travel gives you a new {perspective} on life.|viewpoint,outlook
petty a|small and unimportant; mean about small things|They had a {petty} argument over who sat by the window.|trivial,small-minded|important
pity n|sympathy for someone's suffering|She felt {pity} for the homeless man.|sympathy,compassion|cruelty
plain a|simple and not decorated; easy to understand|She wore a {plain} white kurta.|simple,clear|fancy
pleasant a|enjoyable and attractive; friendly|We had a {pleasant} evening with friends.|enjoyable,agreeable|unpleasant
polite a|showing good manners|It is {polite} to say thank you.|courteous,respectful|rude
possess v|to have or own something|He {possesses} a rare collection of stamps.|own,have
potential n|qualities that may develop into success|The young player has great {potential}.|promise,capability
poverty n|the state of being very poor|Many families still live in {poverty}.|hardship,want|wealth
praise v|to say good things about someone or something|The coach {praised} the team for their effort.|commend,applaud|criticize
precious a|of great value; much loved|These old photos are {precious} to me.|valuable,treasured|worthless
precise a|exact and accurate|Give me the {precise} time of the train.|exact,accurate|vague
precisely r|exactly, with no difference at all|The train left at {precisely} six o'clock.|exactly,accurately|approximately
predict v|to say what will happen in the future|Experts {predict} heavy rain this week.|forecast,foresee
prefer v|to like one thing more than another|I {prefer} tea to coffee.|favour,choose
preserve v|to keep something safe or in good condition|They {preserved} the old temple carefully.|conserve,protect|destroy
pretend v|to act as if something is true when it is not|He {pretended} to be asleep when his mother called.|feign,fake
prevent v|to stop something from happening|Regular brushing {prevents} tooth decay.|stop,avert|allow
pride n|a feeling of satisfaction in your achievements|She looked at her medal with {pride}.|satisfaction,self-respect|shame
prison n|a building where criminals are kept|He spent three years in {prison}.|jail,lock-up
privilege n|a special right or advantage|It's a {privilege} to meet you.|honour,advantage
probe v|to investigate closely|The committee will {probe} the cause of the accident.|investigate,examine
prominent a|important or well known; easy to see|She is a {prominent} lawyer in the city.|eminent,noticeable|obscure
promise v|to say you will definitely do something|She {promised} to call me tonight.|pledge,vow
prompt a|done without delay|Thank you for your {prompt} reply.|quick,immediate|slow
prone a|likely to suffer from or do something|He is {prone} to colds in winter.|liable,inclined|resistant
propose v|to suggest a plan; to ask someone to marry you|He {proposed} a new idea at the meeting.|suggest,put forward
prospect n|the possibility of something happening|There is little {prospect} of rain.|chance,likelihood
protect v|to keep someone or something safe from harm|Sunscreen {protects} your skin.|guard,shield|endanger
protest v|to show strong disagreement with something|Students {protested} against the fee increase.|object,demonstrate|support
protocol n|the official rules for how something is done|Visitors must follow security {protocol}.|procedure,etiquette
proud a|feeling pleased about something you have done|Her parents were {proud} of her results.|pleased,gratified|ashamed
prove v|to show that something is true|Can you {prove} that you were at home?|demonstrate,confirm|disprove
punish v|to make someone suffer for doing something wrong|The teacher {punished} him for cheating.|discipline,penalize|reward
purchase v|to buy something|You can {purchase} tickets online.|buy,acquire|sell
purpose n|the reason for doing something|What is the {purpose} of your visit?|aim,intention
pursue v|to follow or chase; to try to achieve|She left her job to {pursue} her dream of acting.|chase,seek|abandon
puzzle v|to confuse someone|His strange behaviour {puzzled} his friends.|baffle,perplex|clarify
query n|a question, especially asking for information|Please email any {queries} to the office.|question,inquiry|answer
quest n|a long search for something|Their {quest} for the lost temple took three years.|search,pursuit
radical a|very new and different; extreme|The new manager made {radical} changes.|drastic,fundamental|minor
rapid a|happening very quickly|There has been {rapid} growth in the city.|fast,swift|slow
rare a|not happening or found very often|The tiger is now a {rare} sight in the wild.|uncommon,scarce|common
rash a|acting too quickly without thinking|It was a {rash} decision to quit without another job.|reckless,hasty|careful
rational a|based on reason and logic|There must be a {rational} explanation for the noise.|logical,reasonable|irrational
readily r|willingly; easily|He {readily} agreed to help.|willingly,easily|reluctantly
realize v|to become aware of something|I didn't {realize} it was so late.|understand,recognize
realm n|a kingdom; an area of activity or interest|Such ideas are in the {realm} of science fiction.|kingdom,domain
recall v|to remember something|I can't {recall} where I left my keys.|remember,recollect|forget
recognize v|to know someone or something from before|I didn't {recognize} her with short hair.|identify,know
recommend v|to suggest that something is good|Can you {recommend} a good restaurant?|suggest,advise
recover v|to become healthy again; to get back something lost|She {recovered} quickly from the fever.|recuperate,regain
reduce v|to make smaller or less|Please {reduce} the volume of the TV.|lessen,decrease|increase
reflect v|to send back light or heat; to think carefully|The lake {reflected} the mountains.|mirror,ponder
refuge n|a place of safety|They took {refuge} in a temple during the riot.|shelter,haven
refuse v|to say no to something|She {refused} to sign the form.|decline,reject|accept
regime n|a government, especially a strict one; a system|The new fitness {regime} included running every morning.|government,system
regret v|to feel sorry about something you did|I {regret} not visiting my grandmother more often.|rue,lament
reign n|the period during which a king or queen rules|Art flourished during Akbar's {reign}.|rule,sovereignty
reject v|to refuse to accept something|The publisher {rejected} her first novel.|refuse,decline|accept
relax v|to rest and become calm|We {relaxed} by the pool all afternoon.|unwind,rest|tense
release v|to set free|They {released} the bird from the cage.|free,liberate|capture
relevant a|closely connected to the subject|Please keep your answers {relevant} to the question.|pertinent,related|irrelevant
reliable a|able to be trusted or depended on|She is a {reliable} friend who always keeps her word.|dependable,trustworthy|unreliable
relief n|a feeling of comfort when worry or pain ends|It was a great {relief} to hear she was safe.|comfort,reassurance|anxiety
rely v|to depend on someone or something|You can {rely} on me to help.|depend,count
remedy n|a cure or solution|Ginger tea is a good {remedy} for a cold.|cure,treatment
remind v|to make someone remember something|{Remind} me to buy milk on the way home.|prompt,jog
remote a|far away from towns; small and unlikely|They live in a {remote} village in the mountains.|isolated,distant|near
remove v|to take something away|Please {remove} your shoes before entering.|take off,eliminate|add
render v|to cause to be; to give or provide|The storm {rendered} the road useless.|make,cause
repair v|to fix something broken|He {repaired} the bicycle himself.|fix,mend|break
rescue v|to save someone from danger|Fishermen {rescued} the boy from the river.|save,free|abandon
resign v|to leave a job officially|He {resigned} from the company last week.|quit,step down
resist v|to fight against something; to stop yourself doing something|I couldn't {resist} another piece of cake.|withstand,oppose|yield
resolve v|to find a solution; to decide firmly|They {resolved} their differences.|settle,solve
respect n|a feeling of admiration for someone's qualities|The students have great {respect} for their teacher.|admiration,esteem|contempt
restore v|to bring back to a former condition|They {restored} the old temple to its former glory.|repair,renovate|damage
retreat v|to move back or away|The army {retreated} from the border.|withdraw,pull back|advance
reveal v|to make something known or seen|She finally {revealed} her secret.|disclose,expose|conceal
revival n|a return to strength or popularity|The film led to a {revival} of interest in folk music.|resurgence,renewal|decline
reward n|something given for good work or behaviour|The police offered a {reward} for information.|prize,bonus|punishment
rift n|a serious break in a friendship; a crack|The argument caused a {rift} between the brothers.|split,breach
rigid a|stiff and not bending; strict and unwilling to change|The school has {rigid} rules about uniforms.|stiff,strict|flexible
risk n|the chance that something bad may happen|There is a {risk} of flooding this week.|danger,hazard|safety
rival n|a person or group competing against another|The two shops are fierce {rivals}.|competitor,opponent|ally
robust a|strong and healthy; hard to break|The economy remained {robust}.|sturdy,strong|fragile
rogue n|a dishonest person; one who behaves badly|The {rogue} trader lost millions of the bank's money.|scoundrel,rascal
rotten a|decayed and bad; very bad|The bananas had gone {rotten}.|decayed,spoiled|fresh
rough a|not smooth; not gentle; approximate|The road to the village is very {rough}.|uneven,harsh|smooth
royal a|connected with a king or queen|The {royal} family lived in the palace.|regal,kingly
rude a|not polite; offensive|It's {rude} to interrupt people.|impolite,insolent|polite
rue v|to regret something bitterly|He will {rue} the day he insulted her.|regret,lament
rural a|relating to the countryside|Most of the state's population is {rural}.|rustic,country|urban
rush v|to move or do something very quickly|She {rushed} to catch the bus.|hurry,race|dawdle
sacred a|holy and deserving deep respect|The Ganga is {sacred} to millions of people.|holy,revered|profane
sacrifice n|giving up something valuable for something more important|Her parents made many {sacrifices} for her education.|surrender,offering
sage n|a very wise person|The villagers sought advice from the old {sage}.|wise man,guru|fool
satisfy v|to please someone by giving what they want|Nothing seems to {satisfy} him.|please,content|disappoint
savage a|fierce, violent and uncontrolled|The village was hit by a {savage} storm.|ferocious,brutal|gentle
scandal n|a shocking event that causes public outrage|The bribery {scandal} brought down the minister.|outrage,disgrace
scent n|a pleasant smell|The {scent} of roses filled the room.|fragrance,aroma
scream v|to cry out loudly in fear or excitement|The children {screamed} on the roller coaster.|shriek,yell
secular a|not connected with religion|India is a {secular} country.|non-religious,lay|religious
seize v|to take hold of something suddenly and firmly|The police {seized} the stolen goods.|grab,capture|release
selfish a|caring only about yourself|It was {selfish} of him to eat all the sweets.|self-centred,greedy|generous
sensitive a|easily upset; quick to notice feelings|She is very {sensitive} to criticism.|delicate,touchy|insensitive
sequel n|a book or film that continues an earlier story|The {sequel} was better than the first film.|follow-up,continuation|prequel
settle v|to reach an agreement; to make a home somewhere|They {settled} the dispute out of court.|resolve,sort out
severe a|very serious or harsh|There is a {severe} shortage of doctors.|serious,acute|mild
shallow a|not deep; not thinking seriously|The children played in the {shallow} end of the pool.|superficial|deep
shame n|a painful feeling of guilt or embarrassment|He hung his head in {shame}.|disgrace,embarrassment|pride
sharp a|having a thin edge that can cut; clever|Be careful, that knife is {sharp}.|keen,pointed|blunt
sheer a|complete and total; very steep|It was {sheer} luck that we found the ring.|pure,utter
shelter n|a place that gives protection from bad weather or danger|We took {shelter} from the rain under a tree.|refuge,cover
siege n|surrounding a place to force it to surrender|The fort survived a long {siege}.|blockade,encirclement
silence n|complete quiet|There was {silence} after the announcement.|quiet,hush|noise
sink v|to go down below the surface of water|The old boat began to {sink}.|submerge,go down|float
skill n|the ability to do something well|Typing is a useful {skill}.|ability,talent
slack a|not tight; not busy|Business is {slack} in the summer months.|loose,slow|tight
slight a|small in amount or degree|There was a {slight} delay.|small,minor|large
sly a|clever at tricking people; secretive|The {sly} fox waited behind the bush.|cunning,crafty|honest
smash v|to break something violently into pieces|The ball {smashed} the window.|shatter,break
smooth a|having an even surface|The baby's skin is very {smooth}.|even,sleek|rough
sober a|not drunk; serious and sensible|The news put everyone in a {sober} mood.|serious,sensible|frivolous
solid a|hard and firm; not liquid or gas|Ice is water in its {solid} form.|firm,hard|liquid
solve v|to find an answer to a problem|She {solved} the puzzle in minutes.|resolve,work out
sour a|having a sharp, acid taste; bad-tempered|The raw mango tasted {sour}.|tart,acidic|sweet
spare a|extra, kept for when it is needed|Always carry a {spare} tyre.|extra,additional
spill v|to let liquid fall out of its container by accident|He {spilled} tea on his shirt.|overflow,slop
split v|to divide or break into parts|They {split} the bill between them.|divide,separate|join
spoil v|to damage something; to give a child too much|The rain {spoiled} our picnic.|ruin,wreck|improve
spread v|to open out; to move over a larger area|The fire {spread} quickly through the forest.|extend,expand
spur v|to encourage someone to do something|The prize {spurred} her to work harder.|motivate,encourage|discourage
squeeze v|to press something firmly|{Squeeze} a lemon over the salad.|press,crush
stable a|firm and not likely to change or fall|The patient's condition is {stable}.|steady,secure|unstable
stance n|an attitude or position on an issue|What is your {stance} on the new law?|position,viewpoint
stare v|to look at someone or something for a long time|It's rude to {stare} at people.|gaze,gape
steady a|firm and not shaking; regular|Keep the ladder {steady} while I climb.|stable,firm|shaky
steal v|to take something that is not yours|Someone {stole} my bicycle.|rob,pinch
steer v|to control the direction of a vehicle or situation|She {steered} the conversation away from money.|guide,direct
stern a|serious and strict|The {stern} headmaster rarely smiled.|strict,severe|lenient
sticky a|covered with something like glue or syrup|My hands were {sticky} after eating the jalebi.|gluey,tacky
stiff a|hard to bend or move|My legs were {stiff} after the long flight.|rigid,firm|flexible
stir v|to mix by moving a spoon round; to move slightly|{Stir} the dal so it doesn't stick to the pan.|mix,agitate
strange a|unusual or surprising|I heard a {strange} noise outside.|odd,peculiar|normal
stretch v|to make something longer or wider by pulling|{Stretch} your arms above your head.|extend,lengthen
strict a|demanding that rules are obeyed|Our maths teacher is very {strict}.|stern,firm|lenient
struggle v|to try very hard to do something difficult|She {struggled} to open the heavy door.|strive,labour
stunning a|extremely beautiful or impressive|The bride looked {stunning}.|gorgeous,breathtaking|ugly
subsequent a|coming after something else|The fire and {subsequent} flooding ruined the shop.|following,later|previous
subtle a|small and not obvious; clever and delicate|There is a {subtle} difference between the two colours.|slight,delicate|obvious
succeed v|to achieve what you wanted|She {succeeded} in passing the exam on her first try.|triumph,prosper|fail
sudden a|happening quickly and unexpectedly|There was a {sudden} change in the weather.|unexpected,abrupt|gradual
suffer v|to feel pain or unhappiness|Many people {suffer} from allergies in spring.|endure,undergo
suggest v|to put forward an idea or plan|I {suggest} we leave before the traffic starts.|propose,recommend
summit n|the top of a mountain; an important meeting|They reached the {summit} at dawn.|peak,top|base
superb a|excellent|The food at the wedding was {superb}.|excellent,splendid|awful
surface n|the outside or top layer of something|The {surface} of the lake was still.|exterior,top
surge n|a sudden, powerful increase|There was a {surge} in demand for umbrellas.|rush,increase|drop
surprise n|something unexpected|The party was a complete {surprise}.|shock,astonishment
survive v|to continue to live despite danger|Only two people {survived} the crash.|outlive,endure|perish
suspect v|to think something is likely, often something bad|I {suspect} he forgot about the meeting.|suppose,distrust
sustain v|to keep something going; to suffer an injury|The driver {sustained} minor injuries.|maintain,support
swamp v|to overwhelm with too much of something|The office was {swamped} with calls.|flood,overwhelm
sway v|to move slowly from side to side; to influence|The trees {swayed} in the wind.|swing,influence
swear v|to make a serious promise; to use rude words|I {swear} I will tell the truth.|promise,vow
swift a|happening quickly|The police made a {swift} arrest.|quick,rapid|slow
symbol n|a sign or object that represents something|The lotus is a {symbol} of purity.|emblem,sign
sympathy n|feeling sorry for someone's trouble|We sent our {sympathy} to the family.|compassion,pity|indifference
talent n|a natural ability to do something well|She has a real {talent} for singing.|gift,flair
tame a|not wild or dangerous; dull|The deer in the park are quite {tame}.|domesticated,docile|wild
temper n|a tendency to become angry|He has a quick {temper}.|anger,irritability
temporary a|lasting only for a short time|He found a {temporary} job for the summer.|short-term,interim|permanent
tender a|gentle and caring; soft and easy to cut|She gave the child a {tender} kiss.|gentle,loving|harsh
tenure n|the period of holding an official position|During her {tenure}, the school grew rapidly.|term,incumbency
terrain n|land of a particular kind|The jeep is built for rough {terrain}.|ground,landscape
thereby r|as a result of this|He saved money, {thereby} avoiding a loan.|thus,hence
tidy a|neat and in order|Keep your room {tidy}.|neat,orderly|messy
token n|a symbol of a feeling; a small coin-like disc|Please accept this gift as a {token} of our thanks.|symbol,sign
tough a|strong and hard to break; difficult|It was a {tough} decision to leave home.|hard,sturdy|easy
toxic a|poisonous|The factory dumped {toxic} waste in the river.|poisonous,harmful|harmless
tradition n|a custom passed down from the past|Lighting lamps on Diwali is a {tradition}.|custom,convention
tragic a|very sad, often involving death|It was a {tragic} accident.|heartbreaking,devastating|happy
trait n|a quality that is part of someone's character|Honesty is her best {trait}.|characteristic,quality
trauma n|a deeply upsetting experience; a physical injury|The children suffered {trauma} after the earthquake.|shock,distress
treasure n|gold, jewels or other valuable things|The pirates buried their {treasure} on the island.|riches,valuables
trek n|a long, difficult journey on foot|We went on a three-day {trek} in the Himalayas.|hike,expedition
trick n|something done to deceive or fool someone|The phone call was a {trick} to get his bank details.|ruse,scam
triumph n|a great victory or success|The film was a {triumph} for the young director.|victory,success|defeat
ugly a|unpleasant to look at|They built an {ugly} concrete wall.|unattractive,hideous|beautiful
ultimate a|final; the best or greatest|Winning the World Cup is the {ultimate} goal.|final,supreme
uniform a|the same everywhere; not changing|The houses are {uniform} in size.|consistent,identical|varied
unique a|being the only one of its kind|Every fingerprint is {unique}.|distinctive,singular|common
unite v|to join together|The disaster {united} the whole community.|combine,join|divide
upset a|unhappy and worried|She was {upset} about failing the test.|distressed,hurt|calm
urge v|to strongly advise or encourage|Doctors {urge} people to exercise regularly.|encourage,press|discourage
urgent a|needing immediate attention|I have an {urgent} message for the manager.|pressing,critical|unimportant
utter v|to say something|She didn't {utter} a single word all evening.|speak,voice
utterly r|completely|I was {utterly} exhausted.|completely,totally|partly
vacant a|empty; not occupied|There are no {vacant} seats on the train.|empty,unoccupied|occupied
vague a|not clear or detailed|He gave a {vague} answer about his plans.|unclear,hazy|precise
vain a|too proud of your looks; useless|He made a {vain} attempt to catch the bus.|conceited,futile|modest
valid a|legally acceptable; logical|Your ticket is {valid} for one month.|legitimate,sound|invalid
variable a|likely to change|The weather in the hills is {variable}.|changeable,unpredictable|constant
vast a|extremely large|The Thar is a {vast} desert.|huge,immense|tiny
vent v|to express a strong feeling, especially anger|He {vented} his frustration on the punching bag.|express,release|suppress
venture n|a new and risky business or activity|Their new {venture} is a bakery.|enterprise,undertaking
verdict n|a decision in a court case; an opinion|The jury reached a {verdict} of not guilty.|judgment,ruling
verge n|the edge of something; the point just before something happens|She was on the {verge} of tears.|brink,edge
veteran n|a person with long experience; a former soldier|The {veteran} actor has worked in films for fifty years.|old hand,expert|novice
veto v|to officially reject a decision|The president {vetoed} the bill.|reject,block|approve
viable a|able to work successfully|Is the plan financially {viable}?|feasible,workable|impractical
victim n|a person harmed by a crime, accident or disaster|The {victims} of the flood were given shelter.|casualty,sufferer
victory n|success in a game, war or contest|The team celebrated its {victory}.|win,triumph|defeat
vintage a|old but of high quality|He collects {vintage} cars.|classic,old|modern
violent a|using force to hurt or damage|The film has some {violent} scenes.|brutal,aggressive|peaceful
virtue n|a good moral quality|Patience is a {virtue}.|goodness,merit|vice
visible a|able to be seen|The fort is {visible} from the highway.|noticeable,apparent|invisible
vista n|a pleasant view|The road offers lovely {vistas} of the valley.|view,panorama
vital a|absolutely necessary|Water is {vital} for life.|essential,crucial|unimportant
vivid a|very bright; clear and detailed|I have {vivid} memories of my first day at school.|bright,clear|dull
vogue n|the popular fashion at a particular time|Vintage clothes are in {vogue} again.|fashion,trend
void n|a completely empty space|His death left a {void} in her life.|emptiness,gap
volunteer n|a person who offers to work without pay|{Volunteers} cleaned up the beach.|helper,unpaid worker
warn v|to tell someone about a possible danger|The radio {warned} fishermen about the cyclone.|alert,caution
warp v|to bend out of shape; to distort|The wooden door {warped} in the rain.|bend,twist|straighten
warrant v|to make something necessary or justified|The situation {warrants} an investigation.|justify,merit
wary a|careful because of possible danger|Be {wary} of strangers offering free gifts.|cautious,suspicious|careless
wealth n|a large amount of money or property|He built his {wealth} through hard work.|riches,fortune|poverty
wealthy a|having a lot of money|A {wealthy} businessman bought the old palace.|rich,affluent|poor
weird a|very strange and unusual|I heard a {weird} noise in the attic.|strange,odd|normal
wicked a|evil or morally wrong|The {wicked} witch cast a spell on the princess.|evil,sinful|good
wipe v|to clean something by rubbing it|She {wiped} the table with a cloth.|clean,mop
wisdom n|the ability to use knowledge and experience to make good decisions|Grandpa's {wisdom} helped us through hard times.|insight,judgment|folly
withdraw v|to take back or remove; to leave|He {withdrew} money from the bank.|remove,retreat|deposit
worship v|to show great respect to a god; to love someone greatly|Millions {worship} at the temple every year.|revere,adore
worthy a|deserving respect, attention or support|The school is raising money for a {worthy} cause.|deserving,admirable|unworthy
wound n|an injury to the body|The soldier's {wound} healed slowly.|injury,cut
wrap v|to cover something in paper or cloth|She {wrapped} the gift in red paper.|cover,pack|unwrap
wrath n|extreme anger|The child feared his father's {wrath}.|fury,rage|calm
yell v|to shout loudly|He {yelled} at the boys to get off his lawn.|shout,scream|whisper
yield v|to produce; to give in|The farm {yields} two crops a year.|produce,surrender|resist
`;

const INTERMEDIATE = `
abide v|to accept or put up with something unpleasant|I can't {abide} people who talk during a film.|tolerate,bear
abolish v|to officially end a law, system or practice|Many countries have voted to {abolish} the death penalty.|end,scrap|establish
abrupt a|sudden and unexpected, often rudely so|The meeting came to an {abrupt} end when the power failed.|sudden,curt|gradual
abruptly r|suddenly and unexpectedly, sometimes rudely|The music stopped {abruptly}.|suddenly,unexpectedly|gradually
abundant a|existing in large amounts; more than enough|Fresh mangoes are {abundant} in the markets every summer.|plentiful,ample|scarce
accelerate v|to go faster, or make something happen sooner|The car began to {accelerate} down the empty highway.|speed up,quicken|slow
accessible a|easy to reach, enter, use or understand|The new station is fully {accessible} to wheelchair users.|reachable,approachable|inaccessible
accidentally r|by chance; without meaning to|I {accidentally} deleted the photos.|unintentionally,inadvertently|deliberately
acclaim n|enthusiastic public praise|Her first film won {acclaim} from critics around the world.|praise,applause|criticism
accommodate v|to provide room for, or adjust to fit someone's needs|The hotel can {accommodate} up to three hundred guests.|house,hold
accomplish v|to succeed in doing something|We {accomplished} more in one week than in the whole month before.|achieve,complete|fail
accountable a|expected to explain your actions and accept responsibility|Leaders must be held {accountable} for their decisions.|responsible,answerable
accuse v|to say that someone has done something wrong|She {accused} her neighbour of stealing her newspaper.|charge,blame|defend
accustomed a|used to something because it happens often|After a month in Shimla, we were {accustomed} to the cold.|used,familiar|unaccustomed
acknowledge v|to accept or admit that something is true|He finally {acknowledged} that he had made a mistake.|admit,recognize|deny
adamant a|refusing to change your mind|He was {adamant} that he had locked the door.|firm,insistent|flexible
adept a|very skilled at something|She is {adept} at solving puzzles.|skilled,expert|clumsy
adhere v|to stick firmly; to follow a rule closely|All players must {adhere} to the rules of the tournament.|stick,follow|ignore
adorn v|to decorate or make more beautiful|Lamps and flowers {adorned} every doorway during Diwali.|decorate,embellish
advent n|the arrival of an important person, thing or event|The {advent} of smartphones changed how we take photos.|arrival,coming|departure
aesthetic a|connected with beauty and how things look|The old building has great {aesthetic} appeal.|artistic,visual
affinity n|a natural liking for or connection with something|She has a strong {affinity} for the mountains.|liking,bond|aversion
affirm v|to state firmly that something is true|The minister {affirmed} his support for the new law.|confirm,declare|deny
affluent a|having a lot of money; wealthy|They live in an {affluent} suburb with big gardens.|wealthy,prosperous|poor
aftermath n|the period of consequences after a bad event|Volunteers helped clean up in the {aftermath} of the cyclone.|consequences,wake
aggregate n|a total formed by adding several amounts|She scored ninety per cent in {aggregate}.|total,sum
agile a|able to move quickly and easily|The {agile} goalkeeper dived and saved the penalty.|nimble,quick|clumsy
agony n|extreme physical or mental pain|He was in {agony} after twisting his ankle.|anguish,torment|comfort
alias n|a false or extra name used by someone|The con man used the {alias} "Mr Kapoor" at every hotel.|pseudonym,nickname
align v|to put things in a straight line; to agree with|Their goals {align} with ours.|line up,match
allege v|to claim something is true without proving it|The newspaper {alleged} that the officials took bribes.|claim,assert
allegedly r|according to what people say, without proof|The man {allegedly} stole three cars.|reportedly,supposedly
allegiance n|loyalty to a person, group or country|Soldiers swear {allegiance} to the nation.|loyalty,devotion|disloyalty
alleviate v|to make pain or a problem less severe|This medicine should {alleviate} the pain quickly.|ease,relieve|worsen
allure n|the quality of being powerfully attractive|The {allure} of city life drew him away from the village.|charm,appeal
aloof a|unfriendly and distant; not involved|The new student seemed {aloof}, but he was only shy.|distant,detached|friendly
ambiguous a|having more than one possible meaning; unclear|The instructions were {ambiguous}, so nobody knew what to do.|unclear,vague|clear
ambition n|a strong wish to achieve something|Her {ambition} is to climb Everest one day.|aspiration,goal
ambush n|a surprise attack from a hidden position|The soldiers were caught in an {ambush}.|trap,surprise attack
amend v|to make small changes to improve a text or law|Parliament voted to {amend} the constitution.|revise,modify
amnesty n|an official pardon for a group of people|The government declared an {amnesty} for political prisoners.|pardon,reprieve
amuse v|to make someone laugh or smile|The clown {amused} the children for an hour.|entertain,delight|bore
analogy n|a comparison that explains one thing by another|The teacher used the {analogy} of a pump to explain the heart.|comparison,parallel
anarchy n|a state of disorder with no authority|The country fell into {anarchy} after the government collapsed.|chaos,lawlessness|order
ancestor n|a relative who lived long before you|My {ancestors} came from a small village in Punjab.|forebear,forefather|descendant
anguish n|severe mental or physical pain|The parents waited in {anguish} for news of their son.|agony,torment|joy
annex v|to take control of a territory by force|The empire {annexed} the neighbouring kingdom.|seize,take over
annoy v|to make someone slightly angry|The constant honking began to {annoy} me.|irritate,bother|please
anomaly n|something that differs from what is normal|The warm day in January was an {anomaly}.|oddity,aberration|norm
anticipate v|to expect something and prepare for it|We {anticipate} heavy traffic during the festival.|expect,foresee
apathy n|lack of interest or concern|Voter {apathy} led to a very low turnout.|indifference,unconcern|enthusiasm
apparatus n|equipment needed for a particular job|The lab has new breathing {apparatus}.|equipment,gear
appetite n|a desire to eat; a strong wish for something|The long walk gave everyone a huge {appetite}.|hunger,craving
applaud v|to clap to show approval; to praise|The audience stood up to {applaud} the singer.|clap,praise|criticize
apprentice n|someone learning a trade from a skilled worker|He worked as an {apprentice} to a carpenter for two years.|trainee,learner|master
arbitrary a|based on chance or whim rather than reason|The rules seemed {arbitrary} and unfair.|random,unreasoned|reasoned
archaic a|very old or old-fashioned|"Thou" is an {archaic} word for "you".|antiquated,obsolete|modern
ardent a|very enthusiastic and passionate|He is an {ardent} supporter of his local football club.|passionate,fervent|indifferent
arguably r|in a way that can be supported with reasons|She is {arguably} the best player in the country.|possibly,conceivably
arid a|very dry, with little or no rain|Few crops grow in this {arid} region.|dry,parched|humid
aroma n|a pleasant, noticeable smell|The {aroma} of fresh coffee filled the kitchen.|fragrance,scent|stench
arrogant a|behaving as if you are better than others|The {arrogant} player refused to shake hands.|conceited,haughty|humble
artisan n|a skilled worker who makes things by hand|Local {artisans} sell carved toys at the fair.|craftsman,craftsperson
ascend v|to go or climb up|We watched the hot-air balloon {ascend} into the sky.|climb,rise|descend
aspire v|to have a strong wish to achieve something|Many young people {aspire} to work in technology.|aim,hope
assemble v|to gather together; to put the parts of something together|It took us an hour to {assemble} the new bookshelf.|gather,build|dismantle
assert v|to state something firmly and confidently|She {asserted} that the money was hers.|declare,maintain|deny
astray r|away from the right path or direction|The letter went {astray} in the post.|off course
attain v|to succeed in getting or reaching something|Few climbers {attain} the summit without oxygen.|achieve,reach
attest v|to show or prove that something is true|Thousands of fans can {attest} to her talent.|confirm,vouch
attire n|clothes, especially formal ones|Formal {attire} is required at the ceremony.|clothing,dress
attribute v|to say something was caused or made by someone|Doctors {attribute} the rise in illness to air pollution.|ascribe,credit
audible a|loud enough to be heard|Her voice was barely {audible} over the music.|clear,detectable|inaudible
authentic a|real and genuine, not a copy|Is this an {authentic} Mughal painting?|genuine,real|fake
autonomy n|the freedom to govern or decide for yourself|Teachers want more {autonomy} in planning their lessons.|independence,freedom|dependence
auxiliary a|giving extra help or support|The hospital has an {auxiliary} power supply.|backup,supplementary|main
avenge v|to punish someone for a wrong done to you or others|The hero swore to {avenge} his brother's death.|revenge,retaliate|forgive
avert v|to prevent something bad from happening|Quick action {averted} a disaster.|prevent,avoid
avid a|very keen and enthusiastic|He is an {avid} reader of detective novels.|keen,eager|indifferent
axiom n|a statement accepted as obviously true|It is an {axiom} that practice makes perfect.|principle,truism
backdrop n|the background to a scene or event|The hills formed a beautiful {backdrop} to the wedding.|background,setting
backlash n|a strong negative reaction to a change or event|The price rise caused a huge {backlash} from customers.|reaction,outcry
badger v|to keep asking someone to do something|The kids {badgered} their father to buy a puppy.|pester,nag
bankrupt a|unable to pay what you owe|The airline went {bankrupt} after years of losses.|insolvent,broke|solvent
banquet n|a large, formal meal for many people|A grand {banquet} was held to honour the winners.|feast,dinner
banter n|friendly, teasing conversation|The friends enjoyed some light {banter} over chai.|teasing,joking
barren a|unable to produce crops or fruit; empty|Nothing grew on the {barren} hillside.|infertile,bare|fertile
beacon n|a light that guides or warns; an inspiring example|She was a {beacon} of hope for the village girls.|signal,guiding light
benchmark n|a standard used for comparison|The new phone sets a {benchmark} for battery life.|standard,yardstick
beneficial a|helpful or good for you|Regular walking is {beneficial} to your health.|helpful,advantageous|harmful
benign a|gentle and kind; also not harmful|Luckily, the lump turned out to be {benign}.|harmless,mild|malignant
beset v|to trouble someone continuously|The project was {beset} by delays.|plague,afflict
betray v|to be disloyal to someone who trusts you|He {betrayed} his friend's secret to the whole class.|deceive,double-cross
bigot n|a person who is unfairly intolerant of other groups|Only a {bigot} would judge people by their religion.|racist,zealot
bland a|lacking flavour or interest|Without salt, the soup tasted {bland}.|tasteless,dull|spicy
blatant a|obvious and done openly, without shame|It was a {blatant} lie, and everyone knew it.|flagrant,glaring|subtle
bleak a|cold and unwelcoming; without hope|The future looked {bleak} after the factory closed.|grim,dismal|bright
blight n|something that damages or spoils|Litter is a {blight} on our beaches.|curse,plague
bloated a|swollen with gas or liquid; too big|I felt {bloated} after the huge wedding lunch.|swollen,puffed
blossom v|to produce flowers; to develop well|She has {blossomed} into a confident speaker.|flourish,bloom|wither
bluff v|to pretend you are stronger or know more than you do|He was {bluffing}; he didn't have the winning card.|pretend,fake
blush v|to go red in the face from embarrassment|She {blushed} when he praised her singing.|redden,flush
boast v|to talk too proudly about yourself|He likes to {boast} about his expensive car.|brag,show off
bolster v|to support or strengthen something|The win {bolstered} the team's confidence.|strengthen,boost|weaken
boon n|something helpful that makes life better|The new metro line is a {boon} for office workers.|blessing,benefit|curse
boredom n|the feeling of having nothing interesting to do|He played games on his phone to fight the {boredom} of the long journey.|tedium,dullness|excitement
boycott v|to refuse to buy, use or join something as a protest|Students {boycotted} the canteen over the price increase.|shun,avoid
brag v|to talk too proudly about what you have or have done|He {bragged} about his marks to everyone.|boast,show off
brawl n|a rough, noisy fight|A {brawl} broke out outside the stadium.|fight,scuffle
breadth n|the distance from side to side; wide range|The library has a great {breadth} of books.|width,range
breakthrough n|an important discovery or development|Scientists made a {breakthrough} in cancer research.|advance,discovery|setback
bribe n|money or a gift offered to persuade someone to act dishonestly|The official was caught accepting a {bribe}.|kickback,payoff
bribery n|the crime of offering money to influence someone|The minister faced charges of {bribery}.|corruption,graft
brim n|the top edge of a cup; the edge of a hat|She filled the glass to the {brim}.|rim,edge
brink n|the edge of a steep place; the point just before something happens|The company was on the {brink} of collapse.|edge,verge
brisk a|quick and energetic|We went for a {brisk} walk before breakfast.|fast,lively|slow
brittle a|hard but easily broken|Old plastic becomes {brittle} in the sun.|fragile,breakable|flexible
brood v|to think for a long time about something that upsets you|He {brooded} over the argument all evening.|dwell,mope
browse v|to look through things in a relaxed way|We {browsed} the bookshop for an hour.|look around,scan
buckle v|to bend or collapse under pressure; to fasten|The bridge {buckled} under the weight of the trucks.|bend,collapse
budge v|to move slightly; to change your mind|The heavy door wouldn't {budge}.|shift,move
bulky a|large and awkward to carry|The {bulky} parcel wouldn't fit in the letterbox.|unwieldy,large|compact
bulletin n|a short official news report|The hospital issued a {bulletin} on the patient's health.|report,announcement
bumpy a|having an uneven surface; not smooth|It was a {bumpy} ride on the village road.|rough,uneven|smooth
burglar n|someone who breaks into a building to steal|The {burglar} escaped through the back window.|thief,robber
candid a|honest and direct, even when the truth is unwelcome|I asked for her {candid} opinion of my essay.|frank,blunt|evasive
captive n|a person who is held prisoner|The {captives} were freed after a week.|prisoner,hostage|captor
cardinal a|most important; basic|Punctuality is a {cardinal} rule in our office.|fundamental,chief
careless a|not taking enough care|A {careless} mistake cost him five marks.|negligent,sloppy|careful
carnage n|the killing of many people|The film's battle scenes showed the {carnage} of war.|slaughter,bloodshed
carve v|to cut wood or stone into a shape|He {carved} a small elephant from sandalwood.|sculpt,cut
cascade v|to fall or flow quickly in large amounts|Water {cascaded} down the rocks.|pour,tumble
casually r|in a relaxed, informal way|He {casually} mentioned that he had won the lottery.|offhandedly,informally|formally
catalyst n|something that causes an important change|The protest was a {catalyst} for new laws.|trigger,spark
cautious a|careful to avoid danger or risk|Be {cautious} when you cross a busy road.|careful,wary|reckless
caveat n|a warning or condition|He agreed, with one {caveat}: no work on Sundays.|warning,proviso
censor v|to remove parts of books, films or news thought harmful|The government {censored} the article before it was printed.|ban,suppress
charitable a|kind and generous to people in need|The temple runs a {charitable} kitchen that feeds hundreds.|generous,benevolent|mean
cheerful a|happy and full of good spirits|The nurse was always {cheerful}, even on night shifts.|happy,jolly|gloomy
cherish v|to love and care for something deeply|I will always {cherish} the memories of that trip.|treasure,value|neglect
chore n|a routine task, especially housework|Washing dishes is my least favourite {chore}.|task,job
chronicle n|a written record of events in time order|The book is a {chronicle} of the freedom struggle.|history,record
clarify v|to make something clearer and easier to understand|Could you {clarify} what you mean by "soon"?|explain,elucidate|confuse
cliche n|a phrase or idea used so often it is no longer interesting|"Time heals all wounds" is a {cliche}.|platitude,truism
clique n|a small, exclusive group of people|The popular {clique} never let outsiders join.|circle,set
clumsy a|moving or doing things awkwardly and carelessly|The {clumsy} waiter dropped a tray of glasses.|awkward,ungainly|graceful
coax v|to persuade someone gently and patiently|We {coaxed} the frightened kitten out from under the car.|cajole,persuade|force
cognitive a|connected with thinking and understanding|Puzzles help keep your {cognitive} skills sharp.|mental,intellectual
coherent a|clear, logical and easy to understand|She gave a {coherent} account of what happened.|logical,lucid|confused
coincide v|to happen at the same time|My birthday {coincides} with Diwali this year.|concur,overlap
collateral n|property promised as security for a loan|He used his house as {collateral} for the loan.|security,guarantee
colleague n|a person you work with|She went to lunch with a {colleague} from her office.|coworker,associate
colossal a|extremely large|The new stadium is {colossal}.|huge,enormous|tiny
commence v|to begin|The ceremony will {commence} at ten o'clock.|begin,start|end
commend v|to praise someone formally|The mayor {commended} the firefighters for their bravery.|praise,applaud|criticize
commodity n|a product that can be bought and sold|Rice is the main {commodity} traded in this market.|product,goods
compassion n|deep sympathy and a wish to help those who suffer|The nurse treated every patient with {compassion}.|sympathy,empathy|cruelty
compatible a|able to exist or work together well|This charger is {compatible} with most phones.|suitable,consistent|incompatible
compel v|to force someone to do something|The rain {compelled} us to cancel the picnic.|force,oblige
compelling a|very interesting or convincing|She made a {compelling} case for a new library.|convincing,persuasive|weak
compensate v|to give someone something to make up for a loss|The airline {compensated} passengers for the delay.|repay,reimburse
competent a|having enough skill to do something well|She is a {competent} driver.|capable,able|incompetent
complement v|to go well with something and make it better|The mint chutney {complements} the samosas perfectly.|enhance,suit
compliment n|a polite remark that praises someone|She blushed at the {compliment} on her singing.|praise,tribute|insult
comprehend v|to understand something fully|I couldn't {comprehend} why he was so angry.|understand,grasp
comprehensive a|including everything or nearly everything|The guidebook gives a {comprehensive} list of hotels.|complete,thorough|partial
compromise n|an agreement in which each side gives up something|After hours of talks, they reached a {compromise}.|settlement,middle ground
compulsory a|required by law or a rule|Wearing a helmet is {compulsory} for bikers.|mandatory,obligatory|optional
conceal v|to hide something|He {concealed} the gift under his bed.|hide,cover|reveal
concede v|to admit that something is true, often unwillingly|She {conceded} that her plan had some problems.|admit,acknowledge|deny
conceive v|to form an idea or plan in your mind|He {conceived} the idea for the app on a train journey.|imagine,devise
concise a|giving information clearly in few words|Keep your answers short and {concise}.|brief,succinct|wordy
concur v|to agree with someone or something|The doctors all {concurred} that she needed rest.|agree,assent|disagree
condemn v|to say strongly that something is wrong|Leaders around the world {condemned} the attack.|denounce,criticize|praise
confer v|to discuss something with others; to give an honour|The judges {conferred} before announcing the winner.|consult,discuss
confess v|to admit you have done something wrong|He {confessed} that he had broken the window.|admit,own up|deny
conform v|to follow accepted rules or customs|Students must {conform} to the school dress code.|comply,obey|rebel
confront v|to face a difficult person or situation directly|She finally {confronted} her fear of heights.|face,challenge|avoid
confuse v|to make someone unable to understand|The new signs {confused} many drivers.|puzzle,baffle|clarify
consecutive a|following one after another without a break|It rained for five {consecutive} days.|successive,continuous
consensus n|general agreement among a group|The team reached a {consensus} on the new logo.|agreement,accord|disagreement
consequence n|a result of an action or situation|Losing his job was a {consequence} of his carelessness.|result,outcome|cause
consequently r|as a result|He missed the bus and {consequently} was late.|therefore,hence
conserve v|to protect something from loss or waste|Turn off the lights to {conserve} electricity.|save,preserve|waste
construct v|to build or make something|They plan to {construct} a bridge across the river.|build,erect|demolish
contempt n|a feeling that someone is worthless or deserves no respect|She looked at the bully with {contempt}.|scorn,disdain|respect
contend v|to compete; to argue that something is true|Four teams will {contend} for the trophy.|compete,claim
controversial a|causing a lot of public disagreement|The umpire's {controversial} decision angered the crowd.|contentious,disputed
convenient a|easy, useful or suitable for your needs|The shop is {convenient} because it's near my house.|handy,suitable|inconvenient
conventional a|following traditional ideas or methods|They had a {conventional} wedding with all the rituals.|traditional,customary|unconventional
convict v|to declare someone guilty of a crime in court|The court {convicted} him of fraud.|condemn,sentence|acquit
cosy a|warm, comfortable and relaxing|We sat in the {cosy} cafe while it rained outside.|snug,comfortable|cold
covert a|secret or hidden|The army launched a {covert} operation.|secret,clandestine|overt
coy a|pretending to be shy; unwilling to share information|She was {coy} about her age.|shy,evasive|forthcoming
crafty a|clever at getting what you want, often by tricks|The {crafty} fox tricked the crow into dropping its food.|cunning,sly|naive
cranky a|bad-tempered and easily annoyed|The baby gets {cranky} when he's tired.|grumpy,irritable|cheerful
crave v|to want something very strongly|After the long trek, I {craved} a cold drink.|long for,desire
credible a|able to be believed|The witness gave a {credible} account of the accident.|believable,plausible|incredible
cringe v|to feel embarrassed; to move back in fear|I {cringe} when I see my old school photos.|wince,flinch
criticize v|to say what is wrong with someone or something|He {criticized} the film for being too long.|condemn,fault|praise
crumble v|to break into small pieces|The old wall {crumbled} when we touched it.|disintegrate,collapse
crux n|the most important point|The {crux} of the matter is money.|core,heart
cryptic a|mysterious and hard to understand|She left a {cryptic} note on the fridge.|puzzling,obscure|clear
cuddle v|to hold someone closely with your arms|The little girl {cuddled} her teddy bear.|hug,embrace
culprit n|the person responsible for a crime or problem|The police caught the {culprit}.|offender,wrongdoer
cunning a|clever at deceiving people|The {cunning} thief escaped through the roof.|crafty,sly|naive
curator n|a person in charge of a museum or collection|The {curator} explained the history of each painting.|keeper,custodian
curiosity n|a strong wish to know or learn something|Her {curiosity} led her to open the old box.|inquisitiveness,interest|indifference
curt a|rudely brief|She gave a {curt} reply and walked away.|abrupt,brusque|polite
customary a|usual or traditional|It is {customary} to offer guests a cup of tea.|usual,traditional|unusual
cynical a|believing people act only for selfish reasons|He is {cynical} about politicians' promises.|sceptical,distrustful|trusting
daring a|brave and willing to take risks|The firefighters made a {daring} rescue from the roof.|bold,audacious|timid
daunting a|seeming difficult and frightening|Learning a new language can be {daunting}.|intimidating,formidable|easy
deceit n|the act of hiding the truth to trick people|The scheme was built on lies and {deceit}.|deception,dishonesty|honesty
deceive v|to make someone believe something that is not true|The advert {deceived} buyers about the price.|mislead,fool
decisive a|able to choose quickly and firmly; settling an issue|Her goal was the {decisive} moment of the match.|conclusive,determined|indecisive
decorate v|to make something look more attractive|We {decorated} the house with lights for Diwali.|adorn,embellish
dedicate v|to give your time and energy to something|She {dedicated} her life to helping the poor.|devote,commit
deem v|to consider or judge something in a particular way|The bridge was {deemed} unsafe after the flood.|consider,judge
defer v|to delay something until later; to accept another's opinion|They {deferred} the decision until next month.|postpone,delay|advance
deft a|quick and skilful|With a few {deft} strokes, she drew a horse.|skilful,nimble|clumsy
defunct a|no longer existing or working|The old factory is now {defunct}.|extinct,obsolete|active
defy v|to refuse to obey; to resist|The protesters {defied} the curfew.|disobey,resist|obey
degrade v|to make someone feel worthless; to make worse in quality|Plastic takes centuries to {degrade}.|demean,deteriorate|improve
delegate v|to give part of your work to someone else|A good manager knows how to {delegate} tasks.|assign,entrust
deliberate a|done on purpose; slow and careful|It was a {deliberate} attempt to mislead us.|intentional,planned|accidental
deliberately r|on purpose; slowly and carefully|She {deliberately} ignored his message.|intentionally,purposely|accidentally
delve v|to search deeply for information|The book {delves} into the history of the city.|dig,explore
demise n|the end or death of something|The internet led to the {demise} of many video shops.|end,death|birth
denote v|to be a sign of; to mean|The red dots on the map {denote} hospitals.|indicate,signify
depict v|to show in a picture or describe in words|The painting {depicts} a village festival.|portray,represent
deploy v|to move people or equipment into position for use|Troops were {deployed} to help after the floods.|position,station
deport v|to force a foreigner to leave a country|He was {deported} for working without a visa.|expel,banish
derive v|to get something from a source|Many English words are {derived} from Latin.|obtain,originate
descend v|to go down|The plane began to {descend} towards the runway.|go down,drop|ascend
deserted a|empty, with no people|The streets were {deserted} at midnight.|empty,abandoned|crowded
despair n|the complete loss of hope|He was in {despair} after failing the exam again.|hopelessness,misery|hope
despise v|to hate someone or something very much|She {despises} people who lie.|loathe,detest|admire
detain v|to keep someone somewhere officially|The police {detained} two men for questioning.|hold,arrest|release
deter v|to discourage someone from doing something|High fines {deter} people from littering.|discourage,prevent|encourage
detour n|a longer route taken to avoid something|We took a {detour} around the flooded road.|diversion,bypass
devise v|to plan or invent something|She {devised} a clever way to save water.|invent,create
devoid a|completely without something|The speech was {devoid} of any real ideas.|lacking,empty|full
devote v|to give your time or energy to something|He {devotes} his weekends to teaching poor children.|dedicate,commit
devour v|to eat something quickly and hungrily|The boys {devoured} the pizza in minutes.|gobble,wolf
devout a|deeply religious|Her {devout} grandmother prays every morning.|pious,religious
dialect n|a form of a language spoken in one area|People in the village speak a local {dialect}.|vernacular,idiom
diaspora n|people who have spread from their homeland to other countries|The Indian {diaspora} celebrates Diwali worldwide.|dispersion,migrants
dictate v|to say words for someone to write down; to give orders|She {dictated} a letter to her assistant.|command,order
dilemma n|a situation where you must choose between two difficult options|She faced a {dilemma}: take the job abroad or stay near her family.|predicament,quandary
dilute v|to make a liquid weaker by adding water|{Dilute} the juice with cold water.|water down,thin|concentrate
diminish v|to become or make smaller or less|The pain {diminished} after an hour.|decrease,lessen|increase
diplomatic a|good at dealing with people without upsetting them|She gave a {diplomatic} answer to avoid an argument.|tactful,polite|tactless
disappear v|to go out of sight|The sun {disappeared} behind the clouds.|vanish,fade|appear
disappoint v|to fail to meet someone's hopes|The film {disappointed} fans of the book.|let down,dismay|satisfy
discard v|to throw away something you no longer want|{Discard} the seeds before cooking the peppers.|throw away,dump|keep
discern v|to notice or understand something not obvious|I could barely {discern} the path in the fog.|perceive,detect
disciple n|a follower of a teacher or leader|The guru had many {disciples}.|follower,devotee|leader
disclose v|to make information known|The company refused to {disclose} its profits.|reveal,divulge|conceal
discord n|disagreement between people|The decision caused {discord} within the family.|conflict,strife|harmony
discourse n|serious discussion or writing about a subject|The book adds to the {discourse} on climate change.|discussion,debate
discreet a|careful not to cause embarrassment or attract attention|She made a {discreet} phone call from the corridor.|tactful,cautious|indiscreet
discretion n|the freedom to decide; good judgment about privacy|The tip is left to the customer's {discretion}.|judgment,choice
disdain n|a feeling that someone or something is not worth respect|She looked at the cheap gift with {disdain}.|contempt,scorn|respect
disgrace n|loss of respect because of bad behaviour|The minister resigned in {disgrace}.|shame,dishonour|honour
disguise v|to change appearance so as not to be recognized|The spy {disguised} himself as a waiter.|camouflage,mask
disgust n|a strong feeling of dislike or disapproval|She turned away in {disgust} at the smell.|revulsion,distaste|delight
dismal a|gloomy and depressing; very bad|The team's {dismal} performance angered fans.|bleak,dreary|cheerful
dismay n|worry and disappointment|To our {dismay}, the shop had closed.|alarm,distress|delight
dismiss v|to decide something is not worth considering; to send away|The judge {dismissed} the case.|reject,discharge
disrupt v|to interrupt or stop something from continuing normally|Protests {disrupted} traffic in the city.|interrupt,disturb
dissent n|disagreement with an official or popular opinion|There was some {dissent} among the members.|disagreement,objection|agreement
distract v|to take someone's attention away|Don't {distract} the driver.|divert,sidetrack|focus
disturb v|to interrupt or bother someone|Please don't {disturb} me while I'm studying.|bother,interrupt
divert v|to change the direction of something|Traffic was {diverted} because of the parade.|redirect,reroute
dizzy a|feeling as if everything is spinning|The roller coaster made me feel {dizzy}.|giddy,light-headed
doctrine n|a set of beliefs taught by a group|The party's {doctrine} is based on equality.|creed,principle
dormant a|inactive for now but able to become active|The volcano has been {dormant} for centuries.|inactive,sleeping|active
downfall n|a loss of power or success|Greed led to his {downfall}.|ruin,collapse|rise
drab a|dull and boring|The office had {drab} grey walls.|dreary,dull|bright
drastic a|extreme and having a strong effect|The company took {drastic} steps to cut costs.|extreme,radical|mild
dubious a|not to be relied upon; doubtful|He made some {dubious} claims about his past.|doubtful,questionable|reliable
durable a|able to last a long time without breaking|These shoes are made of {durable} leather.|sturdy,long-lasting|fragile
dusk n|the time of evening just before it gets dark|The street lamps come on at {dusk}.|twilight,nightfall|dawn
dwell v|to live somewhere; to think about something for a long time|Don't {dwell} on your mistakes.|reside,brood
eagerly r|with keen interest and excitement|The children {eagerly} opened their presents.|keenly,enthusiastically|reluctantly
earnest a|very serious and sincere|He made an {earnest} promise to work harder.|sincere,serious|frivolous
ebb v|to flow away; to gradually decrease|His strength {ebbed} as the illness went on.|recede,wane|flow
eccentric a|unusual and a little strange in behaviour|Our {eccentric} neighbour walks his cat on a lead.|odd,quirky|ordinary
eclectic a|made up of many different styles or sources|She has an {eclectic} taste in music, from ghazals to rock.|varied,diverse|narrow
eclipse v|to make something seem less important by being better|Her success {eclipsed} that of her older brother.|outshine,overshadow
ecstatic a|extremely happy and excited|The fans were {ecstatic} when India won the cup.|overjoyed,thrilled|miserable
edible a|safe to eat|Some wild mushrooms are {edible}, but many are poisonous.|eatable|inedible
edict n|an official order from a ruler|The emperor's {edict} was carved on a rock pillar.|decree,command
eerie a|strange and frightening|An {eerie} silence fell over the empty house.|creepy,spooky
efficacy n|the ability to produce the intended result|Tests proved the {efficacy} of the new vaccine.|effectiveness,potency
elaborate a|detailed and complicated|The bride wore an {elaborate} lehenga with gold embroidery.|intricate,detailed|simple
elusive a|hard to find, catch or remember|Success remained {elusive} for the young team.|slippery,evasive
embark v|to get on a ship or plane; to begin something new|She {embarked} on a new career in teaching.|board,begin|disembark
emblem n|a symbol of an idea, group or country|The lion is the national {emblem}.|symbol,badge
embody v|to be a perfect example of a quality or idea|She {embodies} the spirit of the team.|personify,represent
eminent a|famous and respected in a particular field|An {eminent} scientist gave the opening lecture.|distinguished,renowned|unknown
emit v|to send out light, heat, sound or gas|Old cars {emit} a lot of smoke.|release,give off|absorb
empathy n|the ability to understand and share another's feelings|Good doctors show {empathy} for their patients.|compassion,understanding|indifference
emphasize v|to give special importance to something|The coach {emphasized} the need for teamwork.|stress,highlight|downplay
empirical a|based on observation and experiment, not theory|There is {empirical} evidence that the drug works.|experimental,observed|theoretical
emulate v|to copy someone you admire|Young players try to {emulate} their heroes.|imitate,copy
endemic a|regularly found in a particular place|Malaria is {endemic} in some tropical regions.|native,local|foreign
endorse v|to publicly support someone or something|The cricketer {endorses} a brand of shoes.|support,approve|oppose
energetic a|full of energy|The {energetic} puppy ran around the garden.|lively,active|lethargic
enigma n|a person or thing that is mysterious|The ancient carvings remain an {enigma}.|mystery,puzzle
enlist v|to join the armed forces; to get help or support|They {enlisted} the help of a lawyer.|recruit,engage
enrich v|to improve the quality of something|Travel can {enrich} your understanding of the world.|enhance,improve|impoverish
entail v|to involve something as a necessary part|The job {entails} a lot of travel.|involve,require
entertain v|to amuse people; to invite guests and give them food|The magician {entertained} the guests.|amuse,delight|bore
enthusiasm n|great excitement and interest|She spoke about the project with real {enthusiasm}.|eagerness,passion|apathy
entice v|to attract someone by offering something pleasant|The smell of samosas {enticed} us into the shop.|lure,tempt|repel
epitome n|a perfect example of something|She is the {epitome} of kindness.|embodiment,essence
erode v|to wear away gradually|The sea is slowly {eroding} the cliffs.|wear away,corrode
erratic a|not regular or predictable|The old clock's timing was {erratic}.|irregular,unpredictable|steady
escalate v|to become bigger, worse or more serious|The argument quickly {escalated} into a fight.|intensify,increase|de-escalate
ethos n|the typical spirit and beliefs of a group|The school's {ethos} is based on kindness.|spirit,character
evacuate v|to move people out of a dangerous place|The town was {evacuated} before the cyclone.|clear,empty
evade v|to escape or avoid something, often dishonestly|He tried to {evade} the question.|avoid,dodge|confront
evidently r|clearly; in a way that can be seen|She was {evidently} upset.|obviously,clearly
evoke v|to bring a memory or feeling to mind|The smell of rain {evokes} childhood memories.|summon,elicit
exceptional a|unusually good; unusual|She is an {exceptional} student.|outstanding,remarkable|ordinary
excerpt n|a short part taken from a longer text, film or piece of music|We read an {excerpt} from the novel in class.|extract,passage
exclude v|to leave someone or something out|The price {excludes} taxes.|omit,leave out|include
exert v|to use force, influence or effort|She {exerted} all her strength to open the jar.|apply,use
exhausted a|extremely tired|After the trek, we were completely {exhausted}.|worn out,drained|energetic
exodus n|a mass departure of people|There was an {exodus} of workers from the city during the lockdown.|departure,flight|influx
expel v|to force someone to leave a school or group|He was {expelled} from school for fighting.|throw out,eject|admit
expertise n|special skill or knowledge|We need someone with {expertise} in finance.|skill,know-how
explicit a|stated clearly and in detail|The instructions were {explicit}: no phones in the exam hall.|clear,direct|implicit
explicitly r|clearly and directly|The rules {explicitly} forbid phones in the exam.|clearly,plainly|implicitly
exploit v|to use something unfairly for your own advantage|The factory {exploited} its workers with low pay.|abuse,take advantage of
exquisite a|extremely beautiful and delicate|The palace has {exquisite} carvings.|beautiful,delicate|crude
extant a|still existing|Only a few copies of the book are {extant}.|surviving,existing|extinct
extinct a|no longer existing|Dinosaurs became {extinct} millions of years ago.|vanished,dead|living
extraordinary a|very unusual or remarkable|She has an {extraordinary} memory for faces.|remarkable,exceptional|ordinary
facade n|a false outward appearance; the front of a building|Her cheerful smile was just a {facade}.|front,pretence
facet n|one side or aspect of something|We studied every {facet} of the problem.|aspect,side
facilitate v|to make an action or process easier|The new road will {facilitate} trade between the towns.|ease,enable|hinder
faction n|a small group within a larger one that disagrees with the rest|Two {factions} within the party fought for control.|group,camp
fallout n|bad results of an event|The political {fallout} from the scandal was huge.|consequences,repercussions
fanatic n|a person with extreme, unreasonable enthusiasm for something|He is a cricket {fanatic} who never misses a match.|zealot,enthusiast
farce n|a ridiculous event; a comedy based on silly situations|The meeting turned into a {farce}.|mockery,joke
fathom v|to understand something difficult|I can't {fathom} why she quit such a good job.|understand,comprehend
fatigue n|extreme tiredness|Long drives can cause {fatigue}.|exhaustion,weariness|energy
fearless a|not afraid of anything|The {fearless} climber reached the summit alone.|brave,bold|timid
feasible a|possible and practical to do|Is it {feasible} to finish the project by Friday?|possible,practicable|impossible
feeble a|very weak|The kitten gave a {feeble} cry.|weak,frail|strong
festive a|cheerful and typical of a celebration|The streets had a {festive} look before Diwali.|joyful,celebratory|gloomy
fiasco n|a complete and embarrassing failure|The wedding was a {fiasco} after the caterer didn't arrive.|disaster,debacle|success
fickle a|changing your mind or loyalties often|Fans can be {fickle} when a team loses.|changeable,capricious|loyal
fidelity n|faithfulness and loyalty|The film shows great {fidelity} to the original book.|loyalty,faithfulness|disloyalty
flair n|a natural ability to do something well|She has a {flair} for languages.|talent,gift
flatter v|to praise someone too much, often insincerely|He {flattered} his boss to get a promotion.|compliment,butter up|insult
flavour n|the taste of food or drink|Cardamom gives the tea a lovely {flavour}.|taste,savour
flourish v|to grow or develop successfully|Her business {flourished} after she moved online.|thrive,prosper|decline
fluent a|able to speak or write smoothly and easily|She is {fluent} in Hindi, Tamil and English.|articulate,smooth|halting
fluke n|an unexpected lucky event|His first win was a {fluke}.|chance,accident
forage v|to search for food|Monkeys {foraged} for fruit in the garden.|search,hunt
foray n|a brief attempt at a new activity; a raid|This is her first {foray} into politics.|attempt,venture
forbid v|to order someone not to do something|My parents {forbid} me to ride a motorbike.|prohibit,ban|allow
foremost a|most important or famous|She is one of the {foremost} writers of her time.|leading,top|minor
forfeit v|to lose something as a penalty|The team {forfeited} the match by not turning up.|lose,surrender|win
forgo v|to do without something you would like|He decided to {forgo} dessert.|give up,abstain|indulge
formidable a|causing fear or respect because of size or power|The champion is a {formidable} opponent.|intimidating,daunting|weak
forte n|something you are very good at|Cooking is not my {forte}.|strength,speciality|weakness
fortunate a|having good luck|We were {fortunate} to get the last two tickets.|lucky,blessed|unlucky
fragile a|easily broken or damaged|Handle the parcel with care; it's {fragile}.|delicate,brittle|sturdy
frail a|weak and delicate, especially from age or illness|Her {frail} grandfather walks with a stick.|weak,feeble|strong
frantic a|wild with worry or hurry|There was a {frantic} search for the missing passport.|frenzied,desperate|calm
fraudulent a|done to deceive people, often for money|The bank blocked the {fraudulent} payment.|fake,dishonest|genuine
fray v|to wear thin at the edges; to become strained|Tempers {frayed} as the queue grew longer.|wear,unravel
frenzy n|a state of wild excitement or activity|The sale caused a shopping {frenzy}.|madness,fever|calm
fret v|to worry about something|Don't {fret}; we have plenty of time.|worry,agonize
friction n|disagreement between people; the rubbing of surfaces|There was some {friction} between the two managers.|conflict,tension|harmony
fright n|a sudden feeling of fear|The loud bang gave me a {fright}.|scare,shock
frighten v|to make someone afraid|The thunder {frightened} the children.|scare,terrify|reassure
frontier n|a border between countries; the limit of knowledge|Space is the final {frontier}.|border,boundary
frown v|to bring your eyebrows together to show anger or worry|The teacher {frowned} at the noisy class.|scowl,glower|smile
fugitive n|a person who has escaped and is hiding|The {fugitive} was caught at the border.|runaway,escapee
fulfil v|to do what is promised or needed|She {fulfilled} her dream of becoming a doctor.|achieve,realize|fail
fumble v|to handle something clumsily|He {fumbled} for his keys in the dark.|grope,bungle
futile a|having no chance of success|It was {futile} to argue with the stubborn clerk.|useless,pointless|useful
gadget n|a small, clever device or tool|He loves every new kitchen {gadget}.|device,appliance
gait n|the way someone walks|I recognized him from his slow, rolling {gait}.|walk,stride
garner v|to gather or collect something|The film {garnered} praise from critics.|gather,earn
genesis n|the origin of something|The {genesis} of the idea was a chat over coffee.|origin,beginning|end
gist n|the main point or general meaning|I missed some words, but I got the {gist} of the story.|essence,substance
glacial a|extremely cold; very slow|Progress on the new road has been {glacial}.|icy,sluggish|rapid
glare v|to stare angrily; to shine with a harsh light|She {glared} at the man who jumped the queue.|scowl,glower|smile
glee n|great delight, often at someone else's misfortune|The children shrieked with {glee} on the swings.|joy,delight|sorrow
glimpse n|a quick, incomplete view|We caught a {glimpse} of the tiger before it vanished.|glance,peek
gloomy a|dark; sad and without hope|The house looked {gloomy} in the rain.|dismal,sombre|cheerful
gorge v|to eat a large amount greedily|The kids {gorged} on sweets at the party.|stuff,overeat
gracious a|kind, polite and generous|She was {gracious} in defeat and congratulated the winner.|courteous,kind|rude
gradual a|happening slowly over a period of time|There has been a {gradual} rise in prices.|slow,steady|sudden
gratitude n|the feeling of being thankful|She wrote a letter to show her {gratitude}.|thanks,appreciation|ingratitude
grudge n|a lasting feeling of resentment|She still holds a {grudge} against her old friend.|resentment,grievance
guise n|an outward appearance that hides the truth|He visited in the {guise} of a salesman.|disguise,pretence
gusto n|great enjoyment and energy|He sang the song with {gusto}.|relish,enthusiasm|apathy
hallmark n|a typical feature of something|Attention to detail is the {hallmark} of a good tailor.|trademark,sign
hamper v|to slow down or make something difficult|Heavy rain {hampered} the rescue work.|hinder,obstruct|help
harass v|to annoy or trouble someone repeatedly|The singer was {harassed} by photographers.|pester,hound
harness v|to control and use something for a purpose|We must {harness} the power of the sun.|exploit,utilize
hastily r|too quickly, without care|She {hastily} packed her bag.|hurriedly,quickly|slowly
hasty a|done too quickly, without enough thought|Don't make a {hasty} decision.|rash,hurried|careful
haunt v|to keep coming back to trouble someone; to visit as a ghost|The memory of the accident {haunted} him.|torment,plague
havoc n|great disorder and damage|The storm caused {havoc} across the city.|chaos,mayhem|order
hazy a|unclear because of mist or smoke; vague|My memory of that night is {hazy}.|foggy,vague|clear
hectic a|very busy and full of activity|It was a {hectic} week before the wedding.|frantic,busy|calm
heed v|to pay attention to advice or a warning|They didn't {heed} the warnings about the storm.|mind,obey|ignore
hefty a|large and heavy; large in amount|He paid a {hefty} fine for speeding.|heavy,substantial|light
heinous a|extremely wicked|The court called it a {heinous} crime.|atrocious,monstrous
heresy n|a belief that goes against accepted views|Saying the earth moved around the sun was once {heresy}.|dissent,blasphemy|orthodoxy
hermit n|a person who lives alone, away from society|The {hermit} lived in a cave in the mountains.|recluse,loner
hesitant a|slow to act or speak because you are unsure|She was {hesitant} to ask for help.|reluctant,uncertain|decisive
hesitate v|to pause before doing something because you are unsure|Don't {hesitate} to call me if you need anything.|pause,waver
hiatus n|a pause or break in activity|The band returned after a five-year {hiatus}.|break,pause
hideous a|extremely ugly|They painted the house a {hideous} green.|ugly,repulsive|beautiful
hierarchy n|a system where people are ranked by importance|The army has a strict {hierarchy}.|ranking,pecking order
hinder v|to make it difficult for something to happen|Fallen trees {hindered} the rescue teams.|hamper,obstruct|help
hoard v|to collect and hide a large amount of something|Before the strike, people {hoarded} rice and sugar.|stockpile,amass|waste
homage n|something done to show respect|The film pays {homage} to old Bollywood musicals.|tribute,honour
hone v|to sharpen or improve a skill|She {honed} her skills at a cooking school.|sharpen,refine
hopeful a|feeling that something good will happen|We are {hopeful} that the rain will stop by noon.|optimistic,confident|hopeless
horde n|a large crowd|{Hordes} of tourists visit the Taj Mahal.|crowd,mob
hostility n|unfriendly or aggressive behaviour|There was open {hostility} between the two teams.|animosity,enmity|friendliness
hover v|to stay in the air in one place; to wait nearby|A helicopter {hovered} over the river.|float,linger
humane a|kind and gentle towards people or animals|The shelter treats every animal in a {humane} way.|compassionate,kind|cruel
humid a|warm and damp|Mumbai is very {humid} during the monsoon.|muggy,sticky|dry
hurdle n|a problem to overcome; a frame to jump over|The biggest {hurdle} was finding money.|obstacle,barrier
hurl v|to throw something with great force|The angry fan {hurled} a bottle onto the field.|throw,fling
hush n|a sudden silence|A {hush} fell over the crowd.|silence,quiet|noise
hustle v|to push or hurry someone; to work hard and fast|The guards {hustled} the singer into a waiting car.|rush,push
hygiene n|keeping yourself and your surroundings clean to stay healthy|Good {hygiene} helps prevent disease.|cleanliness,sanitation
hypothesis n|an idea that has not yet been proved|The scientist tested her {hypothesis} with an experiment.|theory,premise
ignite v|to start burning; to start a strong feeling|A spark {ignited} the dry grass.|light,kindle|extinguish
illicit a|forbidden by law or rules|The police found {illicit} liquor in the van.|illegal,unlawful|legal
illusion n|something that seems real but is not|The mirror creates the {illusion} of a bigger room.|delusion,mirage|reality
imitate v|to copy someone or something|The parrot can {imitate} my mother's voice.|copy,mimic
imminent a|about to happen very soon|The forecast warned of an {imminent} storm.|impending,approaching|distant
impatient a|unwilling to wait|The {impatient} driver honked at the red light.|restless,eager|patient
impede v|to slow down or block progress|Fallen rocks {impeded} our journey.|hinder,obstruct|help
impending a|about to happen, usually something bad|Everyone sensed the {impending} danger.|imminent,approaching
imperative a|extremely important and urgent|It is {imperative} that you arrive on time.|vital,essential|optional
impetus n|a force that makes something happen faster|The new coach gave the team fresh {impetus}.|momentum,stimulus
implicit a|suggested but not stated directly|There was an {implicit} threat in his words.|implied,unspoken|explicit
imposing a|large and impressive|The fort is an {imposing} building on a hill.|grand,impressive|modest
inadequate a|not enough or not good enough|The hospital has {inadequate} staff.|insufficient,deficient|adequate
incense v|to make someone very angry|The unfair decision {incensed} the fans.|enrage,infuriate|pacify
incentive n|something that encourages you to do something|The bonus is an {incentive} to work harder.|motivation,reward|deterrent
inception n|the beginning of an organization or activity|She has worked for the company since its {inception}.|start,beginning|end
incite v|to encourage people to do something violent or wrong|He was arrested for {inciting} a riot.|provoke,stir up|calm
inclusive a|including everyone or everything|We want an {inclusive} school where every child belongs.|comprehensive,open|exclusive
incumbent n|the person who holds an official position|The {incumbent} is likely to win the election again.|holder,officeholder
indigenous a|originally belonging to a place|The museum displays {indigenous} art from the north-east.|native,local|foreign
induce v|to persuade someone; to cause something|Nothing could {induce} him to change his mind.|persuade,cause
indulge v|to allow yourself or someone a pleasure|On Sundays, I {indulge} in a big breakfast.|treat,pamper|deny
inept a|clumsy and lacking skill|The {inept} goalkeeper let in five goals.|incompetent,clumsy|skilful
inert a|not moving or active|He lay {inert} on the sofa.|motionless,inactive|active
inevitable a|certain to happen|With so little practice, defeat was {inevitable}.|unavoidable,certain|avoidable
inevitably r|in a way that cannot be avoided|{Inevitably}, the price went up.|unavoidably,necessarily
infamous a|well known for something bad|The prison was {infamous} for its cruelty.|notorious,disreputable|honourable
infer v|to reach a conclusion from evidence|From her smile, I {inferred} that she had won.|deduce,conclude
inflict v|to cause something unpleasant to happen to someone|The storm {inflicted} heavy damage on the crops.|impose,cause
influx n|the arrival of many people or things at once|The town saw an {influx} of tourists in summer.|flood,inflow|exodus
inhabit v|to live in a place|Few people {inhabit} the cold desert.|occupy,live in
inherent a|existing as a natural, permanent part of something|Every sport has {inherent} risks.|built-in,intrinsic
inhibit v|to slow down or prevent something|Fear can {inhibit} learning.|hinder,restrain|encourage
initiate v|to start something|The company {initiated} a recycling programme.|start,launch|end
injure v|to hurt someone or a part of the body|He {injured} his knee playing football.|hurt,wound|heal
innate a|existing from birth; natural|She has an {innate} talent for music.|inborn,natural|acquired
integral a|necessary to make something complete|Music is an {integral} part of Indian weddings.|essential,fundamental|peripheral
intellect n|the ability to think and understand|He is a man of great {intellect}.|intelligence,mind
intelligent a|good at learning, understanding and thinking|Dolphins are very {intelligent} animals.|clever,smart|stupid
interrupt v|to stop someone while they are speaking or doing something|Please don't {interrupt} me while I'm talking.|cut in,disrupt
intervene v|to become involved to change or stop something|The teacher {intervened} to stop the fight.|step in,interfere
intricate a|having many small parts or details|The shawl has an {intricate} pattern.|complex,detailed|simple
intrigue v|to make someone very curious|The ancient map {intrigued} the children.|fascinate,interest|bore
intrinsic a|belonging naturally to something|The old ring has little {intrinsic} value.|inherent,essential|extrinsic
intuition n|the ability to know something without reasoning|Her {intuition} told her something was wrong.|instinct,hunch
intuitive a|based on feelings rather than facts; easy to use|The app has an {intuitive} design.|instinctive,easy|counterintuitive
invade v|to enter a place by force|The army {invaded} the neighbouring country.|attack,occupy
invent v|to create something new; to make up a story|Who {invented} the telephone?|create,devise
invisible a|impossible to see|Air is {invisible} but we can feel it.|unseen,hidden|visible
invoke v|to call on something for help or support|She {invoked} her right to remain silent.|cite,appeal to
ironically r|in a way that is the opposite of what you expect|{Ironically}, the fire station burned down.|paradoxically
irrelevant a|not connected with the matter being discussed|His age is {irrelevant} to the job.|unrelated,immaterial|relevant
isolate v|to separate someone or something from others|Patients with the virus were {isolated}.|separate,quarantine|integrate
jargon n|special words used by a group that others find hard to understand|The report was full of legal {jargon}.|slang,terminology
jest n|a joke or playful remark|He said it in {jest}, but she was hurt.|joke,quip
jolly a|happy and cheerful|Santa is always shown as a {jolly} old man.|cheerful,merry|gloomy
juvenile a|relating to young people; childish|His {juvenile} jokes annoyed everyone.|childish,young|mature
kidnap v|to take someone away illegally by force|The gang {kidnapped} the businessman's son.|abduct,seize
kinetic a|relating to movement|The dancers were full of {kinetic} energy.|moving,dynamic|static
knack n|a natural skill at doing something|He has a {knack} for fixing broken toys.|talent,flair
kudos n|praise and honour for an achievement|The young scientist won {kudos} for her research.|praise,acclaim
lament v|to express sadness or regret about something|Fans {lamented} the closing of the old cinema.|mourn,grieve|celebrate
landmark n|an easily recognized place or building; an important event|The clock tower is a famous {landmark}.|monument,milestone
lapse n|a brief failure of concentration or behaviour|A momentary {lapse} of attention caused the accident.|slip,error
latent a|existing but not yet developed or visible|She discovered a {latent} talent for painting.|hidden,dormant|active
lavish a|rich, generous and expensive|They threw a {lavish} party for their anniversary.|extravagant,luxurious|modest
legitimate a|allowed by law; reasonable|Is that a {legitimate} reason for missing school?|lawful,valid|illegitimate
liaison n|communication and cooperation between groups|She acts as {liaison} between the school and parents.|link,contact
libel n|false written statements that damage someone's reputation|The actor sued the magazine for {libel}.|defamation,slander
limp v|to walk unevenly because of an injury|He {limped} off the field with a sprained ankle.|hobble,shuffle
linger v|to stay longer than necessary|The smell of incense {lingered} in the room.|remain,stay|leave
literal a|taking words in their basic sense|The {literal} meaning of "breakfast" is breaking a fast.|exact,word-for-word|figurative
litigation n|the process of taking a case to court|The dispute ended in years of {litigation}.|lawsuit,legal action
livid a|extremely angry|She was {livid} when she found her car scratched.|furious,enraged|calm
lofty a|very tall; noble; proud|She has {lofty} ambitions for her business.|high,noble|lowly
longevity n|long life|The tortoise is known for its {longevity}.|lifespan,durability
lowly a|low in rank or importance|He began as a {lowly} clerk.|humble,modest|exalted
lucid a|clear and easy to understand|She gave a {lucid} explanation of the theory.|clear,coherent|confusing
lucrative a|producing a lot of money|He left teaching for a more {lucrative} job.|profitable,well-paid|unprofitable
lull n|a short period of quiet or calm|There was a {lull} in the storm.|pause,break
lumber v|to move heavily and clumsily|The elephant {lumbered} along the road.|trudge,plod
lurk v|to wait or hide secretly, usually to do something bad|A thief was {lurking} in the shadows.|skulk,prowl
luxurious a|very comfortable and expensive|They stayed in a {luxurious} hotel by the lake.|lavish,opulent|basic
magnificent a|very beautiful and impressive|The palace looked {magnificent} in the moonlight.|splendid,grand|ordinary
magnitude n|great size or importance|We didn't realize the {magnitude} of the problem.|size,scale
majestic a|grand, beautiful and impressive|The {majestic} mountains rose above the clouds.|grand,stately|lowly
malice n|the wish to harm or upset someone|She said it without any {malice}.|ill will,spite|kindness
malicious a|meant to harm or upset someone|Someone spread {malicious} rumours about her.|spiteful,hurtful|kind
mania n|an extreme enthusiasm for something|Cricket {mania} grips the country during the World Cup.|craze,obsession
manifest v|to show something clearly|Her talent {manifested} itself at an early age.|display,reveal|hide
manipulate v|to control someone or something cleverly, often unfairly|He {manipulated} his friends into doing his work.|control,exploit
martyr n|a person who suffers or dies for their beliefs|He is remembered as a {martyr} of the freedom struggle.|hero,sufferer
marvellous a|extremely good; wonderful|We had a {marvellous} time at the wedding.|wonderful,splendid|terrible
mayhem n|violent or noisy confusion|The bull caused {mayhem} in the market.|chaos,havoc|order
mediocre a|only average in quality; not very good|The food was {mediocre} but the view was lovely.|ordinary,average|excellent
meek a|quiet, gentle and easily controlled|The {meek} boy never complained.|submissive,timid|assertive
mellow a|soft, warm and relaxed|The singer has a {mellow} voice.|gentle,soft|harsh
memorable a|worth remembering; easy to remember|Our trip to Ladakh was truly {memorable}.|unforgettable,notable|forgettable
menace n|a threat or danger|Stray dogs have become a {menace} in the colony.|threat,danger
mend v|to repair something broken or torn|Grandma {mended} the hole in my sweater.|repair,fix|break
migrate v|to move from one place to another, often with the seasons|Birds {migrate} south for the winter.|move,relocate
milestone n|an important event in someone's life or progress|Learning to walk is a big {milestone} for a baby.|landmark,turning point
militant a|aggressive and willing to use force for a cause|The protest turned {militant}.|aggressive,combative|peaceful
mimic v|to copy someone's voice or actions|The boy can {mimic} his teacher perfectly.|imitate,copy
mischief n|playful bad behaviour|The twins are always getting into {mischief}.|naughtiness,trouble
miserable a|very unhappy|He felt {miserable} after failing the test.|unhappy,wretched|happy
mitigate v|to make something less severe|Planting trees can {mitigate} the effects of heat.|lessen,reduce|aggravate
monopoly n|complete control of a trade by one company|The company had a {monopoly} on railway catering.|domination,control
morale n|the confidence and spirit of a group|The win boosted the team's {morale}.|spirit,confidence
morbid a|having an unhealthy interest in death and dark things|He has a {morbid} fascination with crime stories.|gruesome,macabre|cheerful
motivate v|to make someone want to do something|The coach knows how to {motivate} his players.|inspire,encourage|discourage
mourn v|to feel or show great sadness after a death or loss|The nation {mourned} the death of the great singer.|grieve,lament|celebrate
mundane a|ordinary and boring|She wanted to escape her {mundane} routine.|ordinary,humdrum|extraordinary
murky a|dark and dirty; unclear and possibly dishonest|The lake water was {murky}.|cloudy,muddy|clear
muster v|to gather together; to find in yourself|She {mustered} the courage to ask for a raise.|summon,gather
mutiny n|a rebellion, especially by sailors or soldiers|The sailors staged a {mutiny} against the cruel captain.|rebellion,revolt|obedience
myriad a|countless or extremely many|The festival offers a {myriad} array of foods.|countless,innumerable|few
mysterious a|strange and hard to explain|A {mysterious} parcel arrived with no name on it.|puzzling,enigmatic|obvious
nag v|to keep complaining or asking someone to do something|His mother {nagged} him to clean his room.|pester,badger
nausea n|the feeling that you are about to be sick|The boat ride gave her {nausea}.|sickness,queasiness
navigate v|to find your way; to steer a ship or vehicle|She {navigated} through the narrow lanes with ease.|steer,guide
neglect v|to fail to care for someone or something|He {neglected} his garden, and the plants died.|ignore,overlook|tend
negotiate v|to discuss in order to reach an agreement|The union {negotiated} a pay rise.|bargain,discuss
nemesis n|a long-standing enemy or rival who is hard to beat|Spin bowling has always been his {nemesis}.|enemy,rival|ally
nevertheless r|in spite of what has just been said|It was raining; {nevertheless}, we went for a walk.|however,nonetheless
nomad n|a person who moves from place to place with no permanent home|The {nomads} moved their camels to new pastures.|wanderer,traveller
nostalgia n|a fond, slightly sad longing for the past|The old songs filled him with {nostalgia} for his college days.|longing,wistfulness
notorious a|famous for something bad|The road is {notorious} for accidents.|infamous,disreputable|renowned
novelty n|the quality of being new and unusual|The {novelty} of the new phone soon wore off.|newness,originality
novice n|a person new to an activity|This slope is perfect for {novice} skiers.|beginner,learner|expert
nuisance n|a person or thing that causes annoyance|The mosquitoes were a real {nuisance}.|annoyance,bother
nurture v|to care for and help someone or something grow|Good teachers {nurture} their students' talents.|foster,raise|neglect
obligation n|something you must do because of a law or duty|You have an {obligation} to pay your taxes.|duty,responsibility
obscure a|not well known; hard to understand|The poem is full of {obscure} references.|unknown,unclear|famous
obsession n|an idea or interest that fills your mind all the time|His {obsession} with his phone worries his parents.|fixation,preoccupation
obsolete a|no longer used because something newer exists|Typewriters are now {obsolete}.|outdated,outmoded|modern
obstacle n|something that blocks your way or progress|Fear is the biggest {obstacle} to success.|barrier,hurdle
odyssey n|a long, eventful journey|Their trip became a three-week {odyssey} across India.|journey,voyage
offend v|to make someone upset or angry|His joke {offended} many people.|upset,insult|please
ominous a|suggesting that something bad will happen|Dark, {ominous} clouds gathered over the hills.|threatening,menacing|promising
omit v|to leave out|She {omitted} her middle name from the form.|leave out,exclude|include
opaque a|not letting light through; hard to understand|The bathroom window is made of {opaque} glass.|cloudy,murky|transparent
optimism n|hopefulness about the future|There is new {optimism} about the economy.|hopefulness,confidence|pessimism
optimistic a|hopeful and confident about the future|She is {optimistic} about her chances.|hopeful,positive|pessimistic
optimum a|best or most effective|Find the {optimum} temperature for growing tomatoes.|best,ideal
ordeal n|a very unpleasant and difficult experience|The flight delay turned into a twelve-hour {ordeal}.|trial,nightmare
ornate a|richly decorated|The temple doors have {ornate} carvings.|elaborate,decorative|plain
orthodox a|following traditional or accepted beliefs|His treatment methods are not {orthodox}.|conventional,traditional|unorthodox
oust v|to force someone out of a position|The board {ousted} the chairman.|remove,expel|install
outrage n|a feeling of great anger and shock|The price rise caused public {outrage}.|fury,indignation
outrageous a|shocking and unacceptable|They charged an {outrageous} price for a cup of tea.|shocking,scandalous|reasonable
outset n|the beginning|We knew from the {outset} that it would be hard.|start,beginning|end
overhaul v|to repair or improve completely|The government plans to {overhaul} the tax system.|revamp,renovate
overlook v|to fail to notice; to have a view of|I {overlooked} a mistake in the report.|miss,neglect|notice
oversight n|an unintentional failure to notice something|The missing name was an {oversight}.|omission,slip
overt a|done openly, not secretly|There was {overt} hostility between the two teams.|open,obvious|covert
panorama n|a wide view of an area|The hilltop gives a {panorama} of the valley.|view,vista
paradigm n|a typical example or model of something|The company is a {paradigm} of good management.|model,pattern
paradox n|a statement or situation that seems impossible but may be true|It's a {paradox} that the more choices we have, the less happy we are.|contradiction,puzzle
parameter n|a limit or rule that controls how something is done|We must work within the {parameters} of the budget.|limit,boundary
paramount a|more important than anything else|Safety is {paramount} on a building site.|supreme,chief|minor
paranoid a|wrongly believing that others are against you|He became {paranoid} that his colleagues were plotting against him.|suspicious,distrustful|trusting
parity n|equality, especially in pay or status|Women demand pay {parity} with men.|equality,equivalence|inequality
partake v|to take part in or eat something|Everyone was invited to {partake} in the feast.|share,participate
partisan a|strongly supporting one party or side|The debate was bitter and {partisan}.|biased,one-sided|neutral
patiently r|calmly, without getting annoyed|She waited {patiently} in the queue.|calmly,tolerantly|impatiently
patron n|a person who supports an artist or charity; a customer|She is a {patron} of the arts.|sponsor,benefactor
peculiar a|strange or unusual|There was a {peculiar} smell in the kitchen.|strange,odd|normal
pedestrian a|dull and ordinary|The speech was {pedestrian} and forgettable.|dull,mundane|imaginative
perceive v|to notice or understand something|Dogs can {perceive} sounds we cannot hear.|notice,detect
perennial a|lasting for a long time; returning again and again|Traffic is a {perennial} problem in big cities.|constant,enduring|temporary
peril n|serious danger|The sailors were in great {peril}.|danger,jeopardy|safety
peripheral a|on the edge; not central or important|The issue is only {peripheral} to the main debate.|marginal,secondary|central
perish v|to die, especially in a terrible way|Many animals {perished} in the forest fire.|die,expire|survive
perjury n|the crime of lying in court after promising to tell the truth|The witness was charged with {perjury}.|lying,false witness
perpetual a|never ending or changing|They lived in {perpetual} fear of floods.|constant,continual|temporary
persistent a|continuing firmly despite difficulty; lasting a long time|She has a {persistent} cough.|constant,tenacious|occasional
persuade v|to make someone agree to do something|She {persuaded} her father to let her go on the trip.|convince,coax|dissuade
pesky a|annoying|The {pesky} flies kept landing on our food.|annoying,irritating
phenomenon n|something that happens and can be observed, often unusual|The northern lights are a natural {phenomenon}.|occurrence,event
pinnacle n|the highest point|Winning the award was the {pinnacle} of her career.|peak,summit|bottom
pious a|deeply religious|Her {pious} grandmother visits the temple every day.|devout,religious|irreligious
pitiful a|causing pity; very poor|The stray dog was in a {pitiful} state.|pathetic,wretched
plateau n|a flat area of high land; a period of little change|Her progress reached a {plateau}.|tableland,levelling off
plausible a|seeming reasonable or likely|His excuse sounded {plausible}.|believable,credible|implausible
plead v|to beg emotionally; to declare guilty or not guilty|She {pleaded} with them to let her stay.|beg,implore
plight n|a difficult or dangerous situation|The film shows the {plight} of migrant workers.|predicament,hardship
ploy n|a clever trick to gain an advantage|The free gift was a {ploy} to sell more.|tactic,ruse
poise n|calm, confident and graceful manner|She answered the tricky question with {poise}.|composure,grace|awkwardness
pollute v|to make air, water or land dirty and harmful|Factories {polluted} the river.|contaminate,poison|purify
ponder v|to think carefully about something|She {pondered} the question for a long time.|consider,contemplate
portray v|to describe or show someone in a particular way|The film {portrays} the king as a kind ruler.|depict,represent
posture n|the way a person holds their body|Sitting straight is good for your {posture}.|stance,bearing
potent a|very powerful or effective|This is a {potent} medicine; take only one tablet.|powerful,strong|weak
pragmatic a|dealing with things in a sensible, practical way|We need a {pragmatic} solution, not a perfect one.|practical,realistic|idealistic
precedent n|an earlier event used as an example for later ones|The court's decision set a {precedent}.|example,model
predator n|an animal that kills and eats other animals|The lion is a fierce {predator}.|hunter|prey
predecessor n|the person who held a job before someone else|She is far more popular than her {predecessor}.|forerunner,previous holder|successor
prejudice n|an unfair opinion formed without knowledge|We must fight {prejudice} against people from other regions.|bias,bigotry|tolerance
prelude n|an event that comes before and introduces something|The small fight was a {prelude} to a bigger battle.|preface,introduction|aftermath
premature a|happening too early|It's {premature} to celebrate before the results are out.|early,untimely|timely
premise n|an idea on which a theory or argument is based|The film's {premise} is simple: a dog finds its way home.|assumption,basis
prestige n|respect and admiration that come from success|The award brought great {prestige} to the university.|status,renown|obscurity
prestigious a|admired and respected|She won a {prestigious} award.|esteemed,renowned|obscure
presumably r|used to say what you think is probably true|{Presumably}, the shop is closed on Sundays.|probably,supposedly
presume v|to suppose something is true|I {presume} you've already had dinner.|assume,suppose
pretext n|a false reason given to hide the real one|He visited on the {pretext} of borrowing a book.|excuse,pretence
prevail v|to win or prove stronger; to be common|Common sense finally {prevailed}.|triumph,win|lose
prevalent a|widespread; common|The disease is {prevalent} in rural areas.|widespread,common|rare
prodigy n|a young person with exceptional talent|The chess {prodigy} beat a grandmaster at twelve.|genius,wonder
profound a|very great or deep; showing great knowledge|The book had a {profound} effect on me.|deep,intense|superficial
prohibit v|to forbid something by law or rule|Smoking is {prohibited} on trains.|ban,forbid|allow
prolific a|producing a great amount of something|She is a {prolific} writer with forty books.|productive,fertile|unproductive
promptly r|quickly and without delay; exactly on time|She replied {promptly} to my email.|immediately,quickly|slowly
propaganda n|biased information spread to influence people|The leaflets were wartime {propaganda}.|disinformation,publicity
propel v|to push forward|The boat is {propelled} by a small motor.|drive,push
prophecy n|a statement that something will happen in the future|The old woman's {prophecy} came true.|prediction,forecast
prosper v|to be successful, especially financially|The town {prospered} after the new railway line.|thrive,flourish|fail
provincial a|connected with areas outside the capital; narrow-minded|He found the town's attitudes rather {provincial}.|parochial,small-town|cosmopolitan
prowess n|great skill or ability|She is known for her {prowess} on the tennis court.|skill,expertise|incompetence
proximity n|nearness in space or time|The hotel's {proximity} to the beach is a big plus.|nearness,closeness|distance
prudent a|careful and sensible about the future|It is {prudent} to save some money every month.|wise,sensible|reckless
punitive a|intended as a punishment|The court ordered {punitive} damages.|penal,disciplinary
purge v|to remove unwanted people or things|The new manager {purged} the team of lazy players.|remove,expel
quaint a|attractive in an old-fashioned way|We stayed in a {quaint} cottage in the hills.|charming,old-fashioned|modern
quarantine n|a period of isolation to stop disease spreading|The travellers spent two weeks in {quarantine}.|isolation,confinement
quarrel n|an angry argument|The neighbours had a {quarrel} over parking.|argument,dispute|agreement
quell v|to put an end to something, often by force|The police {quelled} the riot.|suppress,crush|incite
quirk n|a strange habit or feature|One of his {quirks} is wearing odd socks.|oddity,peculiarity
quota n|a fixed share or amount allowed|Each family gets a monthly {quota} of rice.|allocation,share
rabid a|having extreme, unreasonable views; also sick with a disease spread by dog bites|He is a {rabid} fan who never misses a match.|fanatical,extreme|moderate
radiant a|shining brightly; showing great happiness|The bride looked {radiant}.|glowing,beaming|dull
rampage n|a period of violent, wild behaviour|The elephant went on a {rampage} through the fields.|frenzy,riot
rampant a|spreading quickly and uncontrollably|Corruption was {rampant} in the department.|widespread,unchecked|controlled
recipient n|a person who receives something|She was the {recipient} of a national award.|receiver,beneficiary|donor
reckless a|doing something dangerous without caring about the risks|He was fined for {reckless} driving.|careless,rash|careful
reconcile v|to make people friends again after a quarrel|The brothers finally {reconciled} after years apart.|reunite,settle|estrange
redeem v|to make up for faults; to exchange a coupon|He {redeemed} himself with a brilliant catch.|atone,compensate
redundant a|no longer needed; repeated unnecessarily|The word "free gift" is {redundant}; all gifts are free.|superfluous,unnecessary|essential
referendum n|a vote by the public on a single question|The country held a {referendum} on the new constitution.|vote,plebiscite
refrain v|to stop yourself from doing something|Please {refrain} from smoking.|abstain,avoid|indulge
refute v|to prove that something is wrong|The scientist {refuted} the old theory.|disprove,rebut|confirm
regal a|fit for a king or queen; splendid|The palace had a {regal} air.|royal,majestic|humble
reinforce v|to make stronger|They {reinforced} the bridge with steel beams.|strengthen,bolster|weaken
relish v|to enjoy something greatly|She {relished} the chance to travel abroad.|enjoy,savour|dislike
reluctant a|not willing to do something, and slow to do it|He was {reluctant} to lend money to his cousin again.|unwilling,hesitant|eager
remark n|something you say|She made a funny {remark} about the weather.|comment,observation
remnant n|a small part that is left over|We found a {remnant} of an old city wall.|remainder,relic
remorse n|deep regret for something wrong you have done|The thief showed no {remorse}.|regret,guilt
renowned a|famous and admired|The city is {renowned} for its biryani.|famous,celebrated|unknown
repent v|to feel sorry for something wrong and wish you hadn't done it|He {repented} his harsh words.|regret,atone
replicate v|to copy or repeat exactly|Scientists could not {replicate} the results.|reproduce,copy
resent v|to feel angry about something unfair|He {resented} being treated like a child.|begrudge,dislike|welcome
resentment n|anger about being treated unfairly|She felt {resentment} towards her boss.|bitterness,grudge|goodwill
reside v|to live in a particular place|The family {resides} in a small town in Gujarat.|live,dwell
residue n|a small amount left after most is gone|There was a sticky {residue} on the table.|remainder,remnant
resignation n|leaving a job; accepting something unpleasant|She handed in her {resignation}.|departure,acceptance
resilient a|able to recover quickly from difficulties|Children are often more {resilient} than adults.|tough,adaptable|fragile
retrieve v|to get something back|The dog {retrieved} the ball from the pond.|recover,fetch|lose
revel v|to enjoy something greatly|She {revelled} in her new freedom.|delight,bask
revelation n|a surprising fact that is made known|The {revelation} that he had a twin shocked everyone.|disclosure,discovery
revoke v|to officially cancel something|His licence was {revoked} for drunk driving.|cancel,withdraw|grant
revolt n|a violent protest against those in power|The farmers' {revolt} spread across the province.|rebellion,uprising
rhetoric n|language meant to persuade, often without real meaning|The speech was full of empty {rhetoric}.|oratory,bombast
riddle n|a puzzle that asks a tricky question|The children loved solving the {riddle}.|puzzle,conundrum
rife a|very common, especially of something bad|Rumours were {rife} in the office.|widespread,rampant|rare
rigorous a|very careful, thorough and strict|The drug went through {rigorous} testing.|thorough,meticulous|lax
roam v|to wander without a fixed plan|Cows {roam} freely on the streets of the town.|wander,ramble
rouse v|to wake someone; to stir up a feeling|The speech {roused} the crowd.|wake,stir
rowdy a|noisy and rough|The {rowdy} fans were thrown out of the stadium.|boisterous,unruly|quiet
rubble n|broken pieces of stone and brick|Rescuers searched the {rubble} for survivors.|debris,ruins
rumour n|a story that is passed around but may not be true|There's a {rumour} that the school will close.|gossip,hearsay|fact
rupture n|a sudden break or burst|A {rupture} in the pipe flooded the basement.|break,burst
ruse n|a trick to deceive someone|The phone call was a {ruse} to get him out of the house.|trick,ploy
rustic a|simple and typical of the countryside|The restaurant has a {rustic} charm.|rural,simple|urban
ruthless a|cruel and showing no pity|The {ruthless} dictator crushed all opposition.|merciless,heartless|compassionate
sabotage v|to deliberately damage or destroy something|Someone {sabotaged} the machines to stop production.|undermine,wreck
salvage v|to save something from damage or loss|Divers {salvaged} the cargo from the sunken ship.|rescue,recover|lose
salvation n|being saved from harm or loss|The rain was the farmers' {salvation}.|rescue,deliverance
sanction n|official permission; also a penalty for breaking rules|The project went ahead with the government's {sanction}.|approval,authorization|ban
sanctuary n|a safe place; a protected area for animals|The island is a {sanctuary} for migrating birds.|refuge,haven
sarcastic a|saying the opposite of what you mean to mock someone|"Great job," he said in a {sarcastic} tone after I spilled the tea.|mocking,sardonic|sincere
satire n|humour that criticizes people or society|The show is a {satire} on office life.|parody,lampoon
savvy a|knowing a lot about something practical|She is a {savvy} businesswoman.|shrewd,smart|naive
scant a|barely enough|He paid {scant} attention to the warning.|little,meagre|ample
scarce a|not enough to meet demand; rare|Water is {scarce} in the desert.|rare,insufficient|plentiful
scatter v|to throw or move in different directions|The wind {scattered} the leaves across the lawn.|spread,disperse|gather
scorn n|a strong feeling that someone is worthless|She looked at the bribe with {scorn}.|contempt,disdain|admiration
scrutiny n|close examination|The company's accounts came under {scrutiny}.|inspection,examination
seemingly r|appearing to be true, though perhaps not|The {seemingly} simple task took us all day.|apparently,ostensibly
seldom r|not often; rarely|We {seldom} eat out these days.|rarely,infrequently|often
sensible a|having good judgment; practical|Wearing a raincoat was a {sensible} choice.|wise,practical|foolish
serene a|calm and peaceful|The lake looked {serene} at sunrise.|tranquil,peaceful|agitated
shabby a|old and in poor condition|He wore a {shabby} old coat.|worn,tattered|smart
sham n|something that is not what it claims to be|The election was a {sham}.|pretence,fraud
shortage n|a situation where there is not enough of something|There is a {shortage} of nurses in the hospital.|lack,scarcity|surplus
shrink v|to become smaller|My new shirt {shrank} in the wash.|contract,dwindle|expand
shrug v|to raise your shoulders to show you don't know or care|He just {shrugged} when I asked where he'd been.
shun v|to avoid someone or something deliberately|After the scandal, his friends {shunned} him.|avoid,ignore|welcome
simmer v|to cook gently just below boiling; to be filled with an emotion|{Simmer} the dal for twenty minutes.|stew,seethe
simultaneously r|at the same time|They both spoke {simultaneously}.|together,concurrently
sincere a|honest and genuine|Please accept my {sincere} apologies.|genuine,heartfelt|insincere
sinister a|seeming evil or dangerous|There was something {sinister} about the empty house.|menacing,ominous|harmless
slander n|a false spoken statement that damages someone's reputation|He sued his rival for {slander}.|defamation,libel|praise
slender a|thin in a graceful way|She has long, {slender} fingers.|slim,slight|stout
slippery a|smooth or wet and hard to hold or stand on|Be careful, the floor is {slippery}.|slick,greasy
slogan n|a short, memorable phrase used in advertising or politics|The party's {slogan} was painted on every wall.|motto,catchphrase
smear v|to spread something sticky; to damage a reputation with lies|They tried to {smear} her with false stories.|defame,slander
smug a|too pleased with yourself|He gave a {smug} smile after winning the argument.|complacent,self-satisfied|modest
snare n|a trap for catching animals|The rabbit was caught in a {snare}.|trap,net
snub v|to ignore or insult someone on purpose|She {snubbed} him at the party.|ignore,cold-shoulder|welcome
soar v|to fly high; to rise quickly|Prices {soared} after the floods.|rise,climb|plummet
sob v|to cry noisily|The little boy {sobbed} when his balloon flew away.|weep,cry
soggy a|wet and soft|The biscuits went {soggy} in the rain.|soaked,mushy|crisp
solace n|comfort in a time of sadness|She found {solace} in music after her loss.|comfort,consolation
solemn a|serious and formal|The ceremony was a {solemn} occasion.|grave,serious|cheerful
solidarity n|unity and support among a group|Workers showed {solidarity} with the strikers.|unity,togetherness|division
solitary a|done or existing alone|The tiger is a {solitary} animal.|lone,single|sociable
solitude n|the state of being alone, often pleasantly|He enjoys the {solitude} of the hills.|isolation,seclusion|company
soothe v|to make someone calm; to ease pain|The cool cream {soothed} her sunburn.|calm,relieve|irritate
sophisticated a|having experience and knowledge of the world; complex|The new phone has {sophisticated} features.|advanced,refined|crude
sorrow n|a feeling of deep sadness|She could not hide her {sorrow} at the news.|grief,sadness|joy
sovereign a|having supreme power; independent|India is a {sovereign} republic.|independent,autonomous|dependent
spacious a|having a lot of space|They moved into a {spacious} flat.|roomy,large|cramped
sparse a|thin and scattered|The hills are covered with {sparse} vegetation.|scanty,scattered|dense
spectacle n|an impressive public show or sight|The fireworks were a wonderful {spectacle}.|show,display
spectre n|a ghost; a threat of something bad|The {spectre} of drought loomed over the farmers.|ghost,threat
speculate v|to form ideas without knowing the facts|The press {speculated} about his retirement.|guess,conjecture
splendid a|very impressive; excellent|We had a {splendid} view of the mountains.|magnificent,wonderful|dreadful
spontaneous a|happening naturally without planning|The crowd burst into {spontaneous} applause.|unplanned,impromptu|planned
stamina n|the strength to keep going for a long time|Marathon runners need great {stamina}.|endurance,staying power
staple n|a basic, important item|Rice is a {staple} food in the south.|basic,essential
starve v|to suffer or die from lack of food|The stray cat was {starving}.|go hungry,famish
stature n|height; importance gained through achievement|She is a scientist of great {stature}.|reputation,standing
sterile a|free from germs; unable to produce young or crops|Surgeons use {sterile} instruments.|germ-free,barren|fertile
stigma n|a feeling of shame attached to something|There is still a {stigma} around mental illness.|shame,disgrace
stimulate v|to encourage activity or interest|The new park {stimulated} business in the area.|encourage,boost|discourage
stint n|a period spent doing a job|He had a short {stint} as a teacher.|spell,term
stoic a|accepting pain or hardship without complaining|He remained {stoic} throughout his illness.|patient,uncomplaining|emotional
strife n|angry disagreement or fighting|The country was torn by civil {strife}.|conflict,discord|peace
stroll v|to walk in a slow, relaxed way|We {strolled} along the beach at sunset.|amble,saunter|rush
stubborn a|refusing to change your mind, even when you should|My {stubborn} brother would not admit he was lost.|obstinate,headstrong|flexible
sturdy a|strong and solid|We need a {sturdy} table for the heavy printer.|strong,robust|flimsy
subdued a|quiet and rather sad; soft|She was {subdued} after the bad news.|quiet,muted|lively
sublime a|of great excellence or beauty|The singer gave a {sublime} performance.|magnificent,glorious|ordinary
subsequently r|after something else; later|He was {subsequently} promoted.|later,afterwards|previously
substantial a|large in size, value or importance|She received a {substantial} pay rise.|considerable,significant|small
succession n|a number of things following one another; inheriting a title|They won five matches in {succession}.|sequence,series
summon v|to order someone to come; to gather strength|The principal {summoned} the boys to his office.|call,send for
supplement v|to add something to make it better or complete|She {supplements} her income by giving tuition.|add to,boost
suppress v|to stop something by force; to hide a feeling|She tried to {suppress} a laugh.|stifle,restrain|release
supremacy n|being the most powerful or best|The two teams fought for {supremacy}.|dominance,superiority
surpass v|to do better than|Her results {surpassed} all expectations.|exceed,outdo
surplus n|an amount that is more than what is needed|The farmers sold their {surplus} grain.|excess,extra|shortage
surreal a|strange and dreamlike, as if not real|Meeting her childhood hero felt completely {surreal}.|dreamlike,bizarre|ordinary
surrender v|to stop fighting and give up|The rebels {surrendered} after a long siege.|give up,yield|resist
surround v|to be all around something|Mountains {surround} the small village.|encircle,enclose
surveillance n|close watching of a person or place|The building is under constant {surveillance}.|monitoring,observation
suspicious a|feeling that something is wrong or someone is guilty|The guard became {suspicious} of the man with the big bag.|wary,distrustful|trusting
swiftly r|quickly and without delay|The police acted {swiftly}.|quickly,rapidly|slowly
swollen a|larger than normal, usually because of injury|Her ankle was {swollen} after the fall.|puffy,bloated
synthesis n|the combination of parts into a whole|The dish is a {synthesis} of Indian and Chinese cooking.|combination,blend|separation
taboo n|a subject or action that social custom forbids|Talking about money was a {taboo} in his family.|prohibition,ban
tact n|the skill of saying the right thing without upsetting people|She handled the angry guests with great {tact}.|diplomacy,sensitivity|clumsiness
tactic n|a plan or method for achieving something|Delaying the vote was a clever {tactic}.|strategy,ploy
tangible a|real and able to be touched or measured|The new road brought {tangible} benefits to the village.|concrete,real|intangible
taut a|stretched tight|Pull the rope {taut}.|tight,tense|slack
tease v|to laugh at someone in a playful or unkind way|His sisters {teased} him about his new haircut.|mock,rib
tedious a|long, slow and boring|Filling in the forms was {tedious}.|boring,monotonous|exciting
tempt v|to make someone want to do something, often wrong|The cake {tempted} her to break her diet.|entice,lure
tenet n|a principle or belief|Non-violence was a central {tenet} of his philosophy.|principle,doctrine
terminate v|to end something|The contract was {terminated} early.|end,stop|begin
testament n|something that shows something else is true|The full stadium was a {testament} to her popularity.|proof,evidence
thorough a|complete and careful|The police made a {thorough} search of the house.|meticulous,careful|careless
thoroughly r|completely and carefully|Wash the vegetables {thoroughly}.|completely,carefully|partially
thoughtful a|thinking about others' needs; thinking deeply|It was {thoughtful} of you to bring flowers.|considerate,kind|thoughtless
threaten v|to say you will cause harm; to put in danger|Pollution {threatens} the river's fish.|menace,endanger|protect
thrill n|a sudden feeling of excitement|Riding the roller coaster was a real {thrill}.|excitement,buzz
thrive v|to grow or develop well|Tomatoes {thrive} in sunny weather.|flourish,prosper|wither
timid a|shy and easily frightened|The {timid} rabbit hid in its burrow.|shy,fearful|bold
toil v|to work very hard for a long time|Farmers {toiled} in the fields all day.|labour,slave|rest
tolerate v|to accept something you don't like|I can't {tolerate} rudeness.|endure,bear|reject
torment v|to make someone suffer greatly|He was {tormented} by guilt.|torture,afflict|comfort
tout v|to try hard to sell or promote something|Street vendors {touted} cheap watches.|peddle,promote
trajectory n|the path of a moving object; a course of development|The ball's {trajectory} took it over the wall.|path,course
transform v|to change completely|The new paint {transformed} the old house.|convert,change
translate v|to change words into another language|Can you {translate} this letter into Hindi?|interpret,convert
transparent a|clear enough to see through; honest and open|The company promised to be {transparent} about its finances.|clear,open|opaque
traumatic a|extremely upsetting and causing lasting harm|The accident was a {traumatic} experience.|distressing,painful
tread v|to walk on or along something|{Tread} carefully on the slippery rocks.|step,walk
treatise n|a long, serious piece of writing on a subject|He wrote a {treatise} on Indian music.|study,thesis
tremendous a|very great in size or amount|She has made {tremendous} progress.|enormous,huge|small
trivial a|unimportant|They argued over {trivial} matters.|minor,petty|important
truce n|an agreement to stop fighting for a time|The two sides agreed to a {truce}.|ceasefire,armistice|war
turbulent a|full of confusion or violent movement|The plane flew through {turbulent} air.|stormy,rough|calm
turmoil n|a state of great confusion or disturbance|The country was in {turmoil} after the election.|chaos,upheaval|peace
tyranny n|cruel and unfair use of power|The people rose up against {tyranny}.|oppression,despotism|democracy
tyrant n|a cruel and unfair ruler|The {tyrant} jailed anyone who criticized him.|despot,dictator
unanimous a|agreed by everyone|The decision was {unanimous}.|united,undivided|divided
uncanny a|strange and hard to explain|She bears an {uncanny} resemblance to her grandmother.|eerie,remarkable|ordinary
underlying a|real but not obvious|The {underlying} cause of the problem is poverty.|fundamental,basic|superficial
undermine v|to weaken something gradually|Constant criticism {undermined} his confidence.|weaken,sabotage|strengthen
undertake v|to agree to do a task; to begin it|She {undertook} the job of organizing the event.|take on,tackle
undue a|more than is reasonable|Don't put {undue} pressure on yourself.|excessive,unwarranted|appropriate
unison n|doing something together at the same time|The children answered in {unison}.|chorus,harmony
unrest n|angry disagreement or protest in society|There was {unrest} in the city after the election.|turmoil,agitation|peace
upbeat a|cheerful and optimistic|The mood at the office was {upbeat}.|positive,cheerful|downbeat
uphold v|to support or maintain something|The court {upheld} the earlier decision.|support,maintain|overturn
uprising n|a rebellion against those in power|The {uprising} was crushed by the army.|revolt,rebellion
uproar n|a loud, angry public reaction|The new tax caused an {uproar}.|outcry,commotion|calm
usher v|to show someone where to go|The guard {ushered} us into the hall.|escort,guide
utmost a|greatest; most extreme|This matter is of the {utmost} importance.|greatest,highest|least
utopia n|an imagined perfect place or society|The commune was meant to be a {utopia}.|paradise,heaven|dystopia
vaguely r|slightly; not clearly|I {vaguely} remember meeting him.|dimly,faintly|clearly
valiant a|very brave|The soldiers made a {valiant} effort to hold the bridge.|brave,courageous|cowardly
vanish v|to disappear suddenly|The magician made the coin {vanish}.|disappear,fade|appear
vanity n|too much pride in your looks or abilities|His {vanity} made him spend hours in front of the mirror.|conceit,arrogance|modesty
velocity n|speed in a particular direction|The bullet travels at a high {velocity}.|speed,pace
veneer n|a thin covering; a false appearance|Beneath his {veneer} of politeness, he was angry.|facade,front
vengeance n|punishment given to someone for harming you|He swore {vengeance} on his enemies.|revenge,retribution|forgiveness
versatile a|able to do many different things|He is a {versatile} actor who can play any role.|adaptable,multi-talented|limited
vex v|to annoy or worry someone|The question {vexed} him for days.|annoy,irritate|please
vibrant a|full of energy and life; bright|Jaipur is famous for its {vibrant} colours.|lively,vivid|dull
vicinity n|the area around a place|There are three schools in the {vicinity}.|neighbourhood,area
vicious a|cruel and violent|The dog gave a {vicious} bark.|savage,cruel|gentle
vie v|to compete eagerly with others|Two hundred teams {vied} for the trophy.|compete,contend
vigil n|a period of staying awake to watch or pray|Family members kept a {vigil} at the hospital.|watch,wake
vigorous a|strong, healthy and full of energy|He takes {vigorous} exercise every morning.|energetic,strenuous|feeble
vitality n|energy and liveliness|She is full of {vitality} at eighty.|energy,vigour|lethargy
vividly r|clearly and in detail; brightly|I {vividly} remember my first day at school.|clearly,graphically|dimly
volatile a|likely to change suddenly and unpredictably|Share prices have been {volatile} this week.|unstable,unpredictable|stable
voluntary a|done by choice, without payment|She does {voluntary} work at the animal shelter.|optional,unpaid|compulsory
vouch v|to say that you believe someone is honest or good|I can {vouch} for his honesty.|guarantee,confirm
vulgar a|rude and offensive; lacking good taste|He was told off for his {vulgar} jokes.|crude,coarse|refined
vulnerable a|easily hurt or attacked|Old people are {vulnerable} in the extreme heat.|defenceless,exposed|protected
waive v|to choose not to insist on a right or rule|The college {waived} the fee for poor students.|forgo,drop|enforce
wander v|to walk around without a clear purpose|We {wandered} through the old bazaar.|roam,stroll
watershed n|a turning point|Independence was a {watershed} in the country's history.|turning point,milestone
weary a|very tired|The {weary} travellers finally reached the hotel.|tired,exhausted|fresh
whim n|a sudden wish or idea|She bought the dress on a {whim}.|impulse,fancy
whisper v|to speak very quietly, using your breath|She leaned over to {whisper} the answer in my ear.|murmur|shout
wholesome a|good for your health or morals|We had a {wholesome} meal of rice and vegetables.|healthy,nourishing|unhealthy
wield v|to hold and use a tool or weapon; to have power|The minister {wields} great influence.|brandish,exercise
withstand v|to resist something without being damaged|The building can {withstand} strong earthquakes.|resist,endure|succumb
witty a|clever and funny|She gave a {witty} reply that made everyone laugh.|clever,humorous|dull
woe n|great sadness or trouble|He told us a long tale of {woe}.|misery,sorrow|joy
wrench v|to pull or twist suddenly and violently|He {wrenched} the door open.|yank,twist
wretched a|very unhappy or unwell; very bad|He felt {wretched} after the long illness.|miserable,awful|happy
wry a|showing dry, mocking humour|He gave a {wry} smile when he lost again.|ironic,sardonic
yoke n|a wooden bar joining two animals; a heavy burden|The people threw off the {yoke} of foreign rule.|burden,bondage
youthful a|young or seeming young|She has a {youthful} energy at sixty.|young,fresh|elderly
zeal n|great energy and enthusiasm|He worked with great {zeal}.|passion,fervour|apathy
zenith n|the highest point of success|The empire reached its {zenith} under Akbar.|peak,pinnacle|nadir
zest n|great enthusiasm and energy|She has a real {zest} for life.|enthusiasm,gusto|apathy
`;

const ADVANCED = `
abate v|to become less strong or intense|We waited inside until the storm {abated}.|subside,lessen|intensify
abhor v|to hate something very strongly|I {abhor} people who are cruel to animals.|detest,loathe|love
abject a|extremely bad, hopeless or humiliating|The flood left thousands of families in {abject} poverty.|wretched,miserable
abrasive a|rough and unkind in manner|His {abrasive} comments upset the whole team.|harsh,caustic|gentle
absolve v|to declare someone free from blame or guilt|The report {absolved} the driver of any responsibility.|clear,acquit|blame
abstain v|to choose not to do something, especially voting or drinking|Three members chose to {abstain} from the vote.|refrain|indulge
abysmal a|extremely bad|The team's batting was {abysmal} in the final match.|dreadful,terrible|excellent
accomplice n|a person who helps another commit a crime|The thief and his {accomplice} were caught at the airport.|partner,collaborator
accumulate v|to gather or build up gradually|Dust had {accumulated} on the shelves while we were away.|collect,amass|disperse
acquit v|to decide officially that someone is not guilty|The jury {acquitted} her of all charges.|clear,absolve|convict
acumen n|the ability to make quick, good judgments|Her business {acumen} turned a small shop into a chain.|shrewdness,insight
adjourn v|to pause a meeting or trial until later|The judge decided to {adjourn} the hearing until Monday.|suspend,postpone|resume
admittedly r|used when agreeing that something is true|{Admittedly}, the hotel was expensive, but the view was worth it.|granted,undeniably
adolescent n|a young person between childhood and adulthood|Every {adolescent} needs some space and privacy.|teenager,youth
advantageous a|giving a benefit or advantage|Living near the station is {advantageous} for commuters.|beneficial,favourable|disadvantageous
adversary n|an enemy or opponent|He shook hands with his old {adversary} after the debate.|opponent,rival|ally
adversity n|difficult or unlucky circumstances|She showed great courage in the face of {adversity}.|hardship,misfortune|prosperity
affable a|friendly and easy to talk to|The new manager is {affable} and always ready to listen.|friendly,amiable|unfriendly
affectionate a|showing love and fondness|The puppy was {affectionate} with everyone it met.|loving,fond|cold
affiliation n|an official connection with a group|The school has an {affiliation} with the state board.|association,link
affront n|an action or remark that insults someone|The decision was an {affront} to everyone who had worked so hard.|insult,offence|compliment
agitate v|to make someone anxious or upset|The news of the delay {agitated} the waiting passengers.|disturb,upset|calm
agrarian a|related to farming and farmland|India still has a largely {agrarian} economy in many states.|agricultural,rural|industrial
ailment n|a minor illness|Grandma has a home remedy for every common {ailment}.|illness,complaint
aimless a|without a clear purpose or direction|He spent an {aimless} afternoon wandering around the mall.|purposeless,random|purposeful
alienate v|to make someone feel isolated or unfriendly towards you|His rude jokes {alienated} most of his colleagues.|estrange,isolate|unite
allay v|to reduce someone's fear, worry or doubt|The doctor tried to {allay} her fears about the operation.|ease,calm|arouse
allocate v|to give out resources for a particular purpose|The council {allocated} funds to repair the roads.|assign,allot
allude v|to mention something indirectly|She {alluded} to her troubles but never explained them.|hint,refer
altercation n|a noisy argument or disagreement|There was a brief {altercation} between the two drivers.|quarrel,argument
altruism n|unselfish concern for the welfare of others|Her {altruism} led her to volunteer at the shelter every weekend.|selflessness,generosity|selfishness
amass v|to gather a large amount over time|He {amassed} a huge collection of old coins.|accumulate,gather
ambivalent a|having mixed feelings about something|I feel {ambivalent} about moving to a new city.|undecided,uncertain|certain
amenable a|willing to accept or be persuaded|The landlord was {amenable} to a lower rent.|agreeable,receptive|stubborn
amenity n|a useful or pleasant feature of a place|The flat has every {amenity}, including a gym and a pool.|facility,convenience
amiable a|friendly and pleasant|Our {amiable} host made everyone feel at home.|friendly,genial|hostile
amicable a|friendly and without serious disagreement|The couple reached an {amicable} agreement.|friendly,cordial|hostile
amorphous a|without a clear shape or structure|The plan is still an {amorphous} set of ideas.|shapeless,vague|definite
amplify v|to make louder or stronger|The speakers {amplified} the singer's voice.|magnify,boost|reduce
analogous a|similar in some way|The heart is {analogous} to a pump.|comparable,similar|different
anecdote n|a short, interesting story about a real event|Grandpa told an {anecdote} about meeting a famous actor.|story,tale
animosity n|strong dislike or hostility|There was clear {animosity} between the two rival teams.|hostility,enmity|friendship
antidote n|a medicine that stops a poison working; a remedy|Laughter is a good {antidote} to stress.|remedy,cure
antiquated a|old-fashioned and no longer suitable|The office still uses {antiquated} computers.|outdated,obsolete|modern
anxiously r|in a worried way|She waited {anxiously} for the results.|nervously,uneasily|calmly
appease v|to calm someone by giving them what they want|The company offered refunds to {appease} angry customers.|pacify,placate|provoke
apprehend v|to catch and arrest someone|The police {apprehended} the suspect at the station.|arrest,capture|release
approximate a|nearly correct but not exact|The {approximate} cost of the trip is ten thousand rupees.|rough,estimated|exact
aptitude n|a natural ability to do something well|She showed an early {aptitude} for mathematics.|talent,flair
arcane a|known or understood by very few people|The tax code is full of {arcane} rules.|obscure,esoteric|common
arduous a|very difficult and tiring|The climb to the temple was long and {arduous}.|strenuous,gruelling|easy
aristocrat n|a member of the highest social class|The palace once belonged to a wealthy {aristocrat}.|noble,peer|commoner
articulate a|able to express ideas clearly in words|She is an {articulate} speaker who never uses notes.|eloquent,fluent|inarticulate
ascertain v|to find out for certain|The police are trying to {ascertain} the cause of the fire.|determine,establish
ascetic a|living a simple life without comforts or pleasures|The monk led an {ascetic} life in the hills.|austere,frugal|indulgent
ascribe v|to say that something is caused by a particular thing|She {ascribed} her success to hard work.|attribute,credit
aspiration n|a strong hope to achieve something|She has {aspirations} of becoming a judge.|ambition,dream
assent n|agreement or approval|The plan cannot go ahead without the board's {assent}.|approval,consent|dissent
assertive a|confident and forceful in stating your views|Be {assertive} when you ask for a raise.|confident,firm|timid
assimilate v|to take in and understand fully; to become part of a group|It takes time to {assimilate} so much new information.|absorb,integrate
assortment n|a mixed collection of different things|The box held an {assortment} of sweets.|mixture,variety
assuage v|to make an unpleasant feeling less intense|Nothing could {assuage} her grief.|soothe,ease|aggravate
astute a|clever and quick to see what will help you|An {astute} investor, she bought the shares before the boom.|shrewd,sharp|foolish
atone v|to make up for a wrong you have done|He tried to {atone} for his rudeness by buying her lunch.|compensate,make amends
atrocious a|extremely bad or unpleasant|The service at the restaurant was {atrocious}.|appalling,dreadful|excellent
atrocity n|an extremely cruel and violent act|The world condemned the {atrocity}.|outrage,horror
attentive a|watching and listening carefully; caring|The nurses were kind and {attentive}.|alert,considerate|inattentive
atypical a|not typical or usual|It was {atypical} of him to arrive late.|unusual,abnormal|typical
audacious a|bold and willing to take risks|The thieves made an {audacious} escape in broad daylight.|daring,bold|timid
audacity n|rude or daring boldness|She had the {audacity} to ask for a raise on her first day.|nerve,cheek|timidity
augment v|to make something bigger by adding to it|She tutors at weekends to {augment} her income.|increase,boost|reduce
auspicious a|showing signs of future success; lucky|The wedding was held on an {auspicious} day.|favourable,promising|ominous
austere a|plain and simple, without comfort or decoration|The monastery's rooms were {austere}.|plain,stark|luxurious
authoritarian a|demanding strict obedience to authority|The country was ruled by an {authoritarian} regime.|dictatorial,tyrannical|democratic
averse a|strongly disliking or opposed to something|I'm not {averse} to a little hard work.|opposed,reluctant|keen
aversion n|a strong dislike|She has an {aversion} to loud noises.|dislike,distaste|liking
babble v|to talk quickly in a way that is hard to understand|The baby {babbled} happily in her cot.|chatter,prattle
baffle v|to confuse someone completely|The strange noise {baffled} the mechanic.|puzzle,perplex|enlighten
balk v|to refuse or hesitate to do something|Many buyers {balked} at the high price.|hesitate,refuse
banal a|boring and unoriginal|The film had a {banal} plot we had all seen before.|trite,dull|original
banish v|to send someone away as a punishment; to get rid of|The king {banished} the traitor from the land.|exile,expel|welcome
barbaric a|extremely cruel or uncivilized|Locking animals in tiny cages is {barbaric}.|savage,brutal|civilized
barometer n|an instrument that measures air pressure; an indicator|Sales are a {barometer} of the economy.|gauge,indicator
barter v|to trade goods without using money|Villagers once {bartered} grain for cloth.|trade,exchange
befriend v|to become a friend to someone|She {befriended} the new girl on the first day.|welcome,support
belated a|coming or happening late|Please accept my {belated} birthday wishes.|late,overdue|timely
belittle v|to make someone or something seem unimportant|Don't {belittle} his efforts just because he lost.|disparage,diminish|praise
benefactor n|a person who gives money or help|An anonymous {benefactor} paid for the new school.|patron,donor
benevolent a|kind and wanting to help others|A {benevolent} stranger paid for our tickets.|kind,charitable|malevolent
bereaved a|having lost a close relative or friend to death|The {bereaved} family thanked everyone for their support.|grieving,mourning
beseech v|to beg someone urgently|"Please help us," she {beseeched} the stranger.|implore,beg
bespoke a|made specially for one customer|He wore a {bespoke} suit to the wedding.|custom-made,tailored
bestow v|to give an honour or gift to someone|The university {bestowed} an award on the scientist.|confer,grant
bicker v|to argue about small, unimportant things|The twins {bickered} over the remote control.|squabble,quarrel
blasphemy n|disrespectful talk about God or sacred things|In the play, the priest accuses the hero of {blasphemy}.|sacrilege,profanity|reverence
blemish n|a small mark or flaw|There wasn't a single {blemish} on the antique vase.|flaw,mark
blissful a|extremely happy|They spent a {blissful} week by the sea.|joyful,heavenly|miserable
blunder n|a careless, stupid mistake|Leaving the door unlocked was a terrible {blunder}.|mistake,gaffe
bluntly r|in a direct way that may seem rude|She told him {bluntly} that his work was poor.|frankly,directly|tactfully
blurt v|to say something suddenly, without thinking|He {blurted} out the secret before he could stop himself.|exclaim,let slip
bonanza n|a sudden chance to make a lot of money; a great supply|The festival sale was a {bonanza} for shopkeepers.|windfall,jackpot
botch v|to do a job badly|The plumber {botched} the repair, and the pipe leaked again.|bungle,mess up
boundless a|without limits|Children seem to have {boundless} energy.|limitless,endless|limited
bountiful a|plentiful; generous|A {bountiful} harvest filled the barns.|abundant,plentiful|scarce
brash a|confident in a loud, rude way|The {brash} young player argued with the umpire.|cocky,brazen|modest
bravado n|a show of courage meant to impress|Behind his {bravado}, he was terrified.|swagger,boldness
brazen a|bold and without shame|She told a {brazen} lie to her teacher.|shameless,barefaced|timid
breathtaking a|extremely beautiful or surprising|The view from the hilltop was {breathtaking}.|stunning,spectacular|dull
brevity n|the quality of being short or using few words|The speech was praised for its {brevity}.|conciseness,shortness|length
bristle v|to react angrily; for hair to stand up|He {bristled} at the suggestion that he was lazy.|bridle,seethe
broach v|to raise a difficult subject for discussion|I didn't know how to {broach} the topic of money.|raise,bring up
buffoon n|a person who acts silly and foolish|He played the {buffoon} to make his friends laugh.|clown,fool
bulwark n|a strong defence or support|A free press is a {bulwark} of democracy.|safeguard,defence
bumbling a|clumsy and confused|The film's {bumbling} detective solves the case by accident.|clumsy,inept|competent
buoyant a|able to float; also cheerful and confident|Sales stayed {buoyant} all through the festive season.|cheerful,afloat|depressed
bureaucracy n|a complicated system of rules and officials|Getting a licence meant weeks of {bureaucracy}.|red tape,officialdom
burly a|large and strong|Two {burly} men carried the piano upstairs.|hefty,brawny|slight
bustle v|to move busily and energetically|Vendors {bustled} about the market before dawn.|hurry,scurry
bygone a|belonging to the past|The photos showed scenes of a {bygone} era.|past,former|future
bystander n|a person who watches but does not take part|A {bystander} called the ambulance.|onlooker,witness
cadence n|the rise and fall of the voice; a rhythm|She spoke with the gentle {cadence} of the south.|rhythm,lilt
calamity n|a sudden event that causes great damage or suffering|The earthquake was the worst {calamity} in the region's history.|disaster,catastrophe|blessing
callous a|cruel and not caring about others' feelings|It was {callous} of him to laugh at her injury.|heartless,unfeeling|caring
camouflage n|colours or a disguise that help something hide|The tiger's stripes are perfect {camouflage} in tall grass.|disguise,cover
candidly r|honestly and openly|He spoke {candidly} about his mistakes.|frankly,openly|evasively
canny a|clever and careful, especially with money|The {canny} shopkeeper never gave credit.|shrewd,astute|foolish
carefree a|having no worries or responsibilities|We spent a {carefree} summer at our grandparents' house.|relaxed,easygoing|anxious
caricature n|a funny drawing that exaggerates someone's features|The cartoonist drew a {caricature} of the prime minister.|cartoon,parody
catastrophe n|a sudden event that causes great damage|The flood was a {catastrophe} for the farmers.|disaster,calamity
caustic a|bitterly sarcastic; also able to burn by chemical action|His {caustic} remarks left her close to tears.|cutting,biting|kind
cautiously r|carefully, to avoid risk|She stepped {cautiously} onto the frozen lake.|carefully,warily|recklessly
cavalier a|showing too little care or concern|He had a {cavalier} attitude to safety.|offhand,careless|careful
cede v|to give up power or land to someone else|The king was forced to {cede} the province.|surrender,yield|retain
censure v|to criticize strongly and officially|The committee {censured} the member for his conduct.|condemn,denounce|commend
chagrin n|annoyance or disappointment at having failed|To his {chagrin}, his younger brother won the race.|annoyance,vexation|delight
charade n|an absurd pretence|Their friendly smiles were just a {charade}.|pretence,farce
charisma n|a powerful personal charm that attracts others|The young leader's {charisma} won her many fans.|charm,presence
chasm n|a deep crack in the ground; a big difference|There is a {chasm} between the rich and poor.|gulf,abyss
chivalry n|polite, honourable behaviour, especially towards women|Holding the door open is a small act of {chivalry}.|courtesy,gallantry
chronological a|arranged in the order that events happened|List the battles in {chronological} order.|sequential,ordered
circumvent v|to find a way around a rule or obstacle|They tried to {circumvent} the rules by using a fake address.|bypass,evade
clandestine a|done secretly, often because it is not allowed|They held {clandestine} meetings in the old warehouse.|secret,covert|open
clemency n|mercy, especially in giving a lighter punishment|The prisoner asked the president for {clemency}.|mercy,leniency|severity
clutter n|an untidy collection of things|Her desk was buried under {clutter}.|mess,disorder|order
coerce v|to force someone to do something by threats|The witness said he had been {coerced} into lying.|force,compel
cogent a|clear, logical and convincing|She made a {cogent} argument for the new plan.|convincing,compelling|weak
cohesive a|united and working well together|The new coach built a {cohesive} team.|united,unified|divided
collaborate v|to work together with others on a project|Two schools {collaborated} on the science fair.|cooperate,team up
collusion n|secret cooperation to cheat or deceive others|The companies were fined for {collusion} on prices.|conspiracy,complicity
commemorate v|to honour the memory of a person or event|A statue was built to {commemorate} the freedom fighters.|honour,celebrate
commotion n|a sudden noisy disturbance|There was a {commotion} when the monkey ran into the classroom.|uproar,fuss|calm
complacent a|too satisfied with yourself to try harder|After two easy wins, the team became {complacent}.|smug,self-satisfied|alert
compliant a|willing to obey rules or wishes|The new building is fully {compliant} with safety laws.|obedient,conforming|defiant
complicit a|involved with others in doing something wrong|By staying silent, he became {complicit} in the fraud.|involved,implicated|innocent
composure n|the state of being calm and in control|She kept her {composure} during the difficult interview.|calmness,poise|agitation
conceited a|too proud of yourself|The {conceited} actor talked only about himself.|vain,arrogant|modest
concerted a|planned and done together with others|The city made a {concerted} effort to clean the river.|joint,united|individual
conclusive a|proving something beyond doubt|There is no {conclusive} evidence that he was there.|decisive,definitive|inconclusive
concurrent a|happening at the same time|The two events were {concurrent}.|simultaneous,parallel
condone v|to accept or allow behaviour that is wrong|The school does not {condone} bullying in any form.|excuse,tolerate|condemn
conducive a|helping something to happen|A quiet room is {conducive} to studying.|favourable,helpful|unfavourable
confide v|to tell someone a secret because you trust them|She {confided} her worries to her best friend.|reveal,open up
confine v|to keep someone or something within limits|The patient was {confined} to bed for a week.|restrict,limit|release
confluence n|the place where two rivers meet; a coming together|Prayag is at the {confluence} of the Ganga and Yamuna.|junction,meeting
conformity n|behaviour that follows accepted rules|The school expects {conformity} to its dress code.|compliance,obedience|nonconformity
congratulate v|to praise someone for their success or happy event|Everyone {congratulated} her on her new job.|compliment,praise
conjecture n|an opinion formed without full information|The story about his resignation is pure {conjecture}.|guess,speculation|fact
considerate a|careful not to upset or harm others|It was {considerate} of you to call ahead.|thoughtful,kind|thoughtless
consolidate v|to make stronger; to combine into one|The company {consolidated} its offices into one building.|strengthen,merge
conspicuous a|easy to see or notice|His bright yellow jacket made him {conspicuous} in the crowd.|noticeable,obvious|inconspicuous
conspire v|to plan secretly with others to do something wrong|They {conspired} to steal the jewels.|plot,scheme
constituent n|a voter in an area; a part of a whole|The MP met his {constituents} on Sunday.|voter,component
contagious a|spreading easily from one person to another|Her laughter was {contagious}.|infectious,catching
contemplate v|to think about something deeply|He sat by the lake, {contemplating} his future.|consider,ponder
contentious a|likely to cause disagreement|The new tax is a {contentious} issue.|controversial,disputed|uncontroversial
contingency n|a possible future event that must be prepared for|We have a plan for every {contingency}.|eventuality,possibility
contradict v|to say the opposite of what someone else said|The witness {contradicted} his earlier statement.|deny,dispute|confirm
conundrum n|a confusing and difficult problem|Where to park in the city is a daily {conundrum}.|puzzle,riddle
convene v|to come together, or call people together, for a meeting|The council will {convene} next Monday.|assemble,gather|disband
converge v|to come together at one point|Three highways {converge} near the city.|meet,merge|diverge
convoluted a|very complicated and hard to follow|The film's plot was too {convoluted}.|complex,tangled|simple
copious a|in large amounts|She took {copious} notes during the lecture.|abundant,plentiful|meagre
cordial a|warm and friendly|We received a {cordial} welcome at the village.|friendly,warm|hostile
cornerstone n|the most important part of something|Trust is the {cornerstone} of any friendship.|foundation,basis
courteous a|polite and respectful|The hotel staff were {courteous} and helpful.|polite,gracious|rude
covet v|to want something that belongs to someone else|He {coveted} his neighbour's new car.|desire,crave
cower v|to crouch down in fear|The puppy {cowered} under the table during the fireworks.|cringe,shrink
credence n|belief that something is true|The new evidence gave {credence} to her story.|credibility,belief|disbelief
criterion n|a standard used to judge something|Price was the main {criterion} for choosing a hotel.|standard,measure
crony n|a close friend, often given unfair favours|The minister gave contracts to his {cronies}.|pal,sidekick
culpable a|deserving blame for something wrong|The company was found {culpable} for the accident.|guilty,responsible|innocent
cultivate v|to grow crops; to develop a skill or relationship|She {cultivated} a love of reading in her students.|grow,foster
cumbersome a|large, heavy and hard to carry or use|The old computer was slow and {cumbersome}.|bulky,unwieldy|handy
cursory a|quick and not thorough|He gave the report a {cursory} glance.|hasty,superficial|thorough
curtail v|to reduce or limit something|The storm {curtailed} our holiday.|cut short,reduce|extend
cynic n|a person who believes people act only for selfish reasons|Only a {cynic} would doubt her kindness.|sceptic,pessimist|idealist
dainty a|small, delicate and pretty|She served tea in {dainty} china cups.|delicate,petite|clumsy
dampen v|to make slightly wet; to make a feeling less strong|The rain did not {dampen} the fans' spirits.|moisten,deaden|boost
dazzle v|to amaze someone with brightness or skill|The dancer {dazzled} the audience with her speed.|amaze,impress
deadlock n|a situation where no progress is possible|The talks ended in {deadlock}.|stalemate,impasse|breakthrough
dearth n|a lack or shortage of something|There is a {dearth} of good teachers in rural areas.|shortage,scarcity|abundance
debacle n|a complete failure, often embarrassing|The product launch was a {debacle}.|fiasco,disaster|triumph
debunk v|to show that a belief or idea is false|The scientist {debunked} the myth.|disprove,expose|confirm
decadent a|showing too much love of pleasure and luxury|The chocolate cake was rich and {decadent}.|self-indulgent,luxurious|austere
decipher v|to work out the meaning of something hard to read|I couldn't {decipher} the doctor's handwriting.|decode,interpret
decorum n|polite, correct behaviour|The ceremony was conducted with great {decorum}.|propriety,dignity|impropriety
decrepit a|old and in very bad condition|They lived in a {decrepit} house with a leaking roof.|dilapidated,rundown|new
deduce v|to reach a conclusion by reasoning|From the muddy shoes, she {deduced} that he had been outside.|infer,conclude
deference n|polite respect for someone|He bowed in {deference} to his elders.|respect,regard|disrespect
defiant a|openly refusing to obey|The {defiant} teenager refused to switch off his phone.|rebellious,disobedient|obedient
deficient a|not having enough of something|A diet {deficient} in iron can make you tired.|lacking,inadequate|sufficient
dejected a|sad and disappointed|The {dejected} players left the field in silence.|downcast,disheartened|cheerful
delinquent n|a young person who commits minor crimes|The programme helps young {delinquents} find work.|offender,wrongdoer
deluge n|a heavy flood; a huge amount of something|The office received a {deluge} of complaints.|flood,torrent|trickle
demean v|to make someone lose dignity or respect|Don't {demean} yourself by begging for favours.|degrade,belittle
demolish v|to knock down a building completely|The old cinema was {demolished} to make way for flats.|destroy,raze|build
demure a|shy, quiet and modest|She gave a {demure} smile and looked away.|modest,reserved|bold
denounce v|to publicly say that something is wrong|The leaders {denounced} the violence.|condemn,criticize|praise
deplete v|to use up most of a supply|Overfishing has {depleted} the fish in the sea.|exhaust,drain|replenish
deplorable a|very bad and deserving strong criticism|The prisoners lived in {deplorable} conditions.|disgraceful,shameful|admirable
deprive v|to take something important away from someone|The noise {deprived} us of sleep all night.|strip,rob|provide
deranged a|mentally unbalanced; mad|The film is about a {deranged} scientist.|insane,unhinged|sane
derogatory a|showing a critical or disrespectful attitude|He apologized for his {derogatory} remarks.|insulting,disparaging|complimentary
designate v|to choose someone or something for a purpose|This area has been {designated} as a quiet zone.|appoint,assign
desist v|to stop doing something|The court ordered the company to {desist} from using the logo.|cease,stop|continue
desolate a|empty and bleak; very lonely and sad|The village looked {desolate} after everyone left.|bleak,deserted|lively
despicable a|extremely unpleasant or evil|Cheating old people out of their savings is {despicable}.|contemptible,vile|admirable
despot n|a ruler with total power who uses it cruelly|The people rose up against the {despot}.|tyrant,dictator
destitute a|very poor, without money or a home|The flood left thousands {destitute}.|penniless,impoverished|wealthy
detach v|to separate one thing from another|{Detach} the form and send it back to us.|separate,remove|attach
deteriorate v|to become worse|His health {deteriorated} rapidly.|worsen,decline|improve
detest v|to hate something very much|I {detest} waiting in long queues.|hate,loathe|love
detrimental a|causing harm|Too much screen time can be {detrimental} to sleep.|harmful,damaging|beneficial
deviate v|to move away from a usual or planned course|The pilot had to {deviate} from the planned route.|diverge,stray
devious a|clever in a dishonest or secretive way|He came up with a {devious} plan to avoid paying.|sly,cunning|honest
dexterity n|skill in using your hands or mind|The tailor sewed with amazing {dexterity}.|skill,deftness|clumsiness
dichotomy n|a division into two opposite parts|There is a {dichotomy} between what he says and what he does.|division,split
digress v|to move away from the main subject while talking|The lecturer often {digresses} into stories about his travels.|stray,wander
diligent a|working hard and carefully|A {diligent} worker, she never left a task unfinished.|hardworking,industrious|lazy
diligently r|with careful, steady effort|He worked {diligently} on his project.|industriously,carefully|lazily
disarray n|a state of disorder or confusion|After the party, the house was in {disarray}.|disorder,mess|order
discerning a|showing good judgment and taste|The shop caters to {discerning} customers.|perceptive,shrewd|undiscriminating
discreetly r|in a careful, quiet way that avoids attention|She {discreetly} slipped the note into his hand.|quietly,tactfully|openly
discrepancy n|a difference between things that should be the same|There was a {discrepancy} between the two reports.|difference,inconsistency|agreement
disgruntled a|annoyed and dissatisfied|{Disgruntled} passengers waited for hours.|discontented,annoyed|satisfied
dismantle v|to take something apart|They {dismantled} the stage after the concert.|take apart,disassemble|assemble
dismissive a|showing that you think something is not worth considering|He was {dismissive} of my idea.|scornful,disdainful|attentive
disparate a|very different from each other|The book brings together {disparate} stories.|different,diverse|similar
disparity n|a large difference|There is a huge {disparity} between rich and poor.|gap,inequality|equality
dispel v|to make a feeling or belief disappear|The report {dispelled} fears of a shortage.|banish,dismiss
disperse v|to spread out or scatter|The crowd {dispersed} after the match.|scatter,spread|gather
disposition n|a person's natural character|He has a cheerful {disposition}.|temperament,nature
disprove v|to show that something is false|The scientist {disproved} the old theory.|refute,discredit|prove
dissect v|to cut up something to study it; to analyse in detail|The critics {dissected} every scene of the film.|analyse,examine
dissipate v|to disappear or scatter|The fog {dissipated} as the sun rose.|vanish,disperse|gather
dissuade v|to persuade someone not to do something|Her friends tried to {dissuade} her from quitting.|discourage,deter|persuade
distort v|to change something so it is no longer true or accurate|The newspaper {distorted} what she had said.|twist,misrepresent
distraught a|extremely upset and worried|The {distraught} mother searched for her lost child.|frantic,distressed|calm
diverge v|to separate and go in different directions|Their opinions {diverged} on the question of money.|separate,split|converge
divisive a|causing disagreement between people|The new law is {divisive}.|controversial,polarizing|unifying
divulge v|to reveal secret information|She refused to {divulge} her sources.|reveal,disclose|conceal
docile a|quiet and easy to control|The elephant was {docile} and gentle with children.|tame,obedient|unruly
dogmatic a|insisting your beliefs are right without considering others|His {dogmatic} views made discussion impossible.|opinionated,rigid|open-minded
dour a|stern, unfriendly and gloomy|The {dour} guard never smiled.|stern,severe|cheerful
dreary a|dull and making you feel sad|It was a {dreary} grey afternoon.|dull,dismal|cheerful
drowsy a|sleepy and tired|The medicine may make you {drowsy}.|sleepy,tired|alert
earnestly r|seriously and sincerely|He spoke {earnestly} about his plans.|sincerely,seriously
effortless a|done easily, without seeming to try|She made the difficult dance look {effortless}.|easy,smooth|laboured
egregious a|outstandingly bad|The umpire made an {egregious} error.|shocking,glaring|minor
elated a|extremely happy and excited|She was {elated} to hear she had passed.|thrilled,overjoyed|dejected
elation n|great happiness and excitement|There was {elation} in the dressing room after the win.|euphoria,joy|despair
elicit v|to draw out a response, answer or fact|The question {elicited} a long silence.|draw out,evoke
eloquent a|speaking or writing in a clear, powerful way|She gave an {eloquent} speech at the farewell.|articulate,expressive|inarticulate
elude v|to escape or avoid someone or something cleverly|The thief {eluded} the police for weeks.|evade,escape
embarrass v|to make someone feel awkward or ashamed|His father's jokes {embarrassed} him in front of his friends.|humiliate,shame
encompass v|to include a wide range of things|The course {encompasses} history, art and music.|include,cover|exclude
endanger v|to put someone or something at risk|Pollution {endangers} the river's fish.|threaten,jeopardize|protect
endearing a|making people feel love or affection|The puppy had an {endearing} habit of tilting its head.|charming,lovable|annoying
endeavour n|an attempt to achieve something difficult|Climbing the peak was a dangerous {endeavour}.|attempt,effort
endow v|to give money to an institution; to provide with a quality|She is {endowed} with great patience.|bestow,grant
engulf v|to surround or cover completely|Flames {engulfed} the old warehouse.|swamp,overwhelm
enigmatic a|mysterious and hard to understand|She gave an {enigmatic} smile.|mysterious,puzzling|clear
enlighten v|to give someone more knowledge or understanding|The talk {enlightened} us about climate change.|inform,educate
enmity n|a state of being enemies|There was long {enmity} between the two families.|hostility,animosity|friendship
ennui n|a feeling of boredom and dissatisfaction|The long, empty afternoons filled him with {ennui}.|boredom,listlessness|excitement
ensue v|to happen after or as a result of something|A heated argument {ensued}.|follow,result
entitle v|to give someone the right to have or do something|This ticket {entitles} you to a free drink.|qualify,authorize
entourage n|a group of people who travel with someone important|The star arrived with a large {entourage}.|retinue,escort
entrenched a|firmly established and hard to change|The problem is deeply {entrenched}.|ingrained,rooted
envious a|wanting something that someone else has|She was {envious} of her sister's new phone.|jealous,covetous|content
envision v|to imagine something as a future possibility|They {envision} a city with clean air for everyone.|imagine,foresee
ephemeral a|lasting for only a very short time|Fame on social media is often {ephemeral}.|fleeting,transient|lasting
epiphany n|a moment of sudden understanding|She had an {epiphany} about what she wanted to do with her life.|revelation,realization
equilibrium n|a state of balance|The country's economy has reached {equilibrium}.|balance,stability|imbalance
equitable a|fair and reasonable to everyone|We need an {equitable} way to share the work.|fair,just|unfair
eradicate v|to destroy or get rid of completely|The campaign helped {eradicate} polio in India.|eliminate,wipe out
erroneous a|incorrect; wrong|The report was based on {erroneous} figures.|wrong,mistaken|correct
erudite a|having or showing great knowledge from study|The professor gave an {erudite} lecture on Sanskrit poetry.|learned,scholarly|ignorant
eschew v|to deliberately avoid something|He {eschews} sugar and fried food.|avoid,shun|embrace
esoteric a|understood by only a small group with special knowledge|The book is full of {esoteric} jargon.|obscure,arcane|common
espouse v|to support an idea or cause|She {espouses} the cause of animal rights.|support,champion|oppose
estranged a|no longer close to or friendly with someone|He is {estranged} from his brother after the quarrel.|alienated,separated|reconciled
ethereal a|extremely light and delicate, as if not of this world|The singer's voice had an {ethereal} quality.|delicate,heavenly|earthly
etiquette n|the rules of polite behaviour|Table {etiquette} differs from country to country.|manners,protocol
euphemism n|a mild word used in place of an unpleasant one|"Passed away" is a {euphemism} for "died".|softening
euphoria n|a feeling of intense happiness and excitement|There was {euphoria} in the streets after the victory.|elation,joy|despair
evasive a|avoiding giving a direct answer|The minister was {evasive} about the budget.|elusive,vague|direct
evict v|to force someone to leave their home legally|The landlord {evicted} the tenants for not paying rent.|expel,remove
exaggerate v|to make something seem bigger or more important than it is|He {exaggerates} how much work he does.|overstate,inflate|understate
exalt v|to praise highly; to raise in rank|The poem {exalts} the beauty of nature.|praise,glorify|criticize
exemplary a|so good that others should copy it|She received an award for her {exemplary} service.|model,ideal|deplorable
exorbitant a|much too expensive|The hotel charged {exorbitant} prices for water.|excessive,outrageous|reasonable
expedite v|to make something happen faster|Paying extra will {expedite} your passport.|speed up,hasten|delay
exponent n|a person who supports or is skilled in something|She is a famous {exponent} of Kathak.|advocate,practitioner
extort v|to get something by force or threats|The gang {extorted} money from shopkeepers.|blackmail,squeeze
extravagant a|spending or costing too much money|They threw an {extravagant} party with fireworks.|lavish,wasteful|frugal
exuberant a|full of energy, excitement and cheerfulness|The {exuberant} fans danced in the streets.|lively,ebullient|subdued
fabricate v|to invent something false in order to deceive|He {fabricated} a story about being robbed.|invent,make up
fallacy n|a mistaken belief based on unsound reasoning|It is a {fallacy} that money always brings happiness.|myth,misconception|truth
falter v|to lose strength or confidence; to hesitate|Her voice {faltered} as she read the sad letter.|waver,stumble
fanciful a|imaginative but not realistic|Her plans for the business were rather {fanciful}.|imaginary,unrealistic|realistic
feign v|to pretend to have a feeling or condition|She {feigned} illness to avoid the test.|pretend,fake
ferocious a|very fierce and violent|A {ferocious} storm hit the coast.|fierce,savage|gentle
fervent a|showing strong, sincere feeling|She is a {fervent} believer in equal rights.|passionate,ardent|indifferent
fervour n|intense and passionate feeling|The fans sang with great {fervour}.|passion,zeal|apathy
fidget v|to keep moving restlessly|The bored children {fidgeted} in their seats.|squirm,wriggle
figurative a|using words in a non-literal, imaginative way|"Drowning in work" is a {figurative} expression.|metaphorical|literal
finesse n|great skill and delicacy|She handled the difficult client with {finesse}.|skill,tact
flagrant a|very obvious and shocking|It was a {flagrant} breach of the rules.|blatant,glaring|subtle
flamboyant a|confident, colourful and showy|The {flamboyant} singer wore a gold jacket.|showy,flashy|modest
flatly r|in a firm, definite way|He {flatly} refused to apologize.|firmly,completely
flaunt v|to show off something in a way that annoys others|He {flaunted} his new watch at every meeting.|show off,parade|hide
fledgling a|new and inexperienced|The {fledgling} company has only ten employees.|budding,new|established
fleeting a|lasting for a very short time|I caught a {fleeting} glimpse of the deer.|brief,momentary|lasting
flimsy a|thin and easily broken; weak and unconvincing|He gave a {flimsy} excuse for being late.|fragile,weak|sturdy
flinch v|to make a quick movement from pain or fear|She didn't {flinch} when the nurse gave her the injection.|wince,recoil
fluctuate v|to change often, up and down|Vegetable prices {fluctuate} with the seasons.|vary,swing
forlorn a|sad and lonely|A {forlorn} puppy sat outside the shop in the rain.|miserable,abandoned|cheerful
forsake v|to abandon someone or something|He would never {forsake} his old friends.|abandon,desert|keep
fortify v|to make a place stronger against attack; to strengthen|The city walls were {fortified}.|strengthen,reinforce|weaken
fortitude n|courage in pain or difficulty|She faced her illness with great {fortitude}.|courage,endurance|cowardice
fragrant a|having a pleasant smell|The garden was full of {fragrant} jasmine.|aromatic,perfumed|smelly
frantically r|in a wild, desperate hurry|She searched {frantically} for her keys.|desperately,wildly|calmly
fraught a|full of something unpleasant; anxious|The journey was {fraught} with danger.|filled,tense
frivolous a|not serious or sensible|Don't waste money on {frivolous} things.|silly,trivial|serious
frolic v|to play happily and energetically|The puppies {frolicked} in the garden.|romp,play
frugal a|careful not to spend or waste money|My {frugal} grandmother reuses every plastic bag.|thrifty,economical|wasteful
fruitful a|producing good results|It was a {fruitful} meeting, and we agreed on everything.|productive,useful|fruitless
fruition n|the point where a plan is achieved|After years of work, her dream came to {fruition}.|fulfilment,realization
fruitless a|producing no useful results|After a {fruitless} search, we gave up.|useless,futile|fruitful
frustrate v|to make someone annoyed because they cannot do something|The slow internet {frustrated} her.|annoy,thwart|satisfy
gaffe n|an embarrassing mistake in a social situation|Calling the bride by the wrong name was a terrible {gaffe}.|blunder,faux pas
gaiety n|being cheerful and lively|The town was full of {gaiety} during the festival.|merriment,cheerfulness|gloom
gallant a|brave and noble; polite and attentive to women|The {gallant} soldier carried his wounded friend to safety.|brave,chivalrous|cowardly
gamut n|the complete range of something|Her songs cover the whole {gamut} of emotions.|range,spectrum
garish a|too bright and showy|The hotel had {garish} pink and orange walls.|gaudy,loud|subdued
gaudy a|too bright and colourful, in a cheap way|He wore a {gaudy} shirt to the funeral.|garish,flashy|tasteful
gaunt a|very thin, especially from illness or hunger|He looked {gaunt} after weeks in hospital.|haggard,emaciated|plump
genial a|friendly and cheerful|Our {genial} host welcomed us warmly.|friendly,affable|unfriendly
ghastly a|extremely bad or frightening|There was a {ghastly} accident on the highway.|horrible,dreadful|pleasant
gibberish n|talk or writing that makes no sense|The baby's babble sounded like {gibberish}.|nonsense,drivel|sense
gimmick n|a trick to attract attention, often with little value|The free gift was just a sales {gimmick}.|ploy,stunt
gleam v|to shine softly|The polished floor {gleamed} in the morning sun.|shine,glint
glean v|to collect information gradually and with effort|We {gleaned} some useful tips from the old guidebook.|gather,collect
glib a|speaking easily but without thought or sincerity|He gave a {glib} answer to a serious question.|slick,superficial|sincere
glimmer n|a faint, wavering light; a small sign|There is still a {glimmer} of hope.|flicker,trace
gloat v|to show pleasure at your own success or someone else's failure|He {gloated} about beating his brother at chess.|crow,boast
glum a|sad and quiet|He looked {glum} after losing the match.|gloomy,downcast|cheerful
glut n|too much of something|There is a {glut} of tomatoes in the market.|surplus,excess|shortage
gnaw v|to bite at something repeatedly; to trouble someone constantly|The dog {gnawed} on an old bone.|chew,nibble
goad v|to provoke someone into doing something|His friends {goaded} him into jumping into the lake.|provoke,prod
grandeur n|great beauty and impressive size|We were amazed by the {grandeur} of the fort.|splendour,magnificence
grandiose a|too big or ambitious to be practical|He had {grandiose} plans to build a theme park.|ambitious,pretentious|modest
grapple v|to struggle with a person or a problem|The city is {grappling} with water shortages.|struggle,wrestle
grievance n|a complaint about unfair treatment|Workers raised their {grievances} with the management.|complaint,grudge
grievous a|very serious and causing suffering|He suffered a {grievous} injury.|severe,grave|minor
grisly a|horrible and shocking, involving death|The police found a {grisly} scene.|gruesome,ghastly
grotesque a|strange and ugly in a shocking way|The temple wall had {grotesque} carvings of demons.|monstrous,hideous|beautiful
gruesome a|horrible and shocking|The film's ending was {gruesome}.|grisly,horrific|pleasant
gruff a|rough and unfriendly in voice or manner|The {gruff} old guard turned out to be very kind.|brusque,curt|gentle
grumble v|to complain in a bad-tempered way|He {grumbled} about the cold food.|complain,moan
guile n|clever but dishonest behaviour|The fox used {guile} to steal the cheese.|cunning,craftiness|honesty
gullible a|too easily believing what people say|The {gullible} tourist paid ten times the real price.|naive,credulous|sceptical
gush v|to flow out quickly in large amounts; to praise too much|Water {gushed} from the broken pipe.|pour,stream|trickle
habitual a|done regularly or as a habit|He is a {habitual} late-comer.|usual,regular|occasional
haggard a|looking tired and unwell|After three nights without sleep, she looked {haggard}.|gaunt,drawn|fresh
haggle v|to argue about the price of something|She {haggled} with the shopkeeper over the price of the shawl.|bargain,negotiate
halcyon a|happy and peaceful (of times in the past)|She remembers the {halcyon} days of her childhood.|idyllic,golden
hallowed a|holy; greatly respected|They walked onto the {hallowed} turf of Lord's.|sacred,revered
hapless a|unlucky and often in trouble|The {hapless} tourist lost his bag twice in one day.|unlucky,unfortunate|lucky
harbinger n|a sign that something is coming|The first rain is a {harbinger} of the monsoon.|herald,omen
harrowing a|very upsetting and frightening|The survivors told {harrowing} stories of the flood.|distressing,traumatic
hasten v|to make something happen sooner; to hurry|The rain {hastened} the end of the match.|hurry,speed up|delay
haughty a|proud and unfriendly, as if better than others|The {haughty} actress ignored her fans.|arrogant,snobbish|humble
headway n|progress|The police made little {headway} in the case.|progress,advance
hegemony n|control by one group or country over others|The empire's {hegemony} lasted for centuries.|dominance,supremacy
heyday n|the time of greatest success|In its {heyday}, the cinema hall was always full.|prime,peak
hilarity n|loud laughter and amusement|The clown's act caused great {hilarity}.|merriment,mirth|gloom
hindsight n|understanding a situation only after it has happened|In {hindsight}, we should have left earlier.|retrospect
homogeneous a|made of parts that are all the same|The town's population is not {homogeneous}.|uniform,alike|diverse
horrendous a|extremely unpleasant or bad|The traffic jam was {horrendous}.|dreadful,horrific|pleasant
hubris n|too much pride or self-confidence|His {hubris} led him to ignore all advice.|arrogance,conceit|humility
humiliate v|to make someone feel ashamed and foolish|He {humiliated} the junior staff in front of everyone.|embarrass,shame
hyperbole n|deliberate exaggeration for effect|"I've told you a million times" is {hyperbole}.|exaggeration,overstatement|understatement
hypocrite n|a person who says one thing but does another|He's a {hypocrite} who preaches honesty but cheats at cards.|fraud,pretender
hypothetical a|based on possible ideas rather than facts|Let's take a {hypothetical} example.|theoretical,imaginary|real
hysterical a|uncontrollably emotional; extremely funny|The crowd went {hysterical} when the band came on stage.|frenzied,wild|calm
idealistic a|believing in perfect standards, often unrealistically|He was young and {idealistic} and wanted to change the world.|visionary,utopian|pragmatic
idiom n|a phrase whose meaning differs from its words|"Break a leg" is an {idiom} that means good luck.|expression,saying
idyllic a|extremely happy, peaceful and beautiful|They spent an {idyllic} week on a quiet island.|perfect,heavenly|unpleasant
illuminate v|to light up; to make clear|Thousands of lamps {illuminated} the temple.|light,brighten|darken
illusory a|not real, though seeming real|The safety of the old bridge is {illusory}.|false,deceptive|real
illustrious a|famous and admired for past achievements|She comes from an {illustrious} family of musicians.|distinguished,eminent|obscure
imbue v|to fill someone or something with a feeling or quality|Her speech was {imbued} with hope.|fill,infuse
immaculate a|perfectly clean and tidy; without mistakes|Her kitchen is always {immaculate}.|spotless,flawless|dirty
impair v|to damage or weaken something|Loud music can {impair} your hearing.|damage,weaken|improve
impartial a|treating all sides equally; fair|The judge must stay {impartial}.|neutral,unbiased|biased
impasse n|a situation where no progress is possible|The talks reached an {impasse}.|deadlock,stalemate|breakthrough
impeach v|to formally charge a public official with a serious crime|The parliament voted to {impeach} the president.|charge,accuse
impeccable a|without any faults; perfect|She speaks {impeccable} English.|flawless,perfect|flawed
impediment n|something that delays or stops progress|Lack of money is the main {impediment} to the plan.|obstacle,barrier
implore v|to beg someone desperately|She {implored} him not to leave.|beg,entreat
impostor n|a person who pretends to be someone else|The so-called doctor turned out to be an {impostor}.|fraud,fake
impoverished a|very poor|The charity helps {impoverished} families.|poor,needy|wealthy
impractical a|not sensible or realistic|White carpets are {impractical} in a house with kids.|unrealistic,unworkable|practical
impromptu a|done without planning|The band gave an {impromptu} concert in the street.|unrehearsed,spontaneous|planned
improvise v|to make or do something without preparation|When the mic failed, she {improvised} a song.|ad-lib,extemporize
impulsive a|acting suddenly without thinking|He made an {impulsive} decision to buy a car.|rash,hasty|cautious
impunity n|freedom from punishment|The gang acted with {impunity}.|immunity,exemption|liability
inaccessible a|impossible or very hard to reach|The village is {inaccessible} during the monsoon.|unreachable,remote|accessible
inadvertently r|without meaning to|I {inadvertently} sent the email to the wrong person.|accidentally,unintentionally|deliberately
inane a|silly and meaningless|They talked {inane} nonsense for an hour.|silly,foolish|sensible
incessant a|never stopping|The {incessant} rain flooded the streets.|constant,endless|occasional
incidentally r|used to add an extra point to what you are saying|{Incidentally}, have you seen my umbrella?|by the way
incisive a|clear, sharp and direct|She gave an {incisive} analysis of the problem.|sharp,penetrating|vague
inclination n|a natural tendency or wish to do something|I have no {inclination} to go out in this heat.|tendency,desire|aversion
incoherent a|unclear and hard to understand|He was {incoherent} with rage.|confused,unintelligible|coherent
incompetent a|lacking the skill to do something well|The {incompetent} mechanic made the car worse.|inept,unskilled|competent
indefinitely r|for a period with no fixed end|The match was postponed {indefinitely}.|endlessly
indict v|to formally accuse someone of a serious crime|He was {indicted} for fraud.|charge,accuse
indifferent a|not interested or concerned|He seemed {indifferent} to the result.|uninterested,apathetic|concerned
indulgent a|allowing someone too many pleasures|His {indulgent} grandparents bought him everything.|lenient,permissive|strict
infallible a|never wrong|No doctor is {infallible}.|perfect,unerring|fallible
infest v|to be present in large numbers, causing harm|Rats {infested} the old warehouse.|overrun,plague
infiltrate v|to enter a group or place secretly|The spy {infiltrated} the enemy's headquarters.|penetrate,sneak into
infringe v|to break a law or limit someone's rights|Copying the film {infringes} copyright laws.|violate,breach|obey
ingenious a|very clever and original|She found an {ingenious} way to save water.|clever,inventive|unimaginative
ingenuity n|cleverness in solving problems|The village solved its water problem with great {ingenuity}.|inventiveness,creativity
ingrained a|firmly fixed and hard to change|Some prejudices are deeply {ingrained}.|deep-rooted,entrenched
inkling n|a slight idea or suspicion|I had no {inkling} that she was leaving.|hint,suspicion
innocuous a|harmless and not likely to offend|It was an {innocuous} question, but he got angry.|harmless,inoffensive|harmful
innovate v|to introduce new ideas or methods|Companies must {innovate} to survive.|modernize,invent
innuendo n|an indirect remark, often suggesting something bad|The article was full of {innuendo} about the actor.|insinuation,hint
insatiable a|impossible to satisfy|He has an {insatiable} appetite for sweets.|unquenchable,greedy
insidious a|spreading harm gradually and secretly|Stress can have an {insidious} effect on health.|stealthy,sinister
insipid a|without flavour or interest|The hospital food was {insipid}.|bland,dull|tasty
insular a|narrow-minded and uninterested in other ideas|The village was {insular} and wary of strangers.|narrow-minded,parochial|cosmopolitan
insurgent n|a person who fights against a government|The army fought {insurgents} in the hills.|rebel,guerrilla
intangible a|unable to be touched; hard to describe|Trust is {intangible} but valuable.|abstract,elusive|tangible
intermittent a|stopping and starting again|There will be {intermittent} showers today.|sporadic,occasional|continuous
intimidate v|to frighten someone into doing what you want|The bully tried to {intimidate} the younger boys.|frighten,threaten
intolerable a|too bad to be endured|The heat was {intolerable}.|unbearable,insufferable|bearable
intolerant a|unwilling to accept views or behaviour different from yours|He is {intolerant} of other people's opinions.|narrow-minded,bigoted|tolerant
intrepid a|very brave and adventurous|The {intrepid} explorers crossed the glacier.|fearless,daring|timid
introvert n|a quiet person who prefers to be alone|As an {introvert}, she enjoys quiet evenings at home.|loner|extrovert
invaluable a|extremely useful|Your advice has been {invaluable}.|priceless,precious|worthless
invariably r|always; every time|She {invariably} arrives ten minutes early.|always,consistently|rarely
invincible a|too strong to be defeated|The team seemed {invincible} that season.|unbeatable,invulnerable|vulnerable
irate a|very angry|An {irate} customer shouted at the cashier.|furious,angry|calm
irk v|to annoy someone|It {irks} me when people talk in the cinema.|annoy,irritate|please
irrational a|not based on reason or logic|She has an {irrational} fear of buttons.|illogical,unreasonable|rational
irresistible a|too attractive or strong to resist|The smell of fresh jalebis was {irresistible}.|tempting,overwhelming
irritable a|easily annoyed|He gets {irritable} when he's hungry.|grumpy,cranky|easygoing
itinerary n|a planned route or schedule for a journey|Our {itinerary} includes Jaipur, Udaipur and Jodhpur.|schedule,route
jaded a|tired and bored after having too much of something|After ten years in the job, she felt {jaded}.|weary,bored|fresh
jeopardize v|to put something in danger|Missing practice could {jeopardize} your place in the team.|endanger,risk|protect
jittery a|nervous and anxious|She felt {jittery} before the interview.|nervous,jumpy|calm
jovial a|cheerful and friendly|The {jovial} shopkeeper always gave the kids sweets.|jolly,genial|morose
jumble n|an untidy mixture of things|The drawer was a {jumble} of old wires.|muddle,mess|order
juncture n|a particular point in time or events|At this {juncture}, we need to decide.|point,stage
kindred a|similar in nature or character|She met a {kindred} spirit at the art class.|similar,like-minded|alien
kinship n|a feeling of being close to someone|She felt a {kinship} with the other refugees.|bond,affinity
knowledgeable a|knowing a lot about something|Our guide was very {knowledgeable} about history.|informed,learned|ignorant
labyrinth n|a complicated network of paths where it is easy to get lost|The old city is a {labyrinth} of narrow lanes.|maze,warren
laud v|to praise highly|Critics {lauded} the film's music.|praise,acclaim|criticize
lavishly r|in a rich, generous or extravagant way|The hall was {lavishly} decorated.|extravagantly,richly|sparingly
leeway n|freedom to act or make changes|Teachers have some {leeway} in what they teach.|freedom,latitude
legible a|clear enough to read|Please write in {legible} handwriting.|readable,clear|illegible
lenient a|not as strict as expected|The judge was {lenient} with the young offender.|merciful,tolerant|strict
levity n|humour at a serious moment|His joke added some {levity} to the tense meeting.|humour,frivolity|seriousness
likeness n|similarity in appearance|There is a strong {likeness} between the two sisters.|resemblance,similarity|difference
literate a|able to read and write|The village is now almost fully {literate}.|educated,lettered|illiterate
lithe a|thin, supple and graceful|The {lithe} dancer moved across the stage.|supple,agile|stiff
loath a|unwilling to do something|He was {loath} to admit he was wrong.|reluctant,unwilling|eager
loathe v|to hate something very much|I {loathe} the smell of cigarettes.|detest,abhor|love
lopsided a|with one side lower or bigger than the other|The cake came out {lopsided}.|uneven,crooked|even
ludicrous a|so silly that it is laughable|The idea of a talking dog is {ludicrous}.|absurd,ridiculous|sensible
luminous a|shining or glowing, especially in the dark|The watch has {luminous} hands.|glowing,radiant|dark
lunacy n|extreme foolishness|It would be {lunacy} to drive in this storm.|madness,folly|sense
lurch v|to move suddenly and unsteadily|The bus {lurched} forward.|jerk,stagger
lurid a|shocking and full of unpleasant details; very bright|The newspaper printed {lurid} details of the crime.|sensational,graphic
macabre a|frightening because connected with death|The film has a {macabre} sense of humour.|gruesome,grim
magnate n|a wealthy and powerful businessperson|The steel {magnate} donated a new hospital.|tycoon,mogul
maim v|to injure someone so badly that part of the body is damaged permanently|The explosion {maimed} several workers.|cripple,mutilate
malady n|a disease or serious problem|Corruption is a {malady} in many institutions.|illness,ailment
malaise n|a general feeling of unease or illness|There is a {malaise} in the economy.|unease,discontent
malfunction v|to fail to work properly|The traffic lights {malfunctioned} during the storm.|break down,fail
malign v|to say unpleasant and untrue things about someone|The press {maligned} the coach unfairly.|slander,defame|praise
manoeuvre n|a skilful movement or plan|The pilot made a clever {manoeuvre} to avoid the storm.|move,tactic
masquerade v|to pretend to be someone or something else|The thief {masqueraded} as a delivery man.|pose,pretend
mastermind n|the person who plans a complex scheme|Police arrested the {mastermind} behind the robbery.|planner,architect
maverick n|an independent person who doesn't follow the usual rules|She is a {maverick} who does things her own way.|nonconformist,rebel|conformist
meagre a|very small in amount|They lived on a {meagre} income.|scanty,paltry|plentiful
meander v|to follow a winding course; to wander|The river {meanders} through the green valley.|wind,wander
meddle v|to interfere in other people's affairs|Please don't {meddle} in my personal life.|interfere,pry
mediate v|to help two sides reach an agreement|A retired judge {mediated} between the workers and the owners.|arbitrate,negotiate
melancholy n|a deep, long-lasting sadness|A feeling of {melancholy} came over him as the sun set.|sadness,gloom|joy
memento n|an object kept to remember someone or something|She kept the ticket as a {memento} of the concert.|souvenir,keepsake
menial a|boring and needing little skill|He did {menial} jobs to pay for college.|lowly,humble
mercenary a|interested only in making money|His motives were purely {mercenary}.|greedy,venal|altruistic
merciful a|showing kindness and forgiveness|The judge was {merciful} and gave a light sentence.|lenient,compassionate|cruel
methodical a|done carefully and in order|She is very {methodical} in her work.|systematic,orderly|haphazard
meticulous a|giving great care and attention to every small detail|The {meticulous} accountant checked every figure twice.|thorough,painstaking|careless
minuscule a|extremely small|The insect was {minuscule}.|tiny,minute|huge
mire n|deep mud; a difficult situation|The country sank deeper into a {mire} of debt.|swamp,mess
mirth n|laughter and happiness|The joke caused much {mirth} among the guests.|merriment,glee|sadness
mischievous a|enjoying playful trouble|The {mischievous} monkey stole my sunglasses.|naughty,playful|well-behaved
miser n|a person who hates spending money|The old {miser} counted his coins every night.|skinflint,scrooge|spendthrift
mishap n|a small accident or piece of bad luck|Apart from a small {mishap} with the cake, the party went well.|accident,setback
mobilize v|to organize people or resources for action|The village {mobilized} to fight the flood.|marshal,rally|disband
modicum n|a small amount of something good|Show a {modicum} of respect for your elders.|bit,shred
momentous a|very important and having great effects|Independence Day marks a {momentous} event in history.|historic,significant|trivial
motley a|made of many different, unsuitable types|A {motley} crew of volunteers turned up.|assorted,mixed|uniform
muddle n|a state of confusion or disorder|My papers are in a complete {muddle}.|mess,confusion|order
mumble v|to speak quietly and unclearly|He {mumbled} an apology and left.|mutter,murmur|enunciate
murmur v|to speak very quietly|She {murmured} a prayer before the exam.|whisper,mutter|shout
nadir n|the lowest point|The loss was the {nadir} of his career.|bottom,low point|zenith
narcissist n|a person who is too interested in themselves|The {narcissist} posted a selfie every hour.|egotist,egoist
narrate v|to tell a story or describe events|The film is {narrated} by an old man looking back on his life.|tell,recount
nascent a|just beginning to exist or develop|India's {nascent} space industry is growing fast.|budding,emerging|mature
nebulous a|vague and unclear|His plans for the future are still {nebulous}.|vague,hazy|clear
nefarious a|wicked and criminal|The villain had {nefarious} plans.|evil,villainous|good
negate v|to cancel the effect of something|The late goal {negated} all their hard work.|cancel,nullify|confirm
negligent a|failing to take proper care|The {negligent} driver was fined.|careless,irresponsible|careful
negligible a|so small it is not important|The difference in price is {negligible}.|trivial,insignificant|significant
nepotism n|giving jobs or favours to your relatives|The minister was accused of {nepotism} after hiring his nephew.|favouritism,bias|fairness
nimble a|quick and light in movement|The {nimble} goat climbed the rocky cliff.|agile,quick|clumsy
nocturnal a|active at night|Owls are {nocturnal} birds.|nightly|diurnal
nostalgic a|fondly remembering the past|Old songs make my father {nostalgic}.|wistful,sentimental
notoriety n|fame for something bad|He gained {notoriety} for his rude remarks.|infamy,disrepute
notoriously r|in a way that is famous for something bad|The road is {notoriously} dangerous.|infamously
nourish v|to give food needed for growth; to keep a feeling alive|Rain {nourishes} the crops.|feed,sustain|starve
noxious a|harmful or poisonous|The factory released {noxious} fumes.|toxic,poisonous|harmless
nuance n|a very small difference in meaning or feeling|A good translator catches every {nuance}.|subtlety,shade
nullify v|to make something have no effect|The court {nullified} the contract.|cancel,void|validate
nutritious a|full of things that are good for your health|Dal and rice make a {nutritious} meal.|nourishing,healthy|unhealthy
obedient a|willing to do what you are told|The {obedient} dog sat as soon as it was told.|compliant,dutiful|disobedient
obligatory a|required by a rule or law|Attendance at the meeting is {obligatory}.|compulsory,mandatory|optional
oblige v|to force someone to do something; to do someone a favour|The rain {obliged} us to stay indoors.|compel,require
oblique a|not direct; slanting|She made an {oblique} reference to his past.|indirect,sidelong|direct
oblivion n|the state of being forgotten or unconscious|The old film faded into {oblivion}.|obscurity,nothingness|fame
oblivious a|not aware of what is happening around you|He was {oblivious} to the danger.|unaware,unconscious|aware
obnoxious a|extremely unpleasant and annoying|The {obnoxious} man kept kicking my seat.|offensive,odious|pleasant
observant a|quick to notice things|An {observant} passenger spotted the smoke.|alert,watchful|unobservant
obsess v|to fill someone's mind all the time|He is {obsessed} with cricket statistics.|preoccupy,consume
obstruct v|to block a road or path; to prevent progress|A fallen tree {obstructed} the road.|block,hinder|clear
obtuse a|slow to understand|Is he being {obtuse}, or does he really not get it?|dense,stupid|sharp
odious a|extremely unpleasant|Cheating the poor is an {odious} crime.|hateful,repulsive|pleasant
offhand a|casual and not thoughtful; rude|She made an {offhand} remark about his clothes.|casual,curt|thoughtful
offshoot n|something that develops from something else|The new company is an {offshoot} of a large firm.|branch,spin-off
onerous a|difficult and needing much effort|The new job brought {onerous} responsibilities.|burdensome,heavy|easy
onslaught n|a fierce attack|The team withstood an {onslaught} from the opposition.|attack,assault
oppress v|to treat people cruelly and unfairly|The dictator {oppressed} his own people.|persecute,suppress|liberate
opulent a|showing great wealth; luxurious|The maharaja lived in an {opulent} palace.|lavish,luxurious|plain
orator n|a skilled public speaker|He was a gifted {orator} who could move crowds.|speaker,public speaker
outburst n|a sudden strong expression of emotion|His angry {outburst} shocked everyone.|explosion,eruption
outcast n|a person rejected by society|After the scandal, he was treated as an {outcast}.|pariah,exile
outlandish a|very strange and unusual|She wore an {outlandish} hat to the party.|bizarre,weird|ordinary
outspoken a|saying exactly what you think|She is an {outspoken} critic of the plan.|frank,forthright|reserved
outweigh v|to be greater or more important than something|The benefits {outweigh} the risks.|exceed,surpass
overtly r|openly and obviously|He was {overtly} hostile to the plan.|openly,plainly|covertly
overwhelm v|to defeat completely; to affect very strongly|She was {overwhelmed} by the kindness of strangers.|overpower,swamp
pacifist n|a person who believes war and violence are wrong|As a {pacifist}, he refused to join the army.|peace-lover|warmonger
pacify v|to calm someone who is angry or upset|The mother tried to {pacify} her crying baby.|calm,soothe|enrage
palatable a|pleasant to taste; acceptable|The medicine was made more {palatable} with honey.|tasty,acceptable|unpalatable
palpable a|so strong it can almost be touched or felt|The tension in the room was {palpable}.|tangible,obvious|intangible
paltry a|very small and not worth much|They offered a {paltry} sum for the old car.|meagre,trifling|substantial
pamper v|to treat someone with too much care and comfort|She {pampered} herself with a day at the spa.|indulge,spoil|neglect
panacea n|a solution for all problems|Money is not a {panacea} for every problem.|cure-all,remedy
panache n|confident style|She played the difficult piece with {panache}.|flair,style
pander v|to give people what they want, even if it is bad|The newspaper {panders} to its readers' love of gossip.|indulge,cater
parable n|a simple story that teaches a moral lesson|The teacher told a {parable} about honesty.|fable,allegory
paragon n|a perfect example of a quality|She is a {paragon} of patience.|model,epitome
paraphrase v|to express someone's words in a different way|Can you {paraphrase} the poem in simple English?|reword,rephrase
pariah n|a person who is rejected by society|After the scandal, he became a {pariah}.|outcast,exile
patriarch n|the male head of a family or group|The family {patriarch} made all the decisions.|elder,head
peerless a|better than all others|She gave a {peerless} performance.|incomparable,unmatched|ordinary
penance n|an act done to show you are sorry for a sin|He fasted as a {penance}.|atonement,amends
penchant n|a strong liking for something|She has a {penchant} for spicy food.|fondness,liking|dislike
pensive a|deep in serious thought|She sat by the window in a {pensive} mood.|thoughtful,reflective
perceptive a|quick to notice and understand things|She made a {perceptive} comment about the novel.|insightful,observant|obtuse
perpetually r|all the time; endlessly|He seems {perpetually} tired.|constantly,always
perpetuate v|to make something continue, especially something bad|Such films {perpetuate} old stereotypes.|maintain,prolong|end
perseverance n|continued effort despite difficulties|Success needs {perseverance}.|persistence,tenacity
persevere v|to keep trying despite difficulties|If you {persevere}, you will succeed.|persist,carry on|give up
pertinent a|relevant to the matter being discussed|She asked some {pertinent} questions.|relevant,applicable|irrelevant
peruse v|to read carefully|She {perused} the menu before ordering.|examine,scrutinize
pervasive a|spreading widely through every part|The smell of smoke was {pervasive}.|widespread,prevalent|limited
perverse a|deliberately unreasonable|He takes a {perverse} pleasure in annoying people.|contrary,wayward|reasonable
pilgrimage n|a journey to a holy place|Every year, they make a {pilgrimage} to Varanasi.|journey,trip
pillage v|to steal from a place using violence, especially in war|Invaders {pillaged} the town.|loot,plunder
pithy a|short but full of meaning|He gave a {pithy} summary of the debate.|concise,succinct|wordy
placate v|to make someone less angry|The airline offered vouchers to {placate} passengers.|pacify,appease|provoke
placid a|calm and not easily upset|The lake was {placid} in the early morning.|calm,tranquil|agitated
plethora n|a very large amount, often too much|There is a {plethora} of apps to choose from.|excess,abundance|dearth
pliable a|easily bent; easily influenced|Young minds are {pliable}.|flexible,supple|rigid
plummet v|to fall suddenly and steeply|Prices {plummeted} after the harvest.|plunge,drop|soar
plunder v|to steal goods by force|Invaders {plundered} the city.|loot,pillage
poignant a|causing a sharp feeling of sadness|It was a {poignant} moment when he said goodbye.|moving,touching
pompous a|too serious and full of self-importance|The {pompous} official kept us waiting for an hour.|self-important,arrogant|modest
populace n|the people living in a country or area|The {populace} welcomed the new leader.|population,public
posterity n|all future generations of people|The letters were preserved for {posterity}.|future generations|ancestors
precarious a|not safe or steady; likely to fall|The ladder stood in a {precarious} position.|unstable,risky|secure
preclude v|to prevent something from happening|His injury {precludes} him from playing.|prevent,rule out|allow
predatory a|living by killing other animals; exploiting others|The bank was accused of {predatory} lending.|exploitative,rapacious
predicament n|a difficult or unpleasant situation|Losing his passport put him in a real {predicament}.|dilemma,plight
predominant a|most common or strongest|Blue is the {predominant} colour in the painting.|main,dominant|minor
preoccupied a|thinking so much about something that you ignore other things|He was {preoccupied} with his exams.|absorbed,distracted
preside v|to be in charge of a meeting or event|The chief guest {presided} over the ceremony.|chair,lead
pretentious a|trying to seem more important or clever than you are|The restaurant's menu was full of {pretentious} words.|showy,affected|modest
pristine a|in perfect condition; unspoiled|The beach was {pristine}, with no litter at all.|spotless,unspoiled|dirty
proclaim v|to announce publicly|The king {proclaimed} a holiday.|declare,announce
procure v|to obtain something with effort|She managed to {procure} two tickets for the final.|obtain,acquire
prodigal a|spending money freely and wastefully|The {prodigal} son wasted his inheritance.|wasteful,extravagant|thrifty
profane a|showing disrespect for religion; vulgar|He was scolded for using {profane} language.|irreverent,obscene|sacred
proficient a|skilled and experienced|She is {proficient} in three languages.|skilled,competent|unskilled
profoundly r|very deeply|She was {profoundly} moved by the film.|deeply,greatly|slightly
profusely r|in large amounts|He apologized {profusely}.|lavishly,abundantly
progeny n|children or descendants|The old king's {progeny} ruled for centuries.|offspring,descendants|ancestors
prologue n|an introduction to a play, book or event|The poem serves as a {prologue} to the novel.|preface,introduction|epilogue
prolong v|to make something last longer|They {prolonged} their stay by a week.|extend,lengthen|shorten
propensity n|a natural tendency to behave in a particular way|He has a {propensity} to exaggerate.|tendency,inclination
prophetic a|correctly predicting the future|His warnings proved {prophetic}.|prescient,predictive
proponent n|a person who supports an idea|She is a leading {proponent} of solar energy.|supporter,advocate|opponent
protagonist n|the main character in a story|The novel's {protagonist} is a young girl from Kerala.|hero,lead|antagonist
provocative a|intended to cause a strong reaction|The minister made a {provocative} remark.|inflammatory,controversial|soothing
pseudonym n|a false name used by a writer|She writes under a {pseudonym}.|pen name,alias
punctual a|arriving exactly on time|The trains in Japan are always {punctual}.|on time,prompt|late
pundit n|an expert who gives opinions in public|Cricket {pundits} predicted an easy win.|expert,commentator
pungent a|having a strong, sharp smell or taste|The {pungent} smell of garlic filled the kitchen.|sharp,strong|mild
puny a|small and weak|The {puny} kitten grew into a big cat.|weak,feeble|strong
purport v|to claim to be or do something, perhaps falsely|The letter {purports} to be from the bank.|claim,profess
quagmire n|soft, wet ground; a difficult situation|The negotiations became a legal {quagmire}.|bog,predicament
queasy a|feeling sick in the stomach|The boat ride made me {queasy}.|nauseous,sick
quench v|to satisfy thirst; to put out a fire|Nothing {quenches} thirst like cold water.|satisfy,extinguish
quibble v|to argue about small, unimportant things|Let's not {quibble} over a few rupees.|nit-pick,cavil
quip n|a quick, clever remark|He answered with a witty {quip}.|joke,wisecrack
quiver v|to tremble slightly|Her lip {quivered} as she spoke.|tremble,shake
rabble n|a noisy, disorderly crowd|A {rabble} gathered outside the gates.|mob,crowd
rapport n|a friendly relationship with good understanding|The teacher has a great {rapport} with her students.|bond,understanding
ratify v|to officially approve an agreement|The countries {ratified} the treaty.|approve,confirm|reject
raucous a|loud and harsh|The {raucous} crowd cheered every six.|noisy,rowdy|quiet
ravage v|to cause severe damage|The forest was {ravaged} by fire.|devastate,destroy
ravenous a|extremely hungry|After the trek, the boys were {ravenous}.|starving,famished|full
raze v|to completely destroy a building or town|The old fort was {razed} to make way for a mall.|demolish,flatten|build
rebellious a|refusing to obey rules|She was a {rebellious} teenager.|defiant,unruly|obedient
rebuke v|to criticize someone sharply|The manager {rebuked} him for being rude to a customer.|reprimand,scold|praise
recede v|to move back or away; to become smaller|The flood waters slowly {receded}.|retreat,subside|advance
receptive a|willing to listen to new ideas|The manager was {receptive} to our suggestions.|open,responsive|closed
recklessly r|without caring about danger|He drove {recklessly} through the market.|carelessly,rashly|carefully
recluse n|a person who lives alone and avoids others|The old writer became a {recluse}.|hermit,loner
recourse n|a source of help in a difficult situation|Our only {recourse} was to call the police.|option,remedy
rectify v|to correct something that is wrong|The bank promised to {rectify} the error.|correct,fix
recur v|to happen again|The pain {recurred} after a week.|return,repeat
redress v|to correct something unfair|The new law aims to {redress} old injustices.|remedy,rectify
refinement n|elegance and good manners; an improvement|She brought {refinement} to the old house.|sophistication,improvement|crudeness
regress v|to return to a worse or earlier state|His health {regressed} after he stopped the medicine.|revert,relapse|progress
rehearse v|to practise a performance before giving it|The cast {rehearsed} the play every evening.|practise,prepare
reiterate v|to say something again for emphasis|The coach {reiterated} the need for discipline.|repeat,restate
relentless a|never stopping or becoming less intense|The {relentless} rain lasted all week.|unceasing,persistent|intermittent
relinquish v|to give up something unwillingly|He refused to {relinquish} control of the company.|surrender,give up|retain
reluctantly r|unwillingly|She {reluctantly} agreed to stay.|unwillingly,grudgingly|willingly
remiss a|careless about your duty|It was {remiss} of me not to call you.|negligent,careless|careful
remuneration n|payment for work|The job offers good {remuneration}.|pay,salary
rendezvous n|a meeting at an agreed time and place|They arranged a {rendezvous} at the cafe.|meeting,appointment
renegade n|a person who abandons a group or belief|The {renegade} soldiers joined the rebels.|traitor,deserter|loyalist
renounce v|to give up a claim, belief or right formally|He {renounced} his title to marry the woman he loved.|give up,abandon|claim
renovate v|to repair and improve an old building|They {renovated} the old haveli into a hotel.|refurbish,restore
repertoire n|all the songs or plays someone can perform|The singer has a huge {repertoire} of ghazals.|range,collection
replenish v|to fill something up again|We stopped to {replenish} our water bottles.|refill,restock|deplete
replete a|full of something|The book is {replete} with useful tips.|full,packed|empty
repress v|to control or hold back a feeling|She {repressed} her anger.|suppress,stifle|express
reprieve n|a cancellation or delay of punishment|The prisoner was granted a {reprieve}.|pardon,respite
reprimand v|to scold someone officially|The officer was {reprimanded} for his conduct.|rebuke,admonish|praise
reprisal n|an act of revenge|They feared {reprisals} if they complained.|retaliation,revenge
reproach v|to criticize someone, showing disappointment|She {reproached} him for forgetting her birthday.|reprove,admonish|praise
repugnant a|extremely unpleasant and disgusting|The smell from the drain was {repugnant}.|revolting,disgusting|pleasant
reputable a|having a good reputation|Buy your medicines from a {reputable} chemist.|respected,trustworthy|disreputable
requisite a|necessary for a particular purpose|She has the {requisite} skills for the job.|required,necessary|optional
rescind v|to officially cancel a law or decision|The council {rescinded} the new parking fees.|cancel,revoke|enact
resolute a|determined and firm|She was {resolute} in her decision.|determined,steadfast|irresolute
resonate v|to produce a deep sound; to feel meaningful to someone|Her speech {resonated} with young voters.|echo,strike a chord
respite n|a short break from something difficult|The rain brought {respite} from the heat.|relief,break
restrain v|to stop someone doing something; to control|She {restrained} her anger.|hold back,control|release
resurgence n|a return of activity or popularity|There has been a {resurgence} of interest in vinyl records.|revival,comeback|decline
resurrect v|to bring back to life or use|The band {resurrected} their old hits.|revive,restore
retaliate v|to attack in return|When the bully pushed him, he {retaliated}.|hit back,fight back
retort n|a quick, sharp reply|"Mind your own business," was her {retort}.|riposte,comeback
retract v|to take back something you said|The newspaper {retracted} the false story.|withdraw,take back|confirm
retribution n|punishment for a wrong|The villagers feared divine {retribution}.|punishment,vengeance|reward
revere v|to respect and admire deeply|The people {revere} their great poet.|venerate,worship|despise
ridicule v|to make fun of someone unkindly|They {ridiculed} his strange accent.|mock,deride|praise
rigour n|great care and thoroughness; harshness|The study was carried out with scientific {rigour}.|thoroughness,strictness
riveting a|extremely interesting|The match was {riveting} from start to finish.|gripping,engrossing|boring
rudimentary a|basic and simple|He has only a {rudimentary} knowledge of French.|basic,elementary|advanced
salient a|most noticeable or important|She summarized the {salient} points of the report.|main,key|minor
savour v|to enjoy something slowly and completely|She {savoured} every bite of the mango.|relish,enjoy
scapegoat n|someone blamed for the mistakes of others|The junior clerk was made a {scapegoat} for the losses.|fall guy,whipping boy
scarcely r|almost not; only just|I could {scarcely} believe my eyes.|barely,hardly
scathing a|harshly critical|The film received a {scathing} review.|harsh,withering|gentle
sceptical a|doubting that something is true|I'm {sceptical} about his promises.|doubtful,dubious|convinced
scold v|to speak angrily to someone who has done wrong|Mum {scolded} us for coming home late.|reprimand,rebuke|praise
scour v|to search thoroughly; to scrub clean|Police {scoured} the area for the missing child.|search,comb
scuffle n|a short, confused fight|A {scuffle} broke out in the queue.|tussle,fracas
secluded a|quiet and far from other people|They found a {secluded} beach far from the crowds.|isolated,private|busy
sedate a|calm and slow|We walked at a {sedate} pace.|calm,leisurely|lively
sedentary a|involving a lot of sitting and little exercise|Office workers often lead a {sedentary} life.|inactive,desk-bound|active
semblance n|an outward appearance or slight trace|They tried to keep a {semblance} of order.|appearance,show
sensational a|causing great excitement; extremely good|She gave a {sensational} performance.|thrilling,spectacular|dull
sentimental a|having strong, tender feelings about the past|He keeps his old cricket bat for {sentimental} reasons.|nostalgic,emotional|unemotional
servitude n|the state of being a slave or servant|The film shows years of {servitude} on the plantations.|slavery,bondage|freedom
shirk v|to avoid work or duty|He never {shirks} his responsibilities.|avoid,dodge|undertake
shiver v|to shake slightly because of cold or fear|The children {shivered} in the cold wind.|tremble,shake
shoddy a|badly made or done|The house was built with {shoddy} materials.|poor,inferior|excellent
shrewd a|clever at understanding situations and making good decisions|She is a {shrewd} negotiator.|astute,sharp|naive
shrill a|high-pitched and piercing|We heard a {shrill} whistle.|piercing,screeching|soft
simultaneous a|happening at the same time|There were two {simultaneous} explosions.|concurrent,synchronous
skirmish n|a short fight or argument|There was a brief {skirmish} between the two groups.|clash,scuffle
sluggish a|moving or reacting slowly|I always feel {sluggish} after a heavy lunch.|lethargic,slow|lively
smother v|to cover completely; to stop someone breathing|She {smothered} the chips in ketchup.|cover,suffocate
sneer v|to smile or speak in a scornful way|He {sneered} at my old phone.|scoff,mock
solicit v|to ask for something, such as help or money|The charity {solicits} donations every winter.|request,seek
sombre a|dark and gloomy; serious and sad|The funeral was a {sombre} affair.|gloomy,grave|cheerful
sordid a|dishonest and unpleasant; dirty|The newspapers reported every {sordid} detail of the scandal.|sleazy,squalid
sparingly r|in small amounts|Use the salt {sparingly}.|economically,frugally|lavishly
spate n|a large number of similar events in a short time|There has been a {spate} of thefts in the area.|series,wave
splurge v|to spend a lot of money on something enjoyable|We {splurged} on a fancy dinner.|indulge,spend lavishly|save
sporadic a|happening at irregular intervals|There were {sporadic} power cuts all week.|occasional,intermittent|constant
spurious a|false, though seeming genuine|He made a {spurious} claim for compensation.|false,bogus|genuine
stagnant a|not flowing; not developing|Mosquitoes breed in {stagnant} water.|still,static|flowing
stalemate n|a situation in which no one can win or progress|The talks ended in {stalemate}.|deadlock,impasse
startle v|to surprise or frighten someone suddenly|The loud bang {startled} the birds.|surprise,alarm
stately a|grand and impressive|They visited a {stately} old palace.|grand,majestic|humble
staunch a|very loyal and committed|He is a {staunch} supporter of the club.|loyal,faithful|disloyal
steadfast a|firm and not changing|She remained {steadfast} in her beliefs.|loyal,resolute|wavering
stealthy a|moving quietly and secretly|The cat made a {stealthy} approach towards the bird.|furtive,sneaky|open
stifle v|to stop something from happening; to make it hard to breathe|She {stifled} a yawn during the speech.|suppress,smother
stingy a|unwilling to spend or give money|The {stingy} landlord refused to fix the heater.|mean,miserly|generous
strenuous a|needing great effort|Avoid {strenuous} exercise after eating.|arduous,demanding|easy
stringent a|very strict|There are {stringent} rules about food hygiene.|strict,rigorous|lax
stupor n|a state of being almost unconscious|He woke from a deep {stupor}.|daze,trance
subdue v|to bring under control, often by force|Firefighters took hours to {subdue} the flames.|overpower,suppress
subordinate n|a person with a lower rank at work|She is respected by all her {subordinates}.|junior,assistant|superior
subside v|to become less strong; to sink down|The pain {subsided} after an hour.|abate,lessen|intensify
subsidize v|to pay part of the cost of something|The government {subsidizes} cooking gas for poor families.|fund,support
subversive a|trying to weaken an established system|The government banned the {subversive} pamphlets.|seditious,rebellious
succinct a|expressed clearly in few words|Give a {succinct} summary of the chapter.|concise,brief|wordy
succumb v|to give in to something stronger|He finally {succumbed} to temptation and ate the cake.|yield,surrender|resist
sullen a|silent and bad-tempered|The {sullen} teenager refused to speak at dinner.|sulky,morose|cheerful
superficial a|on the surface only; not deep or thorough|He has only a {superficial} knowledge of the subject.|shallow,surface|profound
supple a|bending easily; flexible|Yoga keeps your body {supple}.|flexible,lithe|stiff
surly a|bad-tempered and unfriendly|The {surly} waiter slammed the plates down.|grumpy,sullen|friendly
surmise v|to guess something without definite evidence|From his tan, I {surmised} he'd been on holiday.|guess,infer
susceptible a|easily influenced or harmed by something|Young children are {susceptible} to infections.|vulnerable,prone|resistant
sustenance n|food and drink needed to stay alive|The travellers had little {sustenance} on the journey.|nourishment,food
swagger v|to walk or behave in a very confident, proud way|He {swaggered} into the room as if he owned it.|strut,parade
tacit a|understood without being said|They had a {tacit} agreement not to discuss politics.|unspoken,implicit|explicit
tactile a|connected with the sense of touch|The toy has many {tactile} surfaces for babies.|touchable,physical
taint v|to spoil or damage the quality of something|The scandal {tainted} his reputation.|contaminate,sully|purify
tamper v|to interfere with something in order to damage it|Someone had {tampered} with the lock.|interfere,meddle
tangent n|a sudden change of subject|He went off on a {tangent} about his holiday.|digression,detour
tantrum n|a sudden childish fit of anger|The toddler threw a {tantrum} in the shop.|outburst,fit
tapestry n|a heavy cloth with woven pictures; a rich mixture|India is a {tapestry} of cultures.|weave,mosaic
tardy a|late; slow to act|The company was {tardy} in paying its bills.|late,slow|prompt
tarnish v|to make metal dull; to damage someone's reputation|The scandal {tarnished} the team's image.|stain,sully|polish
taunt v|to insult someone to make them angry|The bullies {taunted} him about his glasses.|tease,mock
tedium n|the state of being boring|He played music to relieve the {tedium} of the drive.|boredom,monotony|excitement
temperament n|a person's nature and usual mood|She has a calm {temperament}.|disposition,character
temperate a|mild; not extreme|Bangalore has a {temperate} climate.|mild,moderate|extreme
tenacious a|holding firmly; determined not to give up|The {tenacious} reporter kept asking questions.|persistent,determined|irresolute
tentative a|not certain or final; hesitant|We made a {tentative} plan to meet on Sunday.|provisional,hesitant|definite
tentatively r|in a hesitant, uncertain way|She {tentatively} raised her hand.|hesitantly,cautiously|confidently
tenuous a|very weak or slight|The link between the two events is {tenuous}.|flimsy,weak|strong
tepid a|slightly warm; not enthusiastic|The film got a {tepid} response.|lukewarm,half-hearted|enthusiastic
terrify v|to make someone extremely afraid|Thunder {terrifies} our dog.|frighten,scare|reassure
terse a|using very few words, often rudely|She sent a {terse} reply: "No."|curt,brusque|wordy
testy a|easily annoyed|He gets {testy} when he's tired.|irritable,cranky|good-humoured
thrifty a|careful with money|My {thrifty} aunt never wastes food.|frugal,economical|wasteful
throes n|a period of intense struggle|The country was in the {throes} of a crisis.|agony,struggle
throng n|a large crowd|A {throng} of fans waited outside the hotel.|crowd,mass
thwart v|to stop someone from doing what they planned|The guard {thwarted} the robbery.|foil,prevent|assist
tinge n|a slight trace of a colour or feeling|There was a {tinge} of sadness in her voice.|hint,touch
tirade n|a long, angry speech of criticism|The coach launched into a {tirade} after the defeat.|rant,diatribe
tireless a|having a lot of energy; never giving up|She is a {tireless} worker for the poor.|untiring,indefatigable|lazy
tirelessly r|with great effort and without stopping|She worked {tirelessly} for the poor.|untiringly,energetically
topple v|to fall over; to remove from power|The storm {toppled} several trees.|overturn,overthrow
tranquil a|calm and peaceful|We spent a {tranquil} week by the lake.|peaceful,serene|noisy
transcend v|to go beyond the usual limits|Music {transcends} language barriers.|exceed,surpass
transient a|lasting only for a short time|Their happiness was {transient}.|fleeting,temporary|permanent
travesty n|a very bad version of something|The trial was a {travesty} of justice.|mockery,parody
treacherous a|disloyal; very dangerous|The mountain road is {treacherous} in winter.|dangerous,perilous|safe
tremble v|to shake slightly from fear, cold or excitement|Her hands {trembled} as she opened the letter.|shake,quiver
tremendously r|very greatly|The trip was {tremendously} exciting.|extremely,hugely|slightly
tremor n|a slight shaking movement|We felt an earthquake {tremor} last night.|quake,vibration
trifle n|something of little value or importance|Don't worry about such a {trifle}.|triviality,bagatelle
trinket n|a small, cheap ornament|She bought some {trinkets} at the fair.|bauble,knick-knack
trite a|overused and no longer interesting|His speech was full of {trite} phrases.|hackneyed,stale|original
tumult n|loud, confused noise; disorder|His voice was lost in the {tumult}.|uproar,commotion|calm
tumultuous a|very loud, confused or excited|The singer received a {tumultuous} welcome.|uproarious,turbulent|quiet
ubiquitous a|seeming to be everywhere at the same time|Mobile phones have become {ubiquitous} in every village and city.|omnipresent,universal|rare
ultimatum n|a final demand with a threat if it is not met|The union gave the management an {ultimatum}.|demand,final warning
underdog n|a competitor thought to have little chance of winning|Everyone loves to support the {underdog}.|outsider,long shot|favourite
unearth v|to dig up; to discover|Archaeologists {unearthed} ancient coins.|dig up,discover|bury
unilateral a|done by one side without agreement from others|The company made a {unilateral} decision to cut salaries.|one-sided|multilateral
unkempt a|untidy and not looked after|He had long, {unkempt} hair.|messy,dishevelled|neat
unprecedented a|never having happened before|The city saw {unprecedented} rainfall this year.|unheard of,extraordinary|usual
unravel v|to undo threads; to solve a mystery|The detective slowly {unravelled} the case.|untangle,solve
unruly a|difficult to control|The {unruly} class ignored the substitute teacher.|disorderly,rowdy|obedient
unscathed a|not harmed|Amazingly, the driver walked away {unscathed}.|unharmed,unhurt|injured
untenable a|impossible to defend or keep|His position became {untenable} after the scandal.|indefensible,unsustainable|defensible
unwieldy a|hard to carry or manage because of size or shape|The {unwieldy} sofa wouldn't fit through the door.|cumbersome,awkward|manageable
upheaval n|a big change that causes disturbance|Moving to a new country was a huge {upheaval}.|disruption,turmoil|stability
usurp v|to take power or a position wrongly|The general {usurped} the throne.|seize,grab
vagrant n|a person who has no home or job|The {vagrant} slept on a bench in the park.|tramp,drifter
valour n|great courage, especially in battle|The soldier was decorated for {valour}.|bravery,heroism|cowardice
vapid a|dull and lacking interest|The conversation was {vapid} and boring.|bland,insipid|lively
vehemently r|in a forceful, passionate way|She {vehemently} denied the charge.|fiercely,strongly|mildly
venerable a|respected because of age or wisdom|The {venerable} sage was ninety years old.|respected,revered
venomous a|able to poison by biting or stinging; full of hatred|The king cobra is highly {venomous}.|poisonous,toxic|harmless
veracity n|truthfulness|Police doubted the {veracity} of his story.|truth,accuracy|falsehood
verbatim r|in exactly the same words|She repeated the speech {verbatim}.|word for word,exactly
vigilant a|watchful for danger|Stay {vigilant} in crowded places.|alert,watchful|careless
vigorously r|with great energy|He shook the bottle {vigorously}.|energetically,forcefully|feebly
virtuoso n|a highly skilled musician or artist|The sitar {virtuoso} played for three hours.|master,maestro|novice
virulent a|extremely harmful or bitter|A {virulent} strain of flu spread quickly.|deadly,severe|harmless
visceral a|felt deeply in the body rather than thought out|She had a {visceral} fear of deep water.|instinctive,gut|intellectual
visionary a|having bold ideas about the future|The company was led by a {visionary} founder.|imaginative,far-sighted|short-sighted
vitriol n|cruel and bitter criticism|The singer faced online {vitriol} after the show.|venom,malice|praise
vocation n|a job you feel strongly suited to|Teaching is her true {vocation}.|calling,profession
waft v|to float gently through the air|The smell of fresh bread {wafted} from the bakery.|drift,float
wallow v|to roll in mud or water; to indulge in a feeling|Don't {wallow} in self-pity.|roll,indulge
wane v|to become gradually weaker or smaller|Interest in the show began to {wane}.|decline,fade|grow
wanton a|deliberate and without reason|The {wanton} destruction of the park angered residents.|deliberate,malicious
wasteful a|using more than is needed|Leaving the tap running is {wasteful}.|extravagant,uneconomical|thrifty
wayward a|difficult to control; behaving badly|The {wayward} teenager often skipped school.|unruly,disobedient|obedient
wean v|to gradually stop someone needing something|She is trying to {wean} herself off coffee.|break,withdraw
whereabouts n|the place where someone or something is|The {whereabouts} of the stolen painting are unknown.|location,position
whet v|to sharpen; to increase a desire|The trailer {whetted} our appetite for the film.|sharpen,stimulate|dull
whimsical a|playful and unusual|The book has {whimsical} illustrations.|playful,fanciful|serious
wilful a|deliberate; stubbornly determined|The fire was caused by {wilful} damage.|intentional,headstrong|accidental
wily a|clever at tricking people|The {wily} old trader always got the best price.|cunning,crafty|naive
wince v|to make a pained face for a moment|He {winced} as the nurse cleaned the cut.|flinch,grimace
windfall n|an unexpected gain of money|The bonus was a nice {windfall}.|bonanza,jackpot|loss
wistful a|sadly longing for something|She gave a {wistful} smile as she looked at old photos.|nostalgic,yearning
wither v|to dry up and die|The plants {withered} in the heat.|wilt,shrivel|flourish
withhold v|to refuse to give something|The company {withheld} his salary.|keep back,retain|give
wreak v|to cause a lot of damage|The cyclone {wreaked} havoc on the coast.|cause,inflict
wreckage n|the remains of something badly damaged|Rescuers searched the {wreckage} for survivors.|debris,ruins
wrest v|to take something by force or effort|The rebels {wrested} control of the town.|seize,snatch|surrender
xenophobia n|fear or hatred of people from other countries|The campaign was criticized for stirring up {xenophobia}.|prejudice,intolerance|tolerance
yearn v|to want something very much|She {yearned} to see her family again.|long,crave
zany a|amusingly unusual|The film is full of {zany} characters.|wacky,eccentric|serious
zealous a|very enthusiastic and devoted|The {zealous} volunteer worked every weekend.|ardent,fervent|apathetic
`;

const EXPERT = `
abbreviate v|to make a word or phrase shorter|People often {abbreviate} "information technology" to IT.|shorten|lengthen
abdicate v|to give up a throne or a duty|The old king chose to {abdicate} in favour of his daughter.|resign,renounce
aberration n|something that is not normal or expected|One bad exam was an {aberration} in an otherwise brilliant year.|anomaly,oddity|norm
abridge v|to shorten a book or text by cutting parts|The publisher decided to {abridge} the novel for young readers.|shorten,condense|expand
accentuate v|to make something more noticeable|The white frame {accentuates} the colours in the painting.|emphasize,highlight|downplay
acerbic a|sharp, critical and bitter in tone|The critic is famous for her {acerbic} reviews.|caustic,biting|mild
acquaint v|to make someone familiar with something|Please {acquaint} yourself with the safety rules before you begin.|familiarize,inform
acquiesce v|to accept something quietly without arguing|After a long debate, the manager {acquiesced} to their demands.|comply,consent|resist
acrimonious a|angry, bitter and full of hostility|The partners went through an {acrimonious} split.|bitter,hostile|friendly
adherent n|a person who supports a party, idea or religion|The new diet has many {adherents}.|follower,supporter|opponent
admonish v|to warn or scold someone firmly|The teacher {admonished} the boys for talking in class.|reprimand,scold|praise
adroit a|clever and skilful, especially with hands or words|She gave an {adroit} answer to a tricky question.|skilful,deft|clumsy
adulation n|excessive praise or admiration|The cricketer was used to the {adulation} of his fans.|worship,idolization|contempt
aggravate v|to make a bad situation worse|Scratching will only {aggravate} the rash.|worsen,exacerbate|ease
alacrity n|cheerful eagerness and speed|She accepted the invitation with {alacrity}.|eagerness,readiness|reluctance
amalgamate v|to combine two or more things into one|The two banks will {amalgamate} next year.|merge,combine|separate
amble v|to walk slowly and in a relaxed way|We {ambled} along the beach after dinner.|stroll,saunter|rush
ameliorate v|to make a bad situation better|New laws were passed to {ameliorate} working conditions.|improve,better|worsen
anachronism n|something that seems to belong to a different time|A typewriter in a modern office looks like an {anachronism}.|relic
annihilate v|to destroy completely; to defeat thoroughly|Our team {annihilated} theirs by ten wickets.|destroy,crush
antagonize v|to make someone angry or hostile|Try not to {antagonize} the referee.|provoke,anger|pacify
antipathy n|a strong feeling of dislike|He has a deep {antipathy} towards exams.|dislike,aversion|liking
antithesis n|the exact opposite of something|Greed is the {antithesis} of generosity.|opposite,reverse
appal v|to shock and upset someone greatly|The cruelty of the crime {appalled} the whole nation.|horrify,shock
appraise v|to judge the value or quality of something|An expert {appraised} the old jewellery.|assess,evaluate
apprehensive a|anxious that something bad will happen|I was {apprehensive} about driving in the heavy rain.|uneasy,nervous|confident
arbitrate v|to settle a dispute as a neutral judge|A retired judge agreed to {arbitrate} between the two firms.|mediate,judge
assail v|to attack violently, with blows or words|Doubts began to {assail} him the night before the exam.|attack,assault|defend
assiduous a|showing great care and constant effort|Thanks to {assiduous} practice, he mastered the violin.|diligent,industrious|careless
astonish v|to surprise someone very much|The magician's final trick {astonished} the audience.|amaze,astound
astound v|to shock or surprise someone greatly|His rapid recovery {astounded} the doctors.|amaze,stun
autocratic a|having or using total power|The {autocratic} boss made every decision himself.|dictatorial,despotic|democratic
avarice n|extreme greed for money|His {avarice} cost him all his friends.|greed,cupidity|generosity
avow v|to declare something openly|She {avowed} her support for the strike.|declare,affirm|disavow
bashful a|shy and easily embarrassed|The {bashful} boy hid behind his mother.|shy,timid|bold
beckon v|to signal someone to come closer|The guide {beckoned} us to follow her.|signal,summon
begrudgingly r|in an unwilling or resentful way|He {begrudgingly} admitted that she was right.|reluctantly,grudgingly|willingly
beguile v|to charm or trick someone|He {beguiled} the audience with his stories.|charm,enchant
belligerent a|hostile and eager to fight|The {belligerent} customer shouted at the staff.|aggressive,hostile|peaceful
bemoan v|to complain about something|Fans {bemoaned} the team's poor form.|lament,grumble|celebrate
bemused a|confused and puzzled|He looked {bemused} by all the attention.|bewildered,puzzled
bequeath v|to leave property to someone when you die|She {bequeathed} her house to her nephew.|leave,will
berate v|to scold someone angrily|The coach {berated} the players for their lazy fielding.|scold,rebuke|praise
besiege v|to surround a place with an army; to crowd around|Fans {besieged} the hotel to see the cricket team.|surround,swamp
bewilder v|to confuse someone completely|The maze of narrow lanes {bewildered} the tourists.|confuse,baffle
bewitch v|to enchant or charm completely|The dancer {bewitched} the audience.|enchant,captivate
bleary a|tired and unable to see clearly|He opened his {bleary} eyes and checked the time.|blurry,tired
blithe a|cheerful and carefree, sometimes too much|He showed a {blithe} disregard for the rules.|carefree,casual
bluster v|to talk loudly and aggressively but without real power|The manager {blustered} about lawsuits but did nothing.|rant,bluff
boisterous a|noisy, lively and full of energy|The {boisterous} crowd cheered every boundary.|rowdy,loud|quiet
bombastic a|using big, impressive words with little meaning|The politician gave a {bombastic} speech.|pompous,grandiloquent|plain
bonhomie n|cheerful friendliness|The party was full of warmth and {bonhomie}.|geniality,friendliness|unfriendliness
boorish a|rude and badly behaved|His {boorish} behaviour embarrassed everyone at dinner.|rude,uncouth|polite
bottleneck n|a narrow place or problem that slows progress|The old bridge is a {bottleneck} for traffic.|obstruction,blockage
brandish v|to wave something, especially a weapon, in a threatening way|The robber {brandished} a knife.|wave,flourish
briskly r|quickly and energetically|We walked {briskly} to keep warm.|quickly,smartly|slowly
brusque a|short and rude in manner|Her {brusque} reply surprised us.|curt,abrupt|courteous
bucolic a|relating to the pleasant countryside|They spent a {bucolic} weekend on a farm.|rural,pastoral|urban
bungle v|to do something badly or clumsily|The thieves {bungled} the robbery and were caught.|botch,mishandle
burgeon v|to grow or develop quickly|The town's population has {burgeoned} since the factory opened.|flourish,boom|decline
buttress v|to support or strengthen something|New evidence {buttressed} her argument.|support,reinforce|undermine
cajole v|to persuade someone with flattery or gentle pressure|She {cajoled} her brother into driving her to the station.|coax,wheedle|force
callow a|young and lacking experience|He was a {callow} youth when he joined the army.|immature,green|experienced
camaraderie n|friendship and trust among people who spend time together|The long tour built a real {camaraderie} among the players.|fellowship,companionship
candour n|the quality of being open and honest|I appreciated the doctor's {candour} about the risks.|frankness,honesty|deceit
cantankerous a|bad-tempered and always arguing|Our {cantankerous} old neighbour complains about everything.|grumpy,irritable|good-natured
capitulate v|to stop resisting and give in|After a week of protests, the management {capitulated}.|surrender,yield|resist
capricious a|changing mood or behaviour suddenly and without reason|The mountain weather is {capricious} in July.|fickle,unpredictable|steady
captivate v|to attract and hold someone's attention completely|The magician {captivated} the children.|enchant,fascinate|bore
castigate v|to criticize or scold someone severely|The report {castigated} the officials for their delay.|reprimand,rebuke|praise
catharsis n|the release of strong emotions, bringing relief|Crying at the film was a kind of {catharsis}.|release,purging
chastise v|to scold someone severely|The father {chastised} his son for lying.|scold,reprimand|praise
chide v|to scold someone mildly|Mum {chided} me for leaving my shoes on the stairs.|scold,reproach|praise
circuitous a|long and indirect|We took a {circuitous} route to avoid the traffic.|roundabout,winding|direct
circumspect a|careful to consider risks before acting|She was {circumspect} about sharing her plans.|cautious,wary|rash
clamour n|a loud, continuous noise; a strong public demand|There was a {clamour} for the singer to come back on stage.|outcry,uproar|silence
cognizant a|aware of or understanding something|We are {cognizant} of the risks involved.|aware,conscious|unaware
colloquial a|used in informal, everyday conversation|"Gonna" is a {colloquial} form of "going to".|informal,conversational|formal
commensurate a|matching in size, amount or level|Pay should be {commensurate} with experience.|proportionate,equivalent
commiserate v|to express sympathy to someone|We {commiserated} with her over the lost match.|sympathize,console
conciliatory a|meant to end anger or disagreement|He made a {conciliatory} gesture by apologizing.|peacemaking,placatory|hostile
concoct v|to make up a story or mix ingredients in a new way|He {concocted} an excuse about a flat tyre.|invent,fabricate
condescending a|acting as if you are better than others|His {condescending} tone annoyed the whole team.|patronizing,superior|respectful
condolence n|an expression of sympathy after a death|We sent our {condolences} to the family.|sympathy,commiseration
confiscate v|to take something away officially as a punishment|The teacher {confiscated} his phone during the test.|seize,take away|return
congenial a|pleasant and friendly; suited to your taste|We found the hostel's staff very {congenial}.|pleasant,agreeable|disagreeable
connoisseur n|an expert judge of art, food or music|He is a {connoisseur} of fine tea.|expert,authority|novice
conscientious a|careful to do your work well and thoroughly|She is a {conscientious} student who never misses a deadline.|diligent,meticulous|careless
consternation n|a feeling of shock and worry|The news caused {consternation} in the village.|dismay,alarm|calm
constrain v|to limit or restrict someone|A tight budget {constrained} our plans.|restrict,limit|free
contaminate v|to make something dirty or poisonous|Factory waste {contaminated} the river.|pollute,poison|purify
contrite a|feeling sorry for something you have done|The {contrite} boy apologized to his teacher.|remorseful,repentant|unrepentant
contrive v|to plan or create something cleverly|She {contrived} a way to meet the singer backstage.|devise,engineer
convivial a|friendly, lively and enjoyable|The wedding had a warm, {convivial} atmosphere.|cheerful,sociable|gloomy
corroborate v|to confirm a statement or theory with evidence|Two witnesses {corroborated} her story.|confirm,support|contradict
credulous a|too ready to believe things|The {credulous} villagers bought the fake medicine.|gullible,naive|sceptical
crescendo n|a gradual increase in loudness; a peak|The cheering rose to a {crescendo}.|climax,peak
crestfallen a|sad and disappointed|He looked {crestfallen} when he wasn't picked.|dejected,downcast|elated
culminate v|to reach a final or highest point|The festival {culminated} in a huge fireworks show.|climax,end
dauntless a|showing no fear; determined|The {dauntless} explorer crossed the desert alone.|fearless,intrepid|fearful
dawdle v|to move or act too slowly|Don't {dawdle}, or we'll miss the bus.|linger,dally|hurry
debase v|to lower the quality or value of something|Cheap advertising {debases} the brand.|degrade,cheapen|enhance
debilitate v|to make someone or something very weak|The long illness {debilitated} him.|weaken,enfeeble|strengthen
debonair a|confident, stylish and charming|The film's hero was a {debonair} spy in a white suit.|suave,dashing|scruffy
decimate v|to kill or destroy a large part of something|Disease {decimated} the bird population.|destroy,devastate
deleterious a|causing harm or damage|Smoking has {deleterious} effects on health.|harmful,damaging|beneficial
delude v|to make someone believe something false|Don't {delude} yourself; the project is behind schedule.|deceive,fool
demeanour n|the way someone behaves or looks|Her calm {demeanour} reassured the patients.|manner,bearing
denigrate v|to criticize someone unfairly|It's wrong to {denigrate} other people's beliefs.|belittle,disparage|praise
deride v|to laugh at someone unkindly|Critics {derided} the film as childish.|mock,ridicule|praise
desecrate v|to damage or treat a holy place without respect|Vandals {desecrated} the old temple.|defile,violate|honour
despondent a|very sad and without hope|After the defeat, the team was {despondent}.|dejected,hopeless|hopeful
devastate v|to destroy completely; to make someone very upset|The cyclone {devastated} the coastal villages.|wreck,ruin
diabolical a|extremely bad or evil|The traffic this morning was {diabolical}.|evil,dreadful|angelic
diatribe n|an angry and bitter speech or piece of writing|He launched into a long {diatribe} against the referees.|tirade,rant|praise
didactic a|meant to teach, especially a moral lesson|The film is too {didactic} to be fun.|instructive,preachy
diffident a|shy and lacking confidence|The {diffident} boy rarely spoke in class.|shy,timid|confident
dilapidated a|old and in bad condition|They bought a {dilapidated} farmhouse and restored it.|run-down,crumbling|pristine
disconcerting a|making you feel uneasy|There was a {disconcerting} silence after his question.|unsettling,disturbing|reassuring
disheartened a|having lost hope or confidence|She was {disheartened} by the poor results.|discouraged,dispirited|encouraged
dishevelled a|very untidy, especially hair or clothes|He arrived {dishevelled} after the long bus ride.|untidy,messy|neat
disparage v|to say that someone or something is not important or good|He often {disparages} his brother's achievements.|belittle,denigrate|praise
distil v|to purify a liquid by heating; to extract the essence|She {distilled} her ideas into one short speech.|condense,refine
drudgery n|hard, boring work|Washing dishes for hours is pure {drudgery}.|toil,labour
duplicity n|deceitfulness|His {duplicity} was exposed by his emails.|deceit,dishonesty|honesty
dwindle v|to become gradually smaller|Our savings {dwindled} during the long strike.|shrink,decrease|grow
edify v|to teach someone in a way that improves their mind|The documentary was meant to {edify} as well as entertain.|educate,enlighten
effervescent a|bubbly; lively and enthusiastic|Her {effervescent} personality lit up the room.|bubbly,vivacious|dull
efficacious a|producing the result that was intended|The new vaccine proved highly {efficacious}.|effective,potent|ineffective
effortlessly r|easily, without seeming to try|She swam {effortlessly} across the pool.|easily,smoothly
effrontery n|rude, shameless boldness|He had the {effrontery} to ask for a raise after arriving late every day.|cheek,audacity
effusive a|expressing feelings in an unrestrained, enthusiastic way|She gave the chef {effusive} praise.|gushing,lavish|restrained
egalitarian a|believing that all people are equal|The commune was run on {egalitarian} lines.|equal,democratic|elitist
egotistical a|too interested in yourself; self-important|The {egotistical} singer talked only about himself.|conceited,vain|modest
elucidate v|to make something clear by explaining it|Could you {elucidate} your plan?|explain,clarify|confuse
emaciated a|extremely thin because of illness or hunger|The rescued dog was {emaciated} and weak.|gaunt,skeletal|plump
emancipate v|to set free from legal, social or political restrictions|Education helped {emancipate} women from old traditions.|liberate,free|enslave
embellish v|to decorate; to add untrue details to a story|He {embellished} the story to make it more exciting.|decorate,exaggerate
embezzle v|to secretly steal money placed in your care|The accountant {embezzled} funds from the company.|steal,misappropriate
embroil v|to involve someone in a difficult situation|He was {embroiled} in a long legal battle.|entangle,involve
emphatically r|in a forceful, definite way|She {emphatically} denied the rumour.|firmly,forcefully|tentatively
encapsulate v|to express the main points briefly|The poster {encapsulates} the spirit of the festival.|summarize,capture
enchant v|to delight or charm someone|The old fairy tale {enchanted} the children.|charm,captivate|bore
encroach v|to gradually go beyond accepted limits|The new houses {encroach} on the forest.|intrude,trespass
encumber v|to burden or slow someone down|She was {encumbered} with heavy bags.|burden,hamper
engender v|to cause a feeling or situation|His remarks {engendered} a lot of anger.|cause,provoke
engross v|to take all of someone's attention|She was so {engrossed} in her book that she missed her stop.|absorb,captivate
enrage v|to make someone very angry|The unfair decision {enraged} the fans.|infuriate,anger|calm
enthral v|to hold someone's attention completely|The storyteller {enthralled} the children.|captivate,fascinate|bore
entreat v|to ask someone earnestly or emotionally|She {entreated} him to stay.|beg,implore
enumerate v|to name things one by one|He {enumerated} the reasons for his decision.|list,itemize
envisage v|to imagine as a future possibility|I don't {envisage} any problems.|foresee,picture
equanimity n|calmness, especially in a difficult situation|She accepted the bad news with {equanimity}.|composure,calm|agitation
equivocal a|unclear, with more than one possible meaning|His {equivocal} answer left us confused.|ambiguous,vague|clear
escapade n|an exciting or daring adventure|The boys told us about their midnight {escapade}.|adventure,caper
evanescent a|soon passing out of sight or memory|The rainbow was {evanescent}, gone in a minute.|fleeting,transient|permanent
exacerbate v|to make a problem worse|Cutting trees will {exacerbate} the flooding.|worsen,aggravate|alleviate
exasperate v|to annoy someone very much|His constant lateness {exasperated} his boss.|infuriate,irritate|please
excavate v|to dig up something buried|Archaeologists {excavated} an ancient city.|dig,unearth|bury
excruciating a|extremely painful|He was in {excruciating} pain after the fall.|agonizing,unbearable|mild
exhilarating a|making you feel very happy and excited|The roller coaster ride was {exhilarating}.|thrilling,exciting|boring
exhort v|to strongly encourage someone to do something|The coach {exhorted} the team to keep fighting.|urge,encourage
exonerate v|to officially show that someone is not guilty|New evidence {exonerated} the prisoner.|clear,acquit|convict
expatriate n|a person who lives outside their own country|The city has a large {expatriate} community.|emigrant,migrant|native
expunge v|to erase or remove completely|His name was {expunged} from the records.|erase,delete
extol v|to praise someone or something highly|The critics {extolled} her new novel.|praise,acclaim|criticize
extricate v|to free from a difficult situation|He {extricated} himself from the tangled net.|free,release|entangle
exult v|to show great joy|The crowd {exulted} in the team's victory.|rejoice,celebrate|mourn
facetious a|joking at the wrong time; not serious|His {facetious} remarks annoyed the grieving family.|flippant,frivolous|serious
fallible a|able to make mistakes|Even experts are {fallible}.|imperfect,error-prone|infallible
falsify v|to change something in order to deceive|He was jailed for {falsifying} records.|forge,fake
famished a|extremely hungry|After the long hike we were {famished}.|starving,ravenous|full
fascinate v|to attract and hold someone's interest strongly|Stars and planets have always {fascinated} her.|captivate,intrigue|bore
fastidious a|very careful about details and cleanliness|He is {fastidious} about keeping his desk tidy.|meticulous,fussy|careless
fatuous a|silly and pointless|He made a {fatuous} remark about the weather.|foolish,inane|sensible
fervently r|with strong, sincere feeling|She {fervently} hoped her son was safe.|passionately,ardently
festoon v|to decorate with chains of flowers or ribbons|The streets were {festooned} with marigolds.|garland,decorate
fetter v|to restrict someone's freedom|He felt {fettered} by the company's rules.|restrain,shackle|free
fiendish a|very cruel; very clever and complicated|The exam had some {fiendish} questions.|devilish,diabolical
figment n|something that is not real, only imagined|The ghost was a {figment} of his imagination.|invention,fantasy
flabbergasted a|extremely surprised|I was {flabbergasted} to see my old teacher on TV.|astonished,stunned
flippant a|not showing proper seriousness|His {flippant} answer annoyed the interviewer.|facetious,glib|serious
flout v|to openly disobey a rule|Many drivers {flout} traffic rules.|defy,disobey|obey
fluster v|to make someone nervous and confused|The tricky question {flustered} the young speaker.|unsettle,rattle|calm
foment v|to stir up trouble or violence|The rumours {fomented} unrest in the town.|incite,provoke|calm
forbearance n|patience and self-control|She showed great {forbearance} with the noisy children.|patience,tolerance|impatience
forthright a|direct and honest|She gave a {forthright} answer about the problems.|frank,candid|evasive
fortuitous a|happening by lucky chance|Their meeting at the station was {fortuitous}.|lucky,accidental|planned
fracas n|a noisy fight or quarrel|There was a {fracas} outside the stadium.|brawl,scuffle
frenetic a|fast, energetic and uncontrolled|Life in Mumbai moves at a {frenetic} pace.|frantic,hectic|calm
furore n|an outbreak of public anger|The decision caused a {furore}.|uproar,outcry
furtive a|secretive and trying not to be noticed|He gave a {furtive} glance at the answer sheet.|sly,stealthy|open
furtively r|secretly, trying not to be noticed|He looked {furtively} around before opening the drawer.|secretly,stealthily|openly
galvanize v|to shock or excite someone into action|The cyclone {galvanized} volunteers across the state.|spur,rouse
garble v|to mix up words so the meaning is unclear|The message was {garbled} in the noise.|distort,jumble
gargantuan a|enormous|He ate a {gargantuan} meal.|huge,colossal|tiny
garrulous a|talking too much about unimportant things|The {garrulous} barber chatted the whole time.|talkative,chatty|taciturn
germane a|relevant to a subject|His comments were not {germane} to the discussion.|relevant,pertinent|irrelevant
gingerly r|very carefully, to avoid pain or damage|He {gingerly} touched his bruised knee.|carefully,cautiously
glutton n|a person who eats too much|I'm a {glutton} for sweets at weddings.|gourmand,pig
grandiloquent a|using long, grand words to impress|The minister gave a {grandiloquent} speech.|pompous,bombastic|plain
gratify v|to please someone|It {gratified} her to see her students succeed.|please,satisfy|displease
gratuitous a|done without good reason; unnecessary|The film had too much {gratuitous} violence.|unnecessary,needless|justified
gregarious a|enjoying the company of others; sociable|Our {gregarious} new manager knew everyone's name by Friday.|sociable,outgoing|shy
grimace n|a twisted facial expression of pain or disgust|He made a {grimace} as he tasted the bitter medicine.|scowl,frown|smile
grovel v|to act too humbly to win favour|He {grovelled} to his boss after the mistake.|crawl,fawn
grudgingly r|unwillingly|He {grudgingly} paid the fine.|reluctantly,unwillingly|willingly
gruelling a|extremely tiring and demanding|The marathon was a {gruelling} test of strength.|exhausting,arduous|easy
habitually r|usually, as a habit|He {habitually} arrives late.|regularly,routinely
hackneyed a|used so often that it is no longer interesting|The film was full of {hackneyed} jokes.|trite,stale|original
hallucinate v|to see or hear things that are not there|The fever made him {hallucinate}.|imagine,dream
haphazard a|without order or planning|The books were stacked in a {haphazard} way.|random,disorganized|orderly
harangue v|to lecture someone angrily and at length|The coach {harangued} the players at half-time.|lecture,berate
headstrong a|determined to do what you want, ignoring advice|The {headstrong} boy refused to wear his helmet.|stubborn,wilful|obedient
hedonist n|a person who believes pleasure is the most important thing|The {hedonist} spent every evening at parties.|pleasure-seeker|ascetic
heedless a|not paying attention; careless|He ran out, {heedless} of the traffic.|careless,oblivious|mindful
hospitable a|friendly and welcoming to guests|The villagers were warm and {hospitable}.|welcoming,friendly|unfriendly
humdrum a|dull and ordinary|She wanted to escape her {humdrum} life.|mundane,boring|exciting
iconoclast n|a person who attacks popular beliefs or traditions|The young director is an {iconoclast} who breaks every rule of cinema.|rebel,dissenter|conformist
idiosyncrasy n|an unusual habit or way of behaving|One of his {idiosyncrasies} is eating rice with a spoon.|quirk,peculiarity
idiosyncratic a|peculiar to one person; unusual|He has an {idiosyncratic} way of tying his shoelaces.|quirky,peculiar|ordinary
idolize v|to admire someone too much|Young players {idolize} the national captain.|worship,adore|despise
ignoble a|not honourable; shameful|He won by {ignoble} means.|dishonourable,shameful|noble
ignominious a|deserving or causing public shame|The team suffered an {ignominious} defeat.|humiliating,shameful|glorious
illegible a|impossible or very hard to read|The doctor's prescription was {illegible}.|unreadable,indecipherable|legible
imbibe v|to drink; to take in ideas|Children {imbibe} values from their parents.|absorb,drink
immutable a|never changing|The laws of physics are {immutable}.|unchangeable,fixed|changeable
imperious a|arrogant and expecting to be obeyed|She gave orders in an {imperious} tone.|domineering,haughty|humble
impertinent a|rude and disrespectful|The student asked an {impertinent} question.|rude,cheeky|respectful
impervious a|not affected by something; not letting water through|He seemed {impervious} to criticism.|unaffected,resistant|vulnerable
impetuous a|acting quickly without thinking|It was an {impetuous} decision to quit his job.|rash,impulsive|cautious
implacable a|impossible to calm or satisfy|She faced an {implacable} enemy.|relentless,unforgiving|forgiving
implausible a|not seeming reasonable or likely|His excuse was completely {implausible}.|unlikely,far-fetched|plausible
implicate v|to show that someone is involved in a crime|The letter {implicated} the manager in the fraud.|incriminate,involve|clear
impolite a|not polite; rude|It is {impolite} to talk with your mouth full.|rude,discourteous|polite
impregnable a|impossible to capture or break into|The fort was {impregnable} for centuries.|invincible,unassailable|vulnerable
imprudent a|unwise; not sensible|It was {imprudent} to drive in the storm.|unwise,rash|prudent
impudent a|rude and disrespectful|The {impudent} boy laughed at the teacher.|insolent,cheeky|polite
inadvertent a|not done on purpose; accidental|It was an {inadvertent} mistake.|accidental,unintentional|deliberate
inaugurate v|to open or begin something formally|The minister {inaugurated} the new hospital.|launch,open
incarcerate v|to put someone in prison|He was {incarcerated} for five years.|imprison,jail|free
incessantly r|without stopping|The dog barked {incessantly}.|constantly,endlessly
incipient a|beginning to develop|The doctor spotted the {incipient} infection early.|emerging,developing
incongruous a|out of place; not suitable|A modern sofa looked {incongruous} in the old palace.|inappropriate,out of place|fitting
incorrigible a|impossible to correct or reform|He's an {incorrigible} liar.|hopeless,incurable
incredulous a|unable or unwilling to believe something|She gave him an {incredulous} look.|disbelieving,sceptical|believing
incriminate v|to make someone appear guilty|The letter {incriminated} the manager.|implicate,accuse|exonerate
inculcate v|to fix ideas in someone's mind by repeating them|Parents {inculcate} good habits in their children.|instil,teach
indefatigable a|never getting tired|The {indefatigable} volunteers worked through the night.|tireless,untiring|weary
indelible a|impossible to remove or forget|Voters' fingers are marked with {indelible} ink.|permanent,lasting|temporary
indigent a|very poor|The clinic offers free care to {indigent} patients.|poor,needy|rich
indignant a|angry because something seems unfair|She was {indignant} at being blamed.|resentful,offended|pleased
indispensable a|absolutely necessary|A good dictionary is {indispensable} for a translator.|essential,vital|unnecessary
indolent a|lazy; avoiding activity|The {indolent} cat slept all day.|lazy,idle|industrious
indomitable a|impossible to defeat or discourage|She has an {indomitable} spirit.|invincible,unconquerable|weak
industrious a|hardworking|The {industrious} ants carried food back to their nest.|diligent,hardworking|lazy
ineffable a|too great or beautiful to be described in words|They felt an {ineffable} joy at the birth of their daughter.|indescribable,inexpressible
inexorable a|impossible to stop or prevent|The {inexorable} rise of prices worried everyone.|relentless,unstoppable
inextricable a|impossible to separate|Music is {inextricable} from Indian festivals.|inseparable,intertwined
inflame v|to make a situation or feeling worse|His comments {inflamed} the crowd.|provoke,incite|calm
infuriate v|to make someone extremely angry|His rudeness {infuriated} the shopkeeper.|enrage,anger|please
ingratiate v|to try to make someone like you, often by flattery|He tried to {ingratiate} himself with the new boss.|flatter,curry favour
inhospitable a|unfriendly to guests; hard to live in|The desert is a harsh and {inhospitable} place.|hostile,unwelcoming|hospitable
inimitable a|impossible to copy because it is so special|He sang in his own {inimitable} style.|unique,matchless|ordinary
innumerable a|too many to count|There are {innumerable} stars in the sky.|countless,numerous|few
inquisitive a|curious and eager to learn|The {inquisitive} child asked a hundred questions.|curious,questioning|uninterested
inscrutable a|impossible to understand or read|His face was {inscrutable}.|mysterious,impenetrable|transparent
insinuate v|to suggest something unpleasant indirectly|Are you {insinuating} that I cheated?|imply,suggest
insolent a|rude and disrespectful|The {insolent} clerk refused to help us.|rude,impudent|polite
insolvent a|unable to pay debts|The company was declared {insolvent}.|bankrupt,broke|solvent
instigate v|to make something start, often trouble|He {instigated} the fight.|provoke,initiate|stop
instil v|to gradually put an idea or feeling into someone's mind|The coach {instilled} confidence in the young players.|inculcate,implant
insufferable a|too unpleasant to bear|His boasting was {insufferable}.|unbearable,intolerable|bearable
insurmountable a|too great to be overcome|The problems seemed {insurmountable}.|impossible,overwhelming|surmountable
intermediary n|a person who acts as a link between others|A friend acted as an {intermediary} in the deal.|mediator,go-between
intertwine v|to twist together; to be closely connected|Their lives became {intertwined}.|entwine,interweave|separate
intractable a|very difficult to solve or control|The city faces an {intractable} traffic problem.|stubborn,unmanageable|manageable
introspective a|examining your own thoughts and feelings|He became quiet and {introspective} after the loss.|reflective,thoughtful
inundate v|to flood; to overwhelm with too much|The office was {inundated} with complaints.|flood,swamp
irrefutable a|impossible to prove wrong|The evidence was {irrefutable}.|indisputable,undeniable|questionable
irreverent a|not showing respect for things usually taken seriously|The comedian's {irreverent} jokes upset some people.|disrespectful,mocking|reverent
irrevocable a|impossible to change or undo|The decision is final and {irrevocable}.|irreversible,unalterable|reversible
itinerant a|travelling from place to place|{Itinerant} traders set up stalls at the fair.|travelling,wandering|settled
jaunty a|cheerful and confident|He walked in with a {jaunty} step.|lively,breezy|gloomy
jeer v|to laugh or shout rudely at someone|The crowd {jeered} the referee.|mock,taunt|cheer
jettison v|to throw away or give up something unwanted|The company {jettisoned} its old plans.|discard,dump|keep
jocular a|fond of joking; humorous|He spoke in a {jocular} tone.|humorous,playful|serious
jostle v|to push roughly against people in a crowd|Fans {jostled} to get a better view.|push,shove
jubilant a|very happy, especially because of a success|{Jubilant} fans filled the streets after the win.|overjoyed,triumphant|dejected
jubilation n|great happiness and celebration|There was {jubilation} in the streets after the result.|elation,triumph|sorrow
judicious a|showing good judgment|A {judicious} use of spices makes the dish perfect.|wise,sensible|unwise
juxtapose v|to place things side by side to compare them|The exhibition {juxtaposes} old and new photos of the city.|contrast,compare
juxtaposition n|placing two things side by side to compare them|The {juxtaposition} of old temples and glass towers fascinates visitors.|contrast,comparison
kaleidoscope n|a changing pattern of many colours or things|The festival was a {kaleidoscope} of music, food and dance.|medley,mosaic
lacerate v|to cut skin deeply and roughly|Broken glass {lacerated} his hand.|cut,gash
lackadaisical a|lacking enthusiasm and effort|His {lackadaisical} attitude cost the team the match.|lazy,careless|enthusiastic
lacklustre a|lacking energy or excitement; dull|The team gave a {lacklustre} performance.|dull,uninspired|brilliant
laconic a|using very few words|His {laconic} reply was just "Fine."|terse,brief|verbose
lambast v|to criticize harshly|The newspaper {lambasted} the government's plan.|criticize,berate|praise
lampoon v|to mock someone in a funny way|The comedian {lampooned} the politicians.|satirize,mock
languid a|slow and relaxed, without energy|We spent a {languid} afternoon by the river.|lazy,listless|energetic
languish v|to suffer or become weak over a long time|The plan {languished} on the minister's desk for years.|decline,stagnate|thrive
largesse n|generosity in giving money or gifts|The school benefited from the {largesse} of its former students.|generosity,liberality|meanness
laudable a|deserving praise|Her efforts to help the poor are {laudable}.|praiseworthy,admirable|shameful
lethargic a|sleepy and lacking energy|The heat made everyone feel {lethargic}.|sluggish,listless|energetic
liquidate v|to close a business and sell its assets|The company was {liquidated} after huge losses.|dissolve,wind up
listless a|lacking energy or interest|She felt {listless} after the long illness.|lethargic,languid|energetic
loathsome a|causing hatred or disgust|The villain was a {loathsome} character.|hateful,odious|lovable
loquacious a|talking a great deal|Our {loquacious} driver told us his whole life story.|talkative,chatty|taciturn
machination n|a secret plot to achieve something|He was undone by his rivals' {machinations}.|scheme,plot
maelstrom n|a situation of confused and violent events|She was caught in the {maelstrom} of the crowd.|whirlpool,turmoil
magnanimous a|generous and forgiving, especially towards a rival|The {magnanimous} winner praised his opponent's play.|generous,big-hearted|petty
malevolent a|wishing to do harm to others|The villain gave a {malevolent} grin.|malicious,evil|benevolent
malleable a|easily shaped or influenced|Gold is a soft, {malleable} metal.|pliable,flexible|rigid
materialize v|to happen or appear; to become real|The promised bonus never {materialized}.|appear,occur|vanish
maudlin a|sentimental in a silly, tearful way|After a few drinks, he became {maudlin} about his school days.|mawkish,sentimental
meddlesome a|interfering in other people's business|Our {meddlesome} neighbour reads our post.|interfering,nosy
melodramatic a|showing feelings in an exaggerated way|Stop being so {melodramatic}; it's only a scratch.|theatrical,overemotional|understated
mendacious a|not telling the truth; lying|The report was full of {mendacious} claims.|lying,dishonest|truthful
mercurial a|changing mood suddenly|The {mercurial} star was charming one minute and furious the next.|volatile,unpredictable|stable
mesmerize v|to hold someone's attention completely|The magician {mesmerized} the children.|captivate,enthral|bore
metamorphosis n|a complete change of form|A caterpillar's {metamorphosis} into a butterfly takes weeks.|transformation,change
meteoric a|very rapid, especially of success|The young singer had a {meteoric} rise to fame.|rapid,swift|gradual
meticulously r|with great care and attention to detail|She {meticulously} checked every page.|carefully,thoroughly|carelessly
microcosm n|a small place or thing that represents something bigger|The classroom is a {microcosm} of society.|miniature,model
misanthrope n|a person who dislikes other people|The old {misanthrope} lived alone in the forest.|loner,cynic|philanthropist
misconception n|a wrong belief|It is a {misconception} that bats are blind.|misunderstanding,fallacy|fact
misdemeanour n|a minor wrongdoing|Being late is a small {misdemeanour}.|offence,wrongdoing
misnomer n|a wrong or misleading name|"Peanut" is a {misnomer}, because it is not really a nut.|wrong name
mollify v|to calm someone who is angry|He tried to {mollify} the angry customer with a discount.|pacify,soothe|anger
monotonous a|boring because it never changes|The work was {monotonous} and tiring.|tedious,repetitive|varied
moribund a|close to dying or ending|The local cinema business is {moribund}.|dying,declining|thriving
morose a|bad-tempered and gloomy|He has been {morose} since he lost his job.|sullen,gloomy|cheerful
mournful a|very sad|The song had a {mournful} tune.|sorrowful,melancholy|joyful
munificent a|extremely generous|The museum thanked its {munificent} donor.|generous,lavish|stingy
mystify v|to completely confuse someone|The disappearance of the keys {mystified} us.|baffle,puzzle|enlighten
nauseating a|making you feel sick; disgusting|The smell from the drain was {nauseating}.|sickening,revolting|pleasant
nonchalant a|calm and relaxed, seeming not to care|He was {nonchalant} about losing his wallet.|casual,unconcerned|anxious
nonchalantly r|calmly, as if not worried at all|He {nonchalantly} walked past the guard.|casually,coolly|anxiously
nondescript a|ordinary and uninteresting|He lived in a {nondescript} building.|ordinary,unremarkable|distinctive
nonplussed a|so surprised that you don't know how to react|She was {nonplussed} by his strange question.|bewildered,baffled
obdurate a|stubbornly refusing to change your mind|Despite every appeal, the official remained {obdurate}.|stubborn,obstinate|flexible
obliterate v|to destroy completely|The bomb {obliterated} the building.|destroy,wipe out|preserve
obsequious a|too eager to please or obey people in power|The {obsequious} clerk laughed at every one of the boss's jokes.|servile,fawning
obstinate a|refusing to change your mind|The {obstinate} child refused to eat his vegetables.|stubborn,headstrong|compliant
officious a|too eager to tell people what to do|An {officious} guard refused to let us park.|bossy,meddlesome
ominously r|in a way that suggests something bad will happen|The sky darkened {ominously}.|threateningly
omnipotent a|having unlimited power|In the story, the king believed he was {omnipotent}.|all-powerful,almighty|powerless
omnipresent a|present everywhere|Mobile phones seem {omnipresent} these days.|ubiquitous,pervasive
onomatopoeia n|a word that sounds like what it describes|"Buzz" and "sizzle" are examples of {onomatopoeia}.|sound word
opportune a|happening at a good or convenient time|It was an {opportune} moment to ask for a raise.|timely,convenient|inopportune
opportunist n|someone who takes advantage of chances, often unfairly|The {opportunist} sold umbrellas at double the price in the rain.|exploiter
orchestrate v|to plan and organize something carefully|She {orchestrated} the surprise party.|organize,arrange
oscillate v|to move back and forth; to keep changing between two things|Her mood {oscillated} between hope and despair.|swing,fluctuate
ostensible a|seeming true but not necessarily so|The {ostensible} reason for the visit was business.|apparent,supposed|real
ostentatious a|showing off wealth to impress people|They threw an {ostentatious} wedding with gold invitations.|showy,flashy|modest
ostracize v|to exclude someone from a group|The other children {ostracized} the new boy.|exclude,shun|include
outmoded a|old-fashioned and no longer useful|The office still uses {outmoded} methods.|outdated,obsolete|modern
overbearing a|trying to control others in an unpleasant way|His {overbearing} father chose his career for him.|domineering,bossy|meek
painstaking a|done with great care and effort|The restoration of the old painting was {painstaking} work.|meticulous,thorough|careless
pallid a|pale, especially because of illness|He looked {pallid} after the long illness.|pale,wan|rosy
pandemonium n|wild and noisy disorder|There was {pandemonium} when the stage collapsed.|chaos,uproar|calm
paraphernalia n|many small things needed for an activity|She packed all her painting {paraphernalia}.|equipment,gear
parsimonious a|extremely unwilling to spend money|The {parsimonious} old man refused to fix the leaking roof.|stingy,miserly|generous
patronize v|to treat someone as if they are less intelligent|Don't {patronize} me; I know how to use a computer.|condescend,talk down
paucity n|a very small amount of something|There is a {paucity} of evidence.|scarcity,lack|abundance
pedantic a|too concerned with small details or rules|He is {pedantic} about grammar in text messages.|nit-picking,fussy
peevish a|easily annoyed|The {peevish} child whined all afternoon.|irritable,cranky|good-humoured
penitent a|feeling sorry for having done wrong|The {penitent} boy apologized to his teacher.|remorseful,repentant|unrepentant
perfidious a|disloyal and untrustworthy|The {perfidious} general sold secrets to the enemy.|treacherous,disloyal|loyal
perfunctory a|done quickly and without real care or interest|She gave the form a {perfunctory} glance and signed it.|cursory,hasty|thorough
permeable a|allowing liquids or gases to pass through|Sandy soil is very {permeable}.|porous,absorbent|impermeable
permeate v|to spread through every part of something|The smell of cooking {permeated} the house.|pervade,fill
pernicious a|having a harmful effect, often slowly|Gossip had a {pernicious} effect on the team.|harmful,destructive|beneficial
perpetrate v|to commit a crime or harmful act|The fraud was {perpetrated} by a group of insiders.|commit,carry out
perplex v|to confuse and worry someone|The question {perplexed} even the teacher.|puzzle,baffle|enlighten
persecute v|to treat someone cruelly because of their beliefs or race|The minority was {persecuted} for centuries.|oppress,torment
persistently r|continuing firmly despite difficulty|He {persistently} asked for a raise.|constantly,repeatedly
personable a|pleasant in appearance and manner|The new manager is young and {personable}.|charming,likeable|unpleasant
perturb v|to make someone worried|The strange noise {perturbed} her.|disturb,trouble|reassure
pessimist n|a person who expects the worst|A {pessimist} sees the glass as half empty.|cynic,defeatist|optimist
petrify v|to make someone extremely frightened|Snakes {petrify} her.|terrify,scare
petulant a|bad-tempered and sulky like a child|The {petulant} star refused to perform.|sulky,peevish|good-natured
philanthropist n|a person who gives money to help others|The {philanthropist} built schools in many villages.|benefactor,donor|misanthrope
phlegmatic a|calm and not easily excited|Even in a crisis, the {phlegmatic} captain never raised his voice.|calm,unflappable|excitable
pittance n|a very small amount of money|They work long hours for a {pittance}.|trifle,peanuts|fortune
plagiarize v|to copy someone else's work and say it is yours|The student was caught {plagiarizing} an essay from the internet.|copy,pirate
plaintive a|sounding sad|We heard the {plaintive} cry of a lost calf.|mournful,sorrowful|cheerful
polarize v|to divide into two opposing groups|The issue has {polarized} the country.|divide,split|unite
ponderous a|slow and heavy; dull|The film was long and {ponderous}.|laboured,heavy|light
portent n|a sign that something important will happen|The dark clouds were a {portent} of the storm.|omen,sign
precept n|a rule for behaviour|He lives by the {precept} that honesty comes first.|principle,rule
precipitate v|to cause something bad to happen suddenly|The scandal {precipitated} his resignation.|trigger,cause
precocious a|showing adult abilities at a very young age|The {precocious} child was reading novels at five.|gifted,advanced|backward
predisposed a|likely to behave or suffer in a certain way|He is {predisposed} to colds.|inclined,prone
preeminent a|better or more important than all others|She is the {preeminent} expert in her field.|foremost,leading
premeditated a|planned in advance|The police said the attack was {premeditated}.|planned,deliberate|spontaneous
premonition n|a feeling that something is going to happen|She had a {premonition} that the plane would be late.|foreboding,hunch
preposterous a|completely ridiculous|The idea that he stole the money is {preposterous}.|absurd,ludicrous|sensible
prerogative n|a special right that belongs to someone|It's the captain's {prerogative} to choose the bowlers.|right,privilege
presumptuous a|doing something you have no right to do|It was {presumptuous} of him to sit in the boss's chair.|forward,bold|modest
procrastinate v|to keep delaying something you should do|If you {procrastinate} any longer, you will miss the deadline.|delay,dawdle
prodigious a|remarkably great in size or degree|He has a {prodigious} memory.|enormous,remarkable|small
profuse a|in very large amounts|He offered {profuse} apologies.|abundant,lavish|meagre
proliferate v|to increase rapidly in number|Coaching centres have {proliferated} in the city.|multiply,mushroom|dwindle
propriety n|correct and proper behaviour|She always behaves with {propriety}.|decorum,correctness|impropriety
prosaic a|ordinary and lacking imagination|He gave a {prosaic} description of the beautiful view.|dull,unimaginative|imaginative
puerile a|childishly silly|His {puerile} jokes annoyed the audience.|childish,juvenile|mature
pugnacious a|eager to argue or fight|The {pugnacious} boxer taunted his opponent.|aggressive,combative|peaceable
pulverize v|to crush into a fine powder; to defeat completely|The machine {pulverizes} the rocks.|crush,grind
qualm n|a feeling of doubt about whether something is right|She had no {qualms} about reporting the bribe.|misgiving,scruple
quandary n|a state of not knowing what to do|I'm in a {quandary} about which job to accept.|dilemma,predicament
querulous a|complaining in a whining way|The {querulous} passenger complained about everything.|whining,peevish|contented
quintessential a|being the most typical example|Masala chai is the {quintessential} Indian drink.|classic,typical
quixotic a|idealistic in an unrealistic way|His {quixotic} plan to end world hunger by Friday made us smile.|idealistic,unrealistic|practical
ramification n|a complicated result of an action|The decision will have serious {ramifications}.|consequence,repercussion
rancour n|long-lasting bitterness and resentment|He spoke without {rancour} about his old rival.|bitterness,resentment|goodwill
ransack v|to search a place roughly, often stealing things|Thieves {ransacked} the house.|loot,plunder
rebuff v|to reject an offer or friendly approach rudely|She {rebuffed} his offer of help.|reject,snub|accept
recalcitrant a|stubbornly refusing to obey|The {recalcitrant} mule refused to move.|defiant,unruly|obedient
reciprocate v|to respond to an action by doing something similar|She smiled, and he {reciprocated}.|return,repay
reclusive a|avoiding the company of other people|The {reclusive} writer rarely leaves his house.|solitary,withdrawn|sociable
recuperate v|to recover from illness or tiredness|He is {recuperating} at home after the surgery.|recover,convalesce|deteriorate
regale v|to entertain someone with stories|Grandpa {regaled} us with tales of his youth.|entertain,amuse
rehabilitate v|to help someone return to a normal life|The centre {rehabilitates} injured athletes.|restore,reform
rejuvenate v|to make someone feel or look younger and fresher|A week in the hills {rejuvenated} her.|refresh,revitalize|exhaust
relegate v|to move to a lower position|The team was {relegated} to the second division.|demote,downgrade|promote
relentlessly r|without stopping or getting weaker|It rained {relentlessly} for days.|unceasingly,persistently
repercussion n|an unintended result of an action|The decision had serious {repercussions}.|consequence,ramification
reprehensible a|deserving strong criticism|Lying to patients is {reprehensible}.|disgraceful,shameful|praiseworthy
repudiate v|to refuse to accept or be associated with something|The minister {repudiated} the claims.|reject,deny|accept
resplendent a|very bright and beautiful|The bride was {resplendent} in red and gold.|dazzling,splendid|dull
restive a|unable to stay still; restless|The crowd grew {restive} as the delay went on.|restless,uneasy|calm
resuscitate v|to bring someone back to consciousness|The lifeguard {resuscitated} the swimmer.|revive,resurrect
reticent a|not willing to talk about your feelings|She was {reticent} about her personal life.|reserved,reluctant|forthcoming
reverie n|a pleasant daydream|The doorbell broke her {reverie}.|daydream,trance
ruminate v|to think deeply about something for a long time|She {ruminated} on her choices.|ponder,brood
sagacious a|wise and showing good judgment|The {sagacious} old minister advised the young king.|wise,shrewd|foolish
sanctimonious a|acting morally superior to others|His {sanctimonious} lectures about healthy eating annoyed everyone.|self-righteous,preachy|humble
sanguine a|optimistic, especially in a difficult situation|She remained {sanguine} about her chances.|optimistic,hopeful|pessimistic
sardonic a|mocking in a grim or scornful way|He gave a {sardonic} smile.|mocking,cynical
saturate v|to make completely wet; to fill completely|The heavy rain {saturated} the fields.|soak,drench|dry
saunter v|to walk slowly and casually|He {sauntered} into class ten minutes late.|stroll,amble|hurry
scrumptious a|extremely tasty|Grandma's carrot halwa is {scrumptious}.|delicious,tasty|disgusting
scrupulous a|very careful to be honest and correct|She is {scrupulous} about paying her taxes.|meticulous,principled|careless
scrutinize v|to examine something very carefully|The examiner {scrutinized} every page.|examine,inspect
seethe v|to be extremely angry without showing it fully|She {seethed} when he took credit for her work.|fume,rage
segregate v|to separate one group from others|Waste should be {segregated} into wet and dry.|separate,isolate|integrate
serendipity n|finding good things by chance|Meeting her old friend in Paris was pure {serendipity}.|chance,luck
servile a|too eager to serve or please others|His {servile} manner embarrassed his colleagues.|obsequious,submissive|assertive
shackle v|to restrain with chains; to limit|He felt {shackled} by his debts.|chain,restrict|free
skittish a|nervous and easily frightened|The {skittish} horse jumped at every sound.|jumpy,nervous|calm
snobbish a|looking down on people of a lower class|The {snobbish} guests ignored the waiters.|haughty,superior|humble
soporific a|making you sleepy|The lecture had a {soporific} effect on the students.|sleep-inducing,dull|stimulating
sporadically r|now and then, at irregular times|He visits us {sporadically}.|occasionally,intermittently|regularly
squabble v|to argue noisily about something unimportant|The children {squabbled} over the last biscuit.|bicker,quarrel
squalid a|very dirty and unpleasant|The workers lived in {squalid} conditions.|filthy,wretched|clean
squander v|to waste money or opportunities|He {squandered} his savings on gambling.|waste,fritter away|save
stealthily r|quietly and secretly|The cat moved {stealthily} towards the bird.|secretly,furtively
stipulate v|to demand something as part of an agreement|The contract {stipulates} payment within a month.|specify,require
strident a|loud and harsh; forceful in expressing opinions|She is a {strident} critic of the government.|harsh,vociferous|soft
stupendous a|extremely impressive|The view from the top was {stupendous}.|amazing,astounding|ordinary
stymie v|to prevent progress|Lack of funds {stymied} the project.|hinder,thwart|help
subjugate v|to bring under complete control; to conquer|The empire {subjugated} the neighbouring tribes.|conquer,oppress|liberate
suffocate v|to have difficulty breathing; to die from lack of air|The smoke almost {suffocated} them.|smother,choke
superfluous a|more than is needed|Delete any {superfluous} words from your essay.|unnecessary,excess|essential
supersede v|to replace something older|Smartphones have {superseded} old pagers.|replace,succeed
surreptitious a|done secretly|He took a {surreptitious} look at his phone during the meeting.|secret,stealthy|open
sycophant n|a person who flatters powerful people to gain favour|The boss was surrounded by {sycophants}.|flatterer,toady
taciturn a|saying very little|The {taciturn} farmer answered with a nod.|quiet,reserved|talkative
tactful a|careful not to upset people|It was {tactful} of him not to mention her divorce.|diplomatic,considerate|tactless
tantalize v|to tease someone with something they cannot have|The smell of biryani {tantalized} the hungry guests.|tease,tempt
tantamount a|equal in effect to something|Refusing to help would be {tantamount} to betrayal.|equivalent,equal
teem v|to be full of moving people or animals|The river {teems} with fish.|swarm,abound
temerity n|too much confidence; rude boldness|He had the {temerity} to criticize his own guest.|audacity,nerve|timidity
tempestuous a|full of strong emotions; stormy|They had a {tempestuous} relationship.|stormy,turbulent|calm
threadbare a|thin and worn out from use|He wore a {threadbare} coat.|worn,frayed|new
torpid a|slow and inactive|The heat made everyone {torpid}.|sluggish,lethargic|lively
torrential a|falling heavily and fast|{Torrential} rain flooded the streets.|heavy,pouring|light
tranquillity n|calm and peace|We enjoyed the {tranquillity} of the hills.|peace,serenity|turmoil
transgress v|to break a rule or moral law|He {transgressed} the rules of the club.|disobey,violate|obey
transitory a|not permanent|The pain was {transitory}.|temporary,fleeting|lasting
trepidation n|fear or worry about what may happen|She entered the exam hall with {trepidation}.|anxiety,apprehension|confidence
truculent a|eager to argue or fight|The {truculent} customer shouted at the staff.|aggressive,belligerent|gentle
trudge v|to walk slowly and heavily|We {trudged} through the deep snow.|plod,tramp
umbrage n|a feeling of offence or annoyance|He took {umbrage} at the suggestion that he was lazy.|offence,resentment
unabashed a|not embarrassed or ashamed|She is an {unabashed} fan of cheesy romances.|unashamed,shameless|embarrassed
unassuming a|modest and not wanting attention|Despite his fame, he is quiet and {unassuming}.|modest,humble|pretentious
unbecoming a|not suitable or proper|Such rudeness is {unbecoming} of a teacher.|unseemly,improper|fitting
unbridled a|not controlled|The children ran with {unbridled} joy.|unrestrained,uncontrolled|restrained
uncouth a|rude and lacking good manners|His {uncouth} behaviour shocked the guests.|boorish,crude|refined
undaunted a|not discouraged by difficulty|{Undaunted} by the rain, the fans kept cheering.|fearless,resolute|discouraged
underscore v|to emphasize something|The accident {underscores} the need for safer roads.|emphasize,stress
unequivocal a|completely clear, with no doubt|Her answer was an {unequivocal} no.|clear,definite|ambiguous
unfathomable a|impossible to understand|His sudden anger was {unfathomable}.|incomprehensible,baffling|understandable
unfettered a|free and not restricted|The press should have {unfettered} access to information.|unrestricted,free|restricted
unflappable a|staying calm in a crisis|Our {unflappable} pilot landed safely in the storm.|calm,composed|excitable
ungainly a|awkward and clumsy|The baby giraffe took a few {ungainly} steps.|clumsy,awkward|graceful
unruffled a|calm and not upset|She remained {unruffled} by the criticism.|calm,composed|agitated
unsavoury a|unpleasant or morally offensive|He has some {unsavoury} friends.|unpleasant,disreputable|wholesome
unseemly a|not proper or suitable|There was an {unseemly} scramble for the free food.|improper,unbecoming|decorous
unwitting a|not knowing or intending|She was an {unwitting} accomplice in the scam.|unaware,unknowing|deliberate
urbane a|polite, confident and sophisticated|The {urbane} diplomat charmed everyone.|suave,polished|boorish
utilitarian a|designed to be useful rather than beautiful|The building is plain and {utilitarian}.|practical,functional|decorative
vacillate v|to keep changing your mind|He {vacillated} between the two job offers.|waver,hesitate|decide
vandalize v|to damage property on purpose|Someone {vandalized} the bus stop last night.|deface,wreck
vanquish v|to defeat completely|The hero {vanquished} the demon.|defeat,conquer|surrender
vehement a|showing strong feeling|She was {vehement} in her denial.|passionate,forceful|mild
venerate v|to respect deeply|The villagers {venerate} the old banyan tree.|revere,worship|despise
verbose a|using far more words than are needed|His {verbose} report could have been half the length.|wordy,long-winded|concise
vestige n|a small remaining trace of something|Not a {vestige} of the old fort remains.|trace,remnant
vicarious a|felt through someone else's experience|Parents get {vicarious} pleasure from their children's success.|indirect,second-hand|direct
vilify v|to say very bad things about someone|The press {vilified} the referee after the match.|denigrate,defame|praise
vindicate v|to prove someone right or not guilty|The new evidence {vindicated} the scientist.|clear,justify|incriminate
vindictive a|wanting revenge|His {vindictive} ex-partner spread lies about him.|vengeful,spiteful|forgiving
vivacious a|lively and full of energy|Her {vivacious} personality made her popular.|lively,bubbly|dull
vociferous a|expressing opinions loudly and forcefully|The plan faced {vociferous} opposition.|loud,vocal|quiet
voracious a|wanting a great amount of food or something else|She is a {voracious} reader.|insatiable,ravenous
wanderlust n|a strong wish to travel|Her {wanderlust} took her to thirty countries before she turned thirty.|restlessness
warily r|cautiously, watching for danger|The dog approached the stranger {warily}.|cautiously,carefully|carelessly
wholeheartedly r|completely and sincerely|I {wholeheartedly} agree with you.|fully,sincerely|half-heartedly
wistfully r|with a sad longing|She looked {wistfully} at the old photographs.|longingly,nostalgically
wrangle v|to argue for a long time|They {wrangled} over the price for an hour.|argue,quarrel|agree
`;

export type Pos = 'n' | 'v' | 'a' | 'r';

export const POS_NAME: Record<Pos, string> = { n: 'noun', v: 'verb', a: 'adjective', r: 'adverb' };

export const LEVELS = ['Everyday', 'Intermediate', 'Advanced', 'Expert'] as const;

export interface Entry {
  readonly word: string;
  readonly pos: Pos;
  readonly def: string;
  /** The example sentence, the word marked in braces (may be ''). */
  readonly ex: string;
  readonly syn: readonly string[];
  readonly ant: readonly string[];
  /** 0 Everyday, 1 Intermediate, 2 Advanced, 3 Expert. */
  readonly level: number;
}

const list = (s: string): string[] =>
  s
    .split(',')
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);

function parse(text: string, level: number): Entry[] {
  const out: Entry[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const [head = '', def = '', ex = '', syn = '', ant = ''] = line.split('|');
    const m = /^([a-z]+) ([nvar])$/.exec(head.trim());
    if (!m || !def.trim()) continue;
    out.push({ word: m[1]!, pos: m[2] as Pos, def: def.trim(), ex: ex.trim(), syn: list(syn), ant: list(ant), level });
  }
  return out;
}

// Parsed the first time a match needs it, not at startup.
let levels: Entry[][] | null = null;
let all: Entry[] | null = null;
let index: Map<string, Entry> | null = null;

function load(): Entry[][] {
  if (!levels) {
    const seen = new Set<string>();
    levels = [EVERYDAY, INTERMEDIATE, ADVANCED, EXPERT].map((text, i) =>
      parse(text, i).filter((e) => {
        if (seen.has(e.word)) return false;
        seen.add(e.word);
        return true;
      }),
    );
  }
  return levels;
}

/** Every word, easiest level first. */
export function lexicon(): readonly Entry[] {
  return (all ??= load().flat());
}

/** The words of one level (0 Everyday … 3 Expert). */
export function byLevel(level: number): readonly Entry[] {
  return load()[Math.max(0, Math.min(3, Math.floor(level)))] ?? [];
}

/** The entry for a word, by its exact (lower-case) spelling. */
export function lookup(word: string): Entry | undefined {
  index ??= new Map(lexicon().map((e) => [e.word, e]));
  return index.get(word);
}
