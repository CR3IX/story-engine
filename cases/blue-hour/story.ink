// THE BLUE HOUR. Case 2. Source of truth: docs/blue-hour-bible.md; evidence: docs/blue-hour-evidence.md
// Knots the engine calls: intro, after_<evidenceId>, finale.
// Evidence chain: glare > logbook > spoon > bootprints > storecam > tape > calliper > yardcam > bidform > caseboard (final)
// Proof: npx tsx tools/puzzle-checks/blue-hour.ts (checks knots, evidence order, voice ids, calls, and that no answer appears early)
// Voices (case.json): Margit bf_emma, Felix am_adam, Ines af_nicole, Kofi am_michael, Theo bm_lewis, Yuki af_sky, Arthur bm_george.

VAR name = "Sam" // fallback only; the engine sets the player's chosen name

=== intro ===
Chapter 1 · Not the painting #title #recap:Friday, 07:52. A famous painting goes under the hammer tomorrow. Someone has just found out it isn't the painting. #music:noir_low
Friday. 07:52.
Rain on the tram window. Your phone lights up.
Incoming call: Margit Ashgrove #call:Margit
Detective? Margit Ashgrove. Ashgrove's, on the canal. Arthur Penrose gave me your number. #speaker:Margit #incall #voice:margit_call_01
We sell The Blue Hour tomorrow at eleven. Ottilie Brandt, nineteen eleven. Estimate one point two million. #speaker:Margit #incall #voice:margit_call_02
Our restorer has just put it under her lamp. #speaker:Margit #incall #voice:margit_call_03 #pause:600
It isn't it. It's a copy. A good one. #speaker:Margit #incall #voice:margit_call_04
Nobody broke in. The alarms were quiet all night. Please come now. #speaker:Margit #incall #voice:margit_call_05
Call ended. #endcall
* [On my way.]
  On my way. Don't let anyone touch it. #me
* [Who else knows?]
  Who else knows? #me
  My restorer, my handler, my night guard. And now you. #speaker:Margit
- 08:31. Ashgrove's. A brick warehouse on the canal, gulls on the gutters. #photo:ashgrove_front
A handler in a grey apron is waiting at the staff door with two coffees. #music:noir_low
Felix Moreau. Twenty-two years carrying their pictures up and down these stairs. #speaker:Felix
Margit says I'm your legs today. Anything you want photographed, fetched, opened: me. #speaker:Felix
Studio's top floor. Ines found it. Mind her, she bites. #speaker:Felix
The studio smells of solvent and old wood. On the easel: a woman at a window above a harbour at dusk. #photo:copy_easel
Ines Duarte doesn't look up from the canvas. #pause:500
Under UV, old varnish glows green. This glows nothing. The varnish is weeks old. #speaker:Ines
Somebody painted this last month. And they're good. Better than good. #speaker:Ines
* [Could you have painted it?]
  Could you have painted it? #me
  Yes. That's why I'm telling you before anyone else does. #speaker:Ines
* [How good?]
  How good? #me
  Good enough to fool everyone who walked past it at last night's party. #speaker:Ines
- She sends you a voice note, because she'd rather not say it twice. #speaker:Ines
The brushwork is right. The colours are right. But it's too perfect, like it was painted from a photograph. A painter looking at the real thing makes choices. This makes none. #speaker:Ines #voice:ines_vn_01
Yuki, our photographer, shot it for the catalogue three weeks ago. #speaker:Felix
Yuki's photo arrives a minute later, with a voice note. #photo:yuki_catalogue
Here's the catalogue shot. Full resolution. I'm so sorry about the reflection in the top corner, I always get one off the varnish. #speaker:Yuki #voice:yuki_vn_01
And the seller, Theo, sends the only old photo of the real painting there is. #photo:theo_1978
That's my grandmother's hallway, nineteen seventy-eight. It hung there my whole childhood. I took it off that wall myself. Please. Find it. #speaker:Theo #voice:theo_vn_01
Three versions of the same harbour. #pause:400
A copyist always leaves fingerprints. Usually not their own. #me
Evidence: The copy #evidence:glare
-> DONE

=== after_glare ===
The cloud. The three little birds. #music:noir_low
In Yuki's photo they're a softbox reflected in the varnish and three specks of dust on her camera's sensor.
The copyist painted the dust. #pause:500
They never stood in front of the painting. They worked from our file. #me
Yuki goes quiet, then sends a long voice note.
That's my raw file. Nobody outside the building has it. I checked the log. It was opened the evening I shot it, at seven forty, on the handlers' shared tablet. The one with the code on a sticky note. Anyone could have used it. #speaker:Yuki #voice:yuki_vn_02
Handlers, restorers, photographers, the director. Anyone with a reason to be in the back of the house. #me
Felix shrugs. #speaker:Felix
That tablet lives on a shelf by the lift. Half the building uses it for crossword answers. #speaker:Felix
Ines measures the copy. Sixty-one by forty-six. The stretcher underneath is the same size as the original's. #speaker:Ines
Then the swap was quick. Lift a canvas out of its frame, drop another in. #me
Minutes, if you've done it before. #speaker:Ines
When was the real one last seen? #me
Six last night, on the wall downstairs, at the party. #speaker:Felix
I brought it up here at ten to ten for Ines's morning check and put the sheet over it. Studio locked, key back on the board. #speaker:Felix
Felix sends a voice note from the guard desk a few minutes later.
Detective, come and look at Kofi's night log. Every hour, round O K, round O K, in his best handwriting. Kofi has never written neatly in his life. Somebody's rewritten this page. #speaker:Felix #voice:felix_vn_01
His photo. The torch held low across a blank page. #photo:log_torch
A pen remembers. Even when the writer would rather forget. #me
Evidence: Kofi's Thursday #evidence:logbook
-> DONE

=== after_logbook ===
Chapter 2 · Twenty minutes #title #recap:The copy was painted from Yuki's photo. The night guard rewrote his log to hide twenty minutes. #music:tension
Thursday, 02:05: ROOF. 02:25: the studio, lit.
Kofi left his desk for twenty minutes, then rewrote the night so nobody would know.
Felix whistles. #speaker:Felix
Twenty minutes. That's a long time to leave a desk. #speaker:Felix
Before you can ask for Kofi's number, your phone rings.
Incoming call: Kofi Mensah #call:Kofi
Detective. This is Kofi. Felix sent me the photo. I know what you're thinking. #speaker:Kofi #incall #voice:kofi_call_01
Yes, I go up to the roof. Every night, five past two. There is no signal at the desk, and on the roof there is. #speaker:Kofi #incall #voice:kofi_call_02
My daughter Ama is studying far away. My two in the morning is her afternoon. Twenty minutes, then I come down. Twelve years, nothing ever happened. #speaker:Kofi #incall #voice:kofi_call_03
Last night I came down the stairs and the studio window was bright across the light well. I thought: Ines left her lamp on again. #speaker:Kofi #incall #voice:kofi_call_04
At half past five I got frightened for my job. Everybody is frightened for their job here this winter. So I wrote the page again. I am sorry. #speaker:Kofi #incall #voice:kofi_call_05
* [Who knows about the roof?]
  Who else knows about your roof calls? #me
  Everyone who ever worked a late shift with me. I'm not a secret man. #speaker:Kofi #incall
* [Did you see anyone?]
  Did you see anyone last night? #me
  Nobody. Only Felix going home at ten, and Margit after him. #speaker:Kofi #incall
- I'll send you the proof I was upstairs. And something else. #speaker:Kofi #incall
Call ended. #endcall
Two messages from Kofi. A call log: Ama, 02:06 to 02:24. And a photo.
Every night at two I send Ama a picture of my noodles so she knows I am eating. This is last night, one fifty-nine, just before I went up. #speaker:Kofi #voice:kofi_vn_01 #photo:kofi_noodles
And the roof key and the ladder-chain key, they live on my belt all night. Nobody else can take them. #speaker:Kofi #voice:kofi_vn_02
Felix sends this morning's picture of the key cabinet, every key home. #speaker:Felix #photo:key_cabinet
A spoon in a bowl of noodles. Steel, polished, curved. #pause:400
Look at what it saw. #me
Evidence: Noodles at 01:59 #evidence:spoon
-> DONE

=== after_spoon ===
Not the studio key. The store key. #music:tension
Gone from its hook before Kofi even went up.
The thief went down to the basement store first. Then up to the studio. #me
Why would a thief need the store? You don't carry a painting out through the basement. #speaker:Felix
Felix sends a voice note, out of breath, from the back of the building.
Forget the keys for a second. The yard door was unlatched when I came in this morning, I told Margit at seven. And there's a trail in the bay, boot prints in plaster, coming in from the yard straight to the lift. Someone came in from outside. I'll send you a picture. #speaker:Felix #voice:felix_vn_02
His photo of the bay floor, taken from the top of a stepladder. #photo:bay_floor
A trail that wants to be found. #me
Evidence: The yard door #evidence:bootprints
-> DONE

=== after_bootprints ===
The white fades toward the yard door. The toes point back at the lift. #music:tension
Somebody walked from the plaster to the yard door, backwards.
Nobody came in. Somebody went out, and wanted it to look the other way round. #me
Felix stares at the floor for a long time. #speaker:Felix
Backwards. Who walks backwards. #speaker:Felix
Someone who wanted us searching every van between here and the border. #me
Chevron soles. Handler's boots. Felix glances down at his own, then at you. #pause:500
Dara and I both wear them. Dara went home at five. #speaker:Felix
If they went out with nothing, the painting is still in this building. #me
Margit, on speaker in the corridor. #speaker:Margit
Then it's in the basement! We'll empty every bin! #speaker:Margit
Margit. You have two hundred lots down there and a sale in the morning. And whoever did this knows exactly where it is. Let them think we don't. #me
Margit sends a voice note ten minutes later, calmer.
Detective, I've had our security firm check the camera in the basement. It recorded no motion at all last night. Not a mouse. So I really don't think anyone went down there. #speaker:Margit #voice:margit_vn_01
No motion is the most interesting thing anyone has said all morning. #me
Send me what that camera sees, and the plan of the room. #me
Evidence: No motion #evidence:storecam
-> DONE

=== after_storecam ===
Chapter 3 · Studio tape #title #recap:The thief walked out backwards to fake a break-in. The painting never left. The store camera is blind in four bins. #music:noir_low
Four bins the camera never sees. A night of no motion, spent where no camera looks.
Your phone rings. The insurer.
Incoming call: Arthur Penrose #call:Arthur
Detective. Arthur Penrose. I gather the morning has been eventful. #speaker:Arthur #incall #voice:arthur_call_01
Two things from my side. Our lab has Ines's paint scraping. Modern alkyd, forced dry in a warm cabinet. Painted within the last month. A professional, working from a reproduction. #speaker:Arthur #incall #voice:arthur_call_02
And the money, since someone has to say it. The painting belongs to Theo Lindqvist until the hammer falls. If it's never found, we pay him one point six million on Monday. #speaker:Arthur #incall #voice:arthur_call_03
And Mrs Ashgrove raised the house's own liability cover last month. Quite steeply. I mention it because I'm paid to. #speaker:Arthur #incall #voice:arthur_call_04
* [Anything leaving before Monday?]
  Is anything leaving that building before Monday? #me
  Only what sells tomorrow. Couriers and buyers, from two o'clock on Saturday. #speaker:Arthur #incall #voice:arthur_call_05
* [Theo had two minutes alone with it.]
  Theo asked for two minutes alone with it last night. Felix let him. #me
  Did he now. Grief is expensive, Detective. So is insurance. #speaker:Arthur #incall #voice:arthur_call_06
- Find it before the couriers do, there's a good chap. #speaker:Arthur #incall
Call ended. #endcall
Ines has been riding the service lift up and down with a torch. She sends a photo. #speaker:Ines
This was on the lift floor. Our conservation tape. Blue check. #speaker:Ines #photo:lift_scrap
Felix has a roll, Dara has a roll, I have a roll, and Yuki uses that awful painter's tape. #speaker:Ines
Tape tears like a fingerprint. Line up every torn end you can find. #me
Evidence: The scrap in the lift #evidence:tape
-> DONE

=== after_tape ===
The scrap fits Ines's own morning strip, tooth for tooth. And her strip fits her roll. #music:tension
Her tape. From her bench. Torn last night.
Ines sends a voice note. It is not calm.
My tape. Of course it's my tape. I paint, I found it, and now my tape. I left at a quarter past eight, my badge says so, and I never came back. Somebody walked into my studio, used my roll, and left it on my bench for me to find. Somebody wants it to be me, Detective. #speaker:Ines #voice:ines_vn_02
Then they've made one mistake. They needed tape. #me
Sealing something by hand, in twenty minutes. Paper, not screws. #me
A minute later, quieter.
All right. If you think it's hidden inside something, you need to know how much room it needs. The copyist matched our stretcher exactly. I'll measure theirs. My calliper's old, I dropped it in two thousand nine. I read it by habit. #speaker:Ines #voice:ines_vn_03
Her photos: the calliper shut, on her steel block, on the stretcher. #photo:calliper_three
Evidence: Twenty-five #evidence:calliper
-> DONE

=== after_calliper ===
Twenty-five millimetres. #music:noir_low
Whatever hides it has at least twenty-five millimetres of empty space behind its own canvas.
Ines, standing in the doorway now. #speaker:Ines
A deep old frame, then. With a canvas sitting forward in it. We have dozens. #speaker:Ines
Theo sends a voice note. You can hear a bar behind him.
Felix told me about the umbrella. Yes, it's mine. Yes, I went up to the studio at five to ten and asked for two minutes with her. I cried, all right? I'm thirty-six and I cried at a painting. My family haven't spoken to me since I put her up for sale. If you think I'd swap her for a copy, check my bank. I was in a taxi at five past ten. #speaker:Theo #voice:theo_vn_02
Everyone has a reason, and everyone has an alibi that sounds like one. #me
Chapter 4 · Under the hammer #title #recap:Ines's tape sealed a paper backing. The original needs a frame with 25 mm of room behind its canvas. #music:tension
Margit again. #speaker:Margit
The yard camera only saves a picture when something moves. Our power blipped at dusk on Thursday and it lost its clock. Every picture from last night says midnight. Here are all six, I've no idea in what order. #speaker:Margit #voice:margit_vn_02
Six stills of a wet yard. #photo:yard_stills
Evidence: Six stills #evidence:yardcam
-> DONE

=== after_yardcam ===
Dusk: a cap carries a flat parcel in through the bay. #music:tension
Deep in the night: the same cap in the yard, facing the building, stepping away from it.
Dawn: a red coat at the gate, posting something in the bids box.
The bids box takes phone-bid forms. For tomorrow's sale only. #speaker:Margit
Open it, please. #me
Margit, five minutes later. #speaker:Margit
One form. A new bidder. R. Vey. Lots: by phone, she'll ring at ten thirty. #speaker:Margit
And the maximum bid's been scribbled out with a marker. Solid black. I can't read a thing. #speaker:Margit #voice:margit_vn_03
Her photo of the form, unfolded on her desk. There's a crease down the middle. #photo:bid_form
Someone folded this before the ink was dry. #me
Evidence: R. Vey #evidence:bidform
-> DONE

=== after_bidform ===
A phone bidder who will pay up to a fixed sum, for a lot she won't name. #music:noir_low
She isn't buying a picture. She's buying what's inside it.
Felix sends a voice note.
Detective, I've been thinking. If it's still in the building, could it be inside something that sells tomorrow? Margit's printing a list of every frame big enough. I'll bring it up. #speaker:Felix #voice:felix_vn_03
Before he arrives, your phone rings.
Incoming call: Theo Lindqvist #call:Theo
I'm sorry about the voice note. I'd had two drinks. #speaker:Theo #incall #voice:theo_call_01
My grandmother used to say the painting didn't need a wall, it needed a window. She'd move it around the house with the light. #speaker:Theo #incall #voice:theo_call_02
She said you never really see a picture until you've seen it in the wrong place. #speaker:Theo #incall #voice:theo_call_03
Is it close? You sound like it's close. #speaker:Theo #incall #voice:theo_call_04
Closer than it's been all day. #me
Call ended. #endcall
Felix lays Margit's list on the table: ten lots big enough to hide a painting.
Every clue you've found goes up beside them.
Ten lots. Nine clues. One of them has a passenger. #me
Case board: Where is The Blue Hour? #evidence:caseboard #music:reveal
-> DONE

=== finale ===
Lot 21. Orchard. A tall, narrow orchard in an old, deep frame. #music:reveal
Store, bin C3, low. Out of the camera's sight.
Ines carries it up to the studio herself, lays it face down and slits the paper backing.
Behind the orchard's canvas, lying on its side: a woman at a window, above a harbour at dusk. #photo:reveal_blue_hour #pause:900
It never left. It was going to walk out of the front door tomorrow afternoon, bought and paid for.
On the orchard's frame, a condition label. Checked: F.M. Thursday, 16:10.
Felix packs the lots he checks. After the sale, he'd have packed this one himself.
Size forty-four, chevron soles. Dara wears thirty-eights.
And R. Vey, Margit says, is Rosa Vey. Married name. Her brother is Felix Moreau. #speaker:Margit
The handler who carried your coffee. Who sent you the log, the bay floor, the umbrella. #me
He showed you every door except the one he used. #me #pause:700
A voice note arrives. Felix. #music:noir_low
They're outsourcing the handling in January. Twenty-two years and a letter. I carried every great picture this house ever sold, and not one of them ever knew my name. #speaker:Felix #voice:felix_vn_04
I wanted one to leave with me. That's all. Just one. #speaker:Felix #voice:felix_vn_05
You made it look easy, Detective. It wasn't easy. #speaker:Felix #voice:felix_vn_06
Kofi sends a photo: noodles, steaming, a spoon. And a thumbs up from the roof. #speaker:Kofi #photo:kofi_thanks
Ama says you are a very clever person. I told her I knew it this morning. #speaker:Kofi #voice:kofi_vn_03
Ines, standing at the easel with the real thing. #speaker:Ines
She's warmer than the copy. You can see the choices. #speaker:Ines #voice:ines_vn_04
Arthur Penrose, by text. #speaker:Arthur
Recovered before Monday. Meridian is in your debt, Detective. So, I suspect, is Mrs Ashgrove. #speaker:Arthur #voice:arthur_vn_01
Saturday, 11:00. The Blue Hour sells to a museum by the harbour, where the light comes in across it at dusk.
Case closed. #title #recap:The Blue Hour never left Ashgrove's. Felix Moreau hid it on its side behind lot 21, Orchard, for his sister to buy by phone.
-> END
