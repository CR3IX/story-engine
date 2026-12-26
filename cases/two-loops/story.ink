// TWO LOOPS. Case 1. Source of truth: docs/story-bible.md
// Knots the engine calls: intro, after_<puzzleId>, finale.
// Puzzle chain: kolam > sweets > slippers > notes > practice > cake > wardcall > tracker > timelapse > whose_hand (board, then riddle)
// v10: ten visual riddles and the finale, one consolidated spec: docs/riddles-v10.md (proof tools/puzzle-checks/two-loops-v10.ts).
// Global setting (Dec 26): Pond Lane, an unnamed river town. Changes listed in docs/global-adaptation.md.
// Only Gran, Lena and Uncle Marco call the player Sparrow. Everyone else uses {name}, which the engine sets.

VAR name = "Sam" // fallback only; the engine sets the player's chosen name

=== intro ===
Chapter 1 · Two Loops #title #recap:Gran sent you a frightened voice note last night, and this morning the lane says she ran off with everyone's savings.
6:40 am. The bus stand. #note #img:bus_stand
Your phone died somewhere past the tunnels. The kiosk's charging board brings it back. #note
It buzzes, and keeps buzzing. #note
11 missed calls. Gran. 9:42 to 9:57 pm. #note
Your grandmother, who has never once called anyone twice. #note
One voice note. #note
Sparrow, pick up... the TV says a bus from the capital has gone over on the river road... #speaker:Gran
I'm coming. Wait for me. #speaker:Gran
Then the lane group loads. #note #img:lane_chat
Teacher Ada left at dawn with the circle tin. #speaker:No. 9
Police at 10. #speaker:No. 14
The circle is the whole lane's savings: everyone pays into one tin each month, and each month one family takes the pot. Gran keeps the tin. #note
* [Call Gran]
  Switched off. #note
* [Call Uncle Marco]
  Busy. Then busy again. #note
- A taxi horn, twice. #note
Come, come. {name}, get in. Your uncle sent me. #speaker:Tomas
Tomas. He drives Gran to her blood-pressure doctor in the city every month and collects the circle money every week. #note
* [What's going on, Tomas?]
  The circle families say she ran with the money. #speaker:Tomas
  Teacher Ada can't run for a bus. Her knee. #speaker:Tomas
* [Did she really take the tin?]
  The tin's gone. She's gone. People are adding it up. #speaker:Tomas
  She taught me fractions for free when I was fourteen. I still can't do them. Not her fault. #speaker:Tomas
- Seven minutes of potholes, then the lane down to the old town pond. #note #img:tank_lane
Every morning of your life, Gran's step has had a chalk pattern on it: a grid of dots and one line looping round them, drawn before sunrise. Fifty years, every day. #note
Half the street is at her gate. #note
Her doorstep, under twenty pairs of feet. #note #img:doorstep
On the gate above it hangs her little chalk slate: one big pattern, letters round its edge, a star at one corner, and her magnifier hanging from the string. #note
My daughter's wedding is this month. That tin is her wedding. #speaker:No. 9 #img:chit_notice
Lena from two doors down is in her parked car with the door open, ringing bus depots. #note
North depot? Seventy-five, grey hair, maroon cardigan, walks slowly. #speaker:Lena #img:car_interior
No? Please ask the drivers on the first buses. I'll hold. #speaker:Lena
She sees you and lifts a hand. #note
Sparrow. I've tried every depot from here to the capital. #speaker:Lena
Uncle Marco is pacing the lane with a phone at each ear. #note
Ma can't run! She can't climb her own stairs! #speaker:Uncle Marco
Someone tugs your sleeve. Kai, the boy who brings the lane its milk, crates still on his bike. #note
{name}. Gran's pattern is wrong. #speaker:Kai
* [Wrong how?]
  Her line never stops. Not once. #speaker:Kai
* [It's chalk. People walked on it.]
  That's why you have to look properly. #speaker:Kai
- Kai points at the slate. #note
She drew that for you yesterday. "Sparrow - from my star, round my line, home again." #speaker:Kai
Gran's rule: one line, and back where it started. Where strands cross, you go straight on. #speaker:Kai
-> DONE

=== after_kolam ===
FRIDGE. Under her magnifier, the joint below the star isn't two curves touching. The strands cross, very flat. Straight on, and her line passes six letters before it comes home. #note
The other six letters sit on a second line. She hid two lines in one pattern. #note
Then you trace the step the same way. Today's line comes home after eight slabs, and there's another one beside it. #note
Two loops. #speaker:Kai
Most people's dot patterns come out as two loops. Three. Ten. #speaker:Kai
Hers is one line. Around every dot and back where it started. That's her rule. #speaker:Kai #img:sikku_demo
Fifty years on this step and never two. #speaker:Kai
* [So someone else drew it.]
  Kai looks at his milk crates and says nothing. #note
* [Maybe her hand shook.]
  Her hand doesn't shake. Her knee does. #speaker:Kai
- {name}. Come inside before Dad's call ends and he starts on you. #speaker:Noor
Noor, your cousin, in the doorway. She lives upstairs at Gran's and is on her third try at her accountancy finals. #note
The fridge? She was very pleased with herself all evening. #speaker:Noor
-> DONE

=== after_sweets ===
ROUGE. Every truffle counted, even the ones behind. And where there are crumbs on top, somebody ate the top one. #note
The good sweets are in her rouge? #me
Her powder box. She hasn't worn rouge since I was born. Nobody looks in there. #speaker:Noor
Gran's old powder box, on the hall dresser. You lift the lid. #note #img:kumkum_box
The rouge pot is cracked, and red dust has got into everything. A paper bag of toffees: SPARROW. NOT NOOR. #note
She's written that on every bag since I was six. #speaker:Noor
Inside the lid, the little brass hook where the tin key hangs. #note
Nothing hangs on it. Red dust all round it. #note
She takes the key out of this box at every circle meeting. In front of everyone. #speaker:Noor
Uncle Marco has come in, both phones in one hand. #note
So the family knows. The circle knows. Half the lane knows. #speaker:Uncle Marco
* [That narrows nothing.]
  It narrows it to people who've stood in this hall. #speaker:Noor
* [Whoever opened the tin knew this box.]
  Better than they knew her step. #speaker:Noor
- Someone who knew this house drew a stranger's pattern on her step. #note
And walked off with the month's circle money. #note
* [Who saw her last?]
- Chapter 2 · Who Was Awake #title #recap:Gran's step has a two-loop pattern she would never draw, and whoever opened the savings tin knew where its key hung.
Me. At ten. #speaker:Lena
Lena is at the gate now, phone still in her hand. #note
She came to my door crying. #speaker:Lena
The TV said a bus from the capital had gone over on the river road, and you weren't picking up. #speaker:Lena
I sat her down. Gave her water. Told her buses don't fall over every night, Sparrow's phone is just dead. #speaker:Lena
It was, wasn't it? #speaker:Lena
* [Past the tunnels.]
* [No charging port. Nine hours.]
- I walked her home at quarter past ten. #speaker:Lena
She said if you hadn't called by morning, she'd go to the capital herself. #speaker:Lena
And you didn't call me? #speaker:Uncle Marco
I did. Your number doesn't exist any more, Marco. #speaker:Lena
Uncle Marco opens his mouth, shuts it, and looks at his second phone. #note
...New number. #speaker:Uncle Marco
I posted her birthday wish at midnight. I thought she'd wake up to it. #speaker:Lena #img:midnight_status
And the rest of you? #me
Asleep. #speaker:Tomas
I dropped the cake off at nine-thirty and went home. Across the river. Ask my wife. #speaker:Uncle Marco
Noor? She was right upstairs. #me
Headphones. Asleep by half past eleven. #speaker:Noor
Then she checks her phone, and her face changes. #note
Two missed calls. Gran. 9:52. 9:54. #speaker:Noor #img:divya_calls
Study mode. Nine to six. It silences everything. #speaker:Noor
I saw them at six. That's why I came down. #speaker:Noor
She can't do the stairs. She called up to me and I had headphones on. #speaker:Noor
Kai is looking at the phone in Noor's hand, not at Noor. #note
That's the page. The one that posts Gran's pattern every morning. #speaker:Kai
It put up two loops at 6:02. Everyone in the comments is saying it. #speaker:Kai
...Fine. It's mine. #speaker:Noor
There's an old phone taped to my window grille. It photographs the step at six and posts it. I haven't looked at a post since New Year. #speaker:Noor
Two hundred thousand people love her patterns. She doesn't know. #speaker:Noor
Here. This week. Same phone, same minute, from my window above the door. #speaker:Noor
Under the posts, her followers play their morning game in the comments. #note
Her line goes round whatever's sitting on the step. Always. #speaker:Kai
They count things. I never asked them to. #speaker:Noor
-> DONE

=== after_slippers ===
AHEAD. Count the empty bends too: the cat, the dog, gone by six. Not the milk and the paper lying on top. #note
Sunday to Wednesday her line went round her slippers. Today it runs straight through their corner. #note
Left one's pinned. Since spring. The strap kept slipping. #speaker:Noor
Her slippers went ahead of the chalk. The corner was empty when this one went down. #me
So she wasn't home at dawn. #speaker:Noor
She went in the night. #speaker:Tomas
In the night? With that knee? To where? #speaker:Uncle Marco
Then he turns. #note
Lena. You've got a car. #speaker:Uncle Marco
Sat her down. Gave her water. #speaker:Rosa
Rosa from No. 9, whose daughter's wedding money is in that tin, has her arms folded. #note
I heard you two at ten, Lena. The whole lane heard. That wasn't water. #speaker:Rosa
Lena looks at the ground for a long moment. #note
We argued. #speaker:Lena
She wanted me to drive her to the city. Right then. #speaker:Lena
I said no. I don't drive after dark. Not since August. #speaker:Lena
My eyes. Cataracts, both of them. The doctor wants to operate. I said next year. #speaker:Lena
The parents I tutor for don't know. Sofia doesn't know. #speaker:Lena
She said I'd become someone who counts kilometres while her teacher cries. I said things back. Then I walked her home. #speaker:Lena
* [Is that true, Tomas?]
  It's true. #speaker:Tomas
* [Say nothing.]
  Tomas answers anyway. #note
- November. A wedding up at the Hill. I drove her own car home for her because she couldn't see the road. #speaker:Tomas
Poor thing. #speaker:Rosa
Rosa unfolds her arms. #note
Then Teacher Ada went alone. With the tin? Gran? #speaker:Noor
Noor shakes her head. #note
She'd never touch circle money. Unless she owed someone and couldn't bear to. #speaker:Noor
Noor fetches the circle book from the lid of the powder box and opens it on the wicker stool, next to the old phone. #note
Her circle book. What she owes goes on the back page. #speaker:Noor
The back page is two words, PAY THE, over a block of capitals. On the facing page, the register: every house, every month, a tick for each payment. #note
She writes it so I can't read it. #speaker:Noor
Only you'd bother. #speaker:Noor
-> DONE

=== after_notes ===
The register is her grille. The unpaid boxes are windows on her square, and pencil is only a promise. #note
PAY THE ARTIST. #note
No. 5's last three months: two empty boxes and one pencil promise. Tomas looks at his feet. #note
On the page before, last quarter's square, with her answers written under it: MARCO NO CAR. NOOR NOT ACCOUNTS. SOFIAS FEES. #note
What artist? Gran doesn't buy art. #speaker:Noor
Kai has gone red to the ears. #note
No car? My car is at the garage. #speaker:Uncle Marco
Since Tuesday? #speaker:Noor
Uncle Marco doesn't answer. #note
Noor reads her own line again and goes quiet. #note
I never told her. #speaker:Noor
* [Sofia's fees?]
  Lena answers before you finish. #note
* [Look at Lena.]
  Lena has already seen it. #note
- She offered to help with Sofia's fees. I said no. She's done enough for my family. #speaker:Lena
Sofia got into medicine this year. Gran told the whole bakery queue. On marks, she kept saying. #speaker:Noor
Lena smiles a little, and says nothing. #note
A shout from the lane corner. #note
Tomas has gone to move his taxi. He comes back dragging something out of Kai's shed. #note
The circle tin. #note #img:tin_found
Empty. The key still in its padlock. And on the lid, white fingerprints of chalk. #note
Under the boy's milk crates. #speaker:Tomas
Who carries a bag of chalk on his bike every morning? #speaker:Tomas
Every head turns. #note
...Me. #speaker:Kai
* [Kai?]
- Chapter 3 · The Tin #title #recap:Gran left before dawn, the empty tin turned up in Kai's shed with chalk on the lid, and Kai says his book will clear him.
He's been practising her patterns. A whole book of them, in that shed. #speaker:Tomas
He drew it. He took it. #speaker:Tomas
Tomas, he's seventeen. Let him talk. #speaker:Lena
I didn't draw today's. #speaker:Kai
Not my pages. Her page. All of it. #speaker:Kai
He holds up his book, open at Wednesday: "LAST ONE. TOP LEFT." #note
Noor scrolls her page back to September and screenshots the whole grid. #note
-> DONE

=== after_practice ===
Big pattern, small pattern. Ninety mornings, and her whole page spells GHOST, as of Wednesday. #me
Then two posts went on top. Today's two loops. And a reel at 1:40 last night. #note
My reel. The first thing I've posted myself since New Year. #speaker:Noor
I planned it from September. Big or small, every morning. She calls me her ghost. #speaker:Kai
Thursday's was going to be her birthday pattern. One line. #speaker:Kai
He fans the book open. Every page before it is one line too. The last page is today's two loops, copied, with question marks. #note #img:selvam_book
Since her knee. Last March. #speaker:Kai
I draw her pattern at 4:45, before anyone's up. She pays me fifty a week. She made me swear. #speaker:Kai
Fifty years she drew that step herself. She didn't want the lane to know she'd stopped. #speaker:Kai
So for a year my page has been posting a milk boy. #speaker:Noor
Eleven months. #speaker:Kai
...Eleven months. #speaker:Noor
This morning I came at 4:46. Not 4:45. It was already there. Wrong. #speaker:Kai
I copied it to show her. I didn't knock. I thought she'd tried it herself and gone back to bed. #speaker:Kai
The shed's never locked. Anyone can put a tin under the crates. #speaker:Kai
Then he looks at Tomas. #note
And at 4:50 a taxi came into the lane with its lights off. #speaker:Kai
Lots of taxis in this town. #speaker:Tomas
Flower sticker on the back window. Broken tail light. #speaker:Kai
Tomas does not look at his broken tail light. #note
Ask Marco why her landline's dead. I rang it at 6:20. Nothing. #speaker:Tomas
Lines die. It's the phone company. #speaker:Uncle Marco
Dad sent us two cake photos last night. #speaker:Noor
"Cake in fridge. Surprise tomorrow. Don't tell Ma." #speaker:Noor
One of the cake, one of the box. The handset's on its cradle. The cord runs out of the bottom of the picture, towards wherever he was standing. #note
The TV's off. Look at the TV. #speaker:Noor
-> DONE

=== after_cake ===
In the black TV, the wall behind him. In the first photo the plug is in. In the second it's on the floor. And the clocks are backwards: 9:21, then 9:33. #note
Uncle Marco looks at the photo for a long time. #note
I pulled it. #speaker:Uncle Marco
* [Why?]
* [Uncle Marco.]
- The debt collectors have this number. I put it on a loan form in 2019. #speaker:Uncle Marco
No job since October. I still leave the house at nine with a packed lunch. They took the car on Tuesday. #speaker:Uncle Marco
They ring at night. I didn't want her to hear it. Not this week. Not on her birthday. #speaker:Uncle Marco
He takes out the second phone. The new number. #note
They found this one too. So after nine it rejects everything. #speaker:Uncle Marco
Three missed calls. Ma. 9:44, 9:47, 9:50. #speaker:Uncle Marco
He sits down on the step, next to the loops. #note
Dad. #speaker:Noor
He gets up, goes inside and pushes the plug back into the wall. #note
The phone rings at once. #note
Once. #note
Then nothing. #note #img:caller_id
The caller ID has been cracked since last winter. A crack runs right across the glass, and half the bars are dark. #note
* [Who rang?]
- Chapter 4 · The Ward #title #recap:Kai draws Gran's pattern in secret, Uncle Marco cut her phone line to hide his debts, and when he plugged it back in a half-lit number rang once.
Her blood-pressure file is on the fridge. Riverside General, in the city. It only lists Enquiry and Casualty. #speaker:Noor #img:bp_file
She sees her doctor there every month. I drive her. #speaker:Tomas
Enquiry won't know who rang. Read the number off that thing. #speaker:Uncle Marco
The city's another area code. It goes first. #speaker:Noor
-> DONE

=== after_wardcall ===
Top-left bars dead on one piece of glass, bottom bars dead on the other. 04362, then 156903. #me
You dial. It rings twice. #note
Female Ward 7. #speaker:Nurse
* [Ada? Seventy-five, grey hair, maroon cardigan?]
- Ada M.? Yes. Admitted 12:50. #speaker:Nurse
Blood pressure very high. She fainted downstairs in casualty. #speaker:Nurse
She's safe. Sedated. She'll sleep till noon. #speaker:Nurse
Doctor wants a scan. Maybe a small stroke. Maybe not. #speaker:Nurse
You sit down on the step. The loops are under your feet. #note
Uncle Marco takes the phone and can't say anything into it. #note
We've been ringing the number in her file every half hour. Dead. #speaker:Nurse
She came in with one slipper. The right. The other must be in whatever brought her. #speaker:Nurse
* [Who brought her in?]
- Someone signed as attender. It's in Matron's register. I'm sending you the page. #speaker:Nurse
Matron will ring you after rounds. #speaker:Nurse
The photo comes through. A register stub, a tea ring, a scrawl. #note #img:register_stub
She's alive. Oh, she's alive. #speaker:Rosa
Thank God. #speaker:Lena
Lena's phone rings. She steps to the gate with it. #note
Monday. Yes. I said Monday. #speaker:Lena
How did she even get to the city? #speaker:Noor
One slipper. Whatever brought her. #note
Every eye goes to Tomas's taxi. #note
4:50. Lights off. #speaker:Kai
Fine. Fine. FINE. #speaker:Tomas
My finance company fitted a box in the taxi. It knows where I've been better than my wife does. #speaker:Tomas
The free app only puts a dot on the map every two minutes. No times, nothing. #speaker:Tomas
You're the one who went to college, {name}. #speaker:Tomas
-> DONE

=== after_tracker ===
Pearl. Then once round the pond, clockwise: the dots keep to the left lane all the way. Ivy, Linden, Garden, Rose, Isla, Maple. Summit. Then the Hill stand. #me
PILGRIMS. Not patients. #me
Never her lane. Never the city road. Thirty-four kilometres all night. #me
Guesthouse runs. The midnight train brings pilgrims for the sunrise climb up the Hill. Station to guesthouse, fifteen a head. #speaker:Tomas
I'm three months behind on my own share. I collect everyone's money and I can't pay mine. #speaker:Tomas
You know how that looks. #speaker:Tomas
I sleep in the taxi at the Hill stand. Lights off coming home, so my wife sleeps. #speaker:Tomas
9:08. Your phone. A city number. #note
Matron, Ward 7. You're family? #speaker:Matron
* [I'm her grandchild.]
  Hm. Another one. #speaker:Matron
* [Yes.]
- Attender signed at 12:55. Relation: granddaughter. Name's a scrawl. No phone number. #speaker:Matron
Mask, a scarf over her head. Left at three. #speaker:Matron
Granddaughters ask the doctor a hundred questions. This one asked nothing. I didn't believe her. But it was one in the morning, and we only let family stay. #speaker:Matron
The lane turns, very slowly, to Noor. #note
Granddaughter. #speaker:Uncle Marco
You have a key. You know the box. You need money for whatever comes after accountancy. #speaker:Uncle Marco
You said you were asleep at eleven-thirty. #speaker:Uncle Marco
And your page posted a video at 1:40 last night. "Night session." #speaker:Uncle Marco
A taxi to the city is eighty on the meter. Out of a tin of three thousand. #speaker:Tomas
I lied about sleeping. Not about this. #speaker:Noor
{name}. I didn't. #speaker:Noor
* [Then show me.]
- Chapter 5 · Before Ten #title #recap:Gran is safe in Ward 7, Tomas's taxi never came near her, and the attender who signed as granddaughter has the lane looking at Noor.
The video I posted is a crop. Just my hands. #speaker:Noor
The raw file's two hours. The window's in it. #speaker:Noor
I was at my desk the whole time. #speaker:Noor
My laptop died at 1:30, but it saves a still every twenty-four minutes. #speaker:Noor
The whole folder comes through on your phone. Seven stills, in a jumble. #note
-> DONE

=== after_timelapse ===
In order: the sketch fills in, the battery drops, the coil burns down, the coffee goes down. One sitting. #me
And one letter on her screen each time. D. E. S. I. G. N. #me
That's another night. #speaker:Uncle Marco
* [The moon.]
- Six of them have no moon in the window at all. Last night's was full, straight overhead. #me
The seventh has a half moon, low over the fig tree. #me
That one's last Wednesday. The laptop keeps the last still of every session. I hadn't opened the file since. #speaker:Noor
From 11:30 to 1:30 you were at this desk. The register was signed forty kilometres away at 12:55. #me
Noor lets out a breath she seems to have held since nine. #note
DESIGN. It's the cover of my portfolio. For design school. #speaker:Noor
Also, I'm quitting accountancy. Since we're all sharing. #speaker:Noor
...We'll talk. #speaker:Uncle Marco
Noor's phone rings. Mama. #note
Mama? ...He's here. ...What men? #speaker:Noor
She lowers the phone. #note
Dad. Mama says you never came home. Two men sat at our gate till midnight. #speaker:Noor
I rang you at 6:10. You were at this gate by 6:12. #speaker:Noor
From across the river. #speaker:Rosa
Uncle Marco sits down hard on the step. #note
* [Where were you, Uncle Marco?]
* [Say nothing.]
- The bandstand. By the pond. End of this lane. #speaker:Uncle Marco
My wife texted at 9:50 that they were at the gate. I couldn't walk past them into my own house. #speaker:Uncle Marco
So I slept on the boards. Fifty steps from her door. #speaker:Uncle Marco
Fifty steps, and I'd turned my phone against her. #speaker:Uncle Marco
I heard a car door. Around four. I was half asleep. #speaker:Uncle Marco
A car. #speaker:Rosa
At four? The bakery vans load at the pond at four every morning. #speaker:Rosa
And don't look at Lena. She doesn't drive at night. We all heard her. #speaker:Rosa
Lena looks at her hands. #note
Maybe some kind woman found Teacher Ada at the bus stand and took her on the night bus. Granddaughter, because wards only keep family. #speaker:Tomas
And someone in this lane used the night. #speaker:Tomas
The son who pulled her line. Who turned his phone against her. Who has no job, and a key, and slept fifty steps away. #speaker:Rosa
I can't even draw her pattern! #speaker:Uncle Marco
Neither could whoever drew that one. #speaker:Rosa
9:50. A police car noses into the end of the lane. #note
The circle families are sitting on Gran's step, on top of the loops. #note
Sparrow. You know me. #speaker:Uncle Marco
* [Give me five minutes.]
- Everything you've found. Every picture since 6:40. #note
Whose hand? #note
-> DONE

=== finale ===
Whose Hand #title
A blue slipper with a safety pin, on the passenger mat of a grey hatchback. #note
The loops from the step, turned a quarter: the knot sticker on its dashboard. #note
Rouge on the gear knob. Chalk on the steering wheel. A stethoscope on the seat. Eighty-one kilometres on the trip meter: the city and back. #note
The zigzag closes on a pale green slip. Two half trees make one. #note
And the midnight photo: a car on a road that Noor's window saw empty, and Uncle Marco at the gate with a cake he brought at quarter past nine. #note
Seven pieces in one car. From the left, one letter further into each: C. H. E. A. T. E. R. #note
At 6:15 the lane wrote "Teacher Ada". Same letters. Wrong word. #note #img:car_reveal
And across the tear, in blue capitals, the attender's name. LENA. #note
You walk to the fig tree. #note
Lena is in the driver's seat with the door open, her phone face down in her lap. #note
Attender pass. Female Ward 7. #me
She doesn't look at it. #note
* [Your midnight photo has your car under this tree.]
- Noor's window had this spot empty from 11:30. #me
You posted it at midnight. You took it before you left, when the banner was new. #me
Uncle Marco is in it, at Gran's gate with the cake. That was quarter past nine. #me
Lena is quiet for a long time. #note
I posted it from the casualty corridor. #speaker:Lena
It was her birthday. I'd promised the old students. #speaker:Lena
I told you I don't drive at night. I don't. #speaker:Lena
Last night I did. Forty kilometres behind a lorry's tail lights, because she was shaking. #speaker:Lena
The list didn't have your name. She laughed. Then she fell. #speaker:Lena
* [You could have told someone.]
  I tried. #speaker:Lena
* [You rang every depot this morning.]
  I had to be seen looking. Every time they said no, I was glad. #speaker:Lena
  And I hated that I was glad. #speaker:Lena
- When she laughed, she made me promise. Nothing in the lane group. She'd be home for breakfast and nobody needed to know she'd come running. #speaker:Lena
After she fell, I rang the house four times. Dead. Marco's number, gone. You, switched off. #speaker:Lena
At 1:40 I typed the whole night into the lane group. Every word. #speaker:Lena
I didn't send it. #speaker:Lena
The doctor said maybe a small stroke. She might not remember the night. #speaker:Lena
I sat with her till three. Her handbag in my lap. Her house key in it. #speaker:Lena
Sofia's fees are due on Monday. Her place was never marks. We paid for it. #speaker:Lena
She offered to help. To take it I'd have had to tell her. She told the whole bakery queue it was marks. #speaker:Lena
So say it, Sparrow. Cheater. I've said it to myself every day since we paid. #speaker:Lena
I can't draw her pattern. Nobody can. #speaker:Lena
So I copied the one I look at in every traffic jam. #speaker:Lena
* [Uncle Marco heard a car door at four.]
  That was me. #speaker:Lena
  And I let them laugh at him for it. #speaker:Lena
* [Where's the money?]
  All of it is safe. #speaker:Lena
- In the boot. Sofia's old school bag. I haven't touched a note. #speaker:Lena
She gives you Gran's handbag. Her phone, switched off. Her house key. #note
10:00. #note
The circle families count it on the step. It's all there. #note
Rosa counts it twice, then sits down on the step and covers her face. #note
Uncle Marco tells the police his mother is in Ward 7. The police car turns round. #note
The city? #speaker:Tomas
Pilgrim rate. #speaker:Tomas
Noon. Female Ward 7. #note #img:ward_noon
The scan is clear. Just her blood pressure, and the tablet she skipped at ten. #note
Don't tell the doctor about the tablet. #speaker:Gran
Your phone, Sparrow. #speaker:Gran
* [Died past the tunnels.]
- Eleven times I called. #speaker:Gran
* [I know.]
- Did they find the tin? #speaker:Gran
All of it. #me
She looks out of the window for a while. #note
Lena held my hand till three. #speaker:Gran
* [And then?]
- Then she went home and drew my pattern. Badly. #speaker:Gran
Gran wouldn't let anyone press charges. Lena sold the grey hatchback to pay Sofia's instalment, told Sofia the truth about her place, and stopped tutoring in the lane. Sofia stayed in medical school. #note
Next morning, 4:45, Kai draws one line on the step. #note #img:epilogue_step
At 6:02 the page posts it, and for once Noor writes a caption: his name. #note
-> DONE
