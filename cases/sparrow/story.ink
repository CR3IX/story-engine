// SPARROW. Source of truth: docs/sparrow-bible.md. Written with skills/case-writer.
// Knots the engine calls: intro, after_<evidenceId>, chapter_<n> (release starts), finale.
// Four chapters, all released (case.json meta.chapters 4, released 4). Every chapter's evidence is visual (v4):
//   Ch1 item3 (pattern lock) > archive (search, supporting) > last_photo (riddle-board time) > mug (inspect)
//   Ch2 gull (riddle-board name, on the Courier page) > doorbell (riddle-board time) > lights (compare)
//   Ch3 as_found (inspect) > backup (visual-unlock pin over her cloud page) > stool (inspect)
//   Ch4 knew (riddle-board date) > pointers (search, supporting) > tin (inspect) > recorder (inspect) > casefile (final)
// Burning questions (chapter cards): 1 who opened Sparrow's last message at 23:48? 2 who was in her hall after she
// fell? 3 who is Sparrow? 4 what did Ruth leave for us?
// Pacing (docs/pacing-v5.md): at most two incoming items before the player acts (a reply, or a tap on a photo,
// voice note, link, call or film). Calls alternate the caller with the detective. The next evidence is always
// presented after the knot's last choice, so a solve can never skip a line.
// Every solve opens a door within seconds (case.json "door"); leads come in-world with #lead.
// Voices (case.json): Ruth af_heart, Daniel bm_fable (also the Unknown number's voice), Agnes older_woman,
// Okafor man_deep, Gull older_man, Marek man_rough, Noor woman_soft. Sparrow is never voiced in the log.

VAR name = "Detective" // fallback only; the engine sets the player's chosen name
// Tone (docs/blocks-v6.md block 4, src/engine/tone.ts): a choice tagged #tone:<Name>+1 / -1 (inside the brackets)
// moves that character's attitude; the engine mirrors it into tone_<Name> and slows a cold character's replies.
// Pushed (-1): they go quiet, answer short. Gentle (+1): they open up. Never gates evidence or the ending.
VAR tone_Daniel = 0
VAR tone_Gull = 0
VAR tone_Noor = 0
VAR tone_Marek = 0

=== intro ===
Chapter 1 · The Read Receipt #title #recap:Saturday night. Ruth Achterberg answered Lamplight, a night line for lonely people. On Thursday she died at the foot of her stairs. The police say she fell. Did she? #music:noir_low
Detective? Agnes Mbeki. I run Lamplight, a night line for lonely people. #speaker:Agnes
Ruth, one of our volunteers, died on Thursday. At the foot of her stairs. #speaker:Agnes
* [What happened?]
  What happened? #me
- The police say she fell. Here's the last screen on her work phone. #speaker:Agnes #photo:sp_last_message
* [Who's Sparrow?]
  Who's Sparrow? #me
- A caller. Nicknames only. And the police note: look at her watch. #speaker:Agnes #doc:sp_police_note
* [Wait. Look at the times.]
  Her watch stopped at 23:36. His message was opened at 23:48. #me
- The front door was chained. Only her husband was home. Who opened it? #speaker:Agnes #recap:Last time, you saw it: Ruth's watch stopped at 23:36, but Sparrow's last message was opened at 23:48.
* [I'll find out.]
  I'll find out. #me
- You have her phone now. Its app locks after a day. Sergeant Okafor, the police officer, photographed it. #speaker:Agnes #photo:sp_ev_item3 #lead:work_phone
Okay team. Cake for Sami on Monday. Lemon or chocolate? #speaker:Lena #thread:cake
-> DONE

=== after_item3 ===
You're in. Every word Sparrow typed to her, and every reply she recorded. #speaker:Agnes #music:tension #recap:Last time, you opened Ruth's work phone: six weeks of Sparrow, kept by Lamplight.
The police found a broken wine glass on the stairs. Ruth hadn't had a drink in six years. #speaker:Agnes #clue:sober
* [Six years sober?]
  Six years sober? #me
  Six years. She was proud of every single day. #speaker:Agnes
* [So it wasn't a drunken fall.]
  So it wasn't a drunken fall. #me
  Not Ruth. Never. #speaker:Agnes
- The police say he's a stranger online. I don't believe it. I think he knew her. I think he knew her house. #speaker:Agnes #voice:agnes_01
* [Why did she have the line's phone at home?]
  Why did she have the line's phone at home? #me
  Because I said yes. She said he was safer talking to her than to no one. #speaker:Agnes
* [Does Daniel know about Sparrow?]
  Does Daniel know about Sparrow? #me
  He does now. I told him you'd be in touch. #speaker:Agnes
- #pause:1500
Detective, this is Daniel. Ruth's husband. Agnes said you'd have her work phone. #speaker:Daniel #voice:daniel_01
* [I'm sorry for your loss. #tone:Daniel+1]
  I'm sorry for your loss. #me
  Thank you. Everyone says it. It still helps. #speaker:Daniel
* [I have some questions. #tone:Daniel-1]
  I have some questions. #me
  Of course. #speaker:Daniel
- Whatever you need, ask me. She did her shifts in the box room, next to ours. #speaker:Daniel #voice:daniel_02
* [Tell me about the house.]
  Tell me about the house. #me
- Every morning she went down first, counting the stairs so she wouldn't wake me. The step that sings, she called it. #speaker:Daniel #voice:daniel_02b #lead:her_house
I'll definately be up. I don't really sleep now. #speaker:Daniel
chocolate. obviously #speaker:Tomas #thread:cake
Sami hates chocolate. Remember the leaving do? #speaker:Ama #thread:cake
-> DONE

=== after_archive ===
Agnes. Tuesday the first, two minutes to midnight. "the step that sings." #me #thread:Agnes #recap:Last time, you found Sparrow knew Ruth's singing step: he had been inside her house.
Oh God. That's her staircase. #speaker:Agnes
She told us about that step on the night shift, laughing. He's been inside her house. #speaker:Agnes
* [Who knew about that step?]
  Who knew about that step? #me
- Anyone she ever lived with, I suppose. Ask Daniel. #speaker:Agnes
But first I want you to hear her properly. We filmed this in the spring. #speaker:Agnes
* [Play it.]
  Play it. #me
- Lamplight training film #cutscene:training_tape
That's her. That's exactly her. #speaker:Agnes #photo:sp_ruth_desk
* [She seems kind.]
  She seems kind. #me
  She was. Kind and stubborn. #speaker:Agnes
* [I'll call Daniel.]
  I'll call Daniel. #me
  He'll ring you first. He rings everyone. #speaker:Agnes
- Your phone rings. #pause:700
#call:Daniel
Detective? Sorry. Agnes said you're asking about the house. #incall #voice:daniel_call_01
The singing step? Ruth told everyone about that step. Half the street knows it. #incall #voice:daniel_call_02
Tell me about Thursday night. #incall #me
Thursday was one of her line nights. She was in the box room from eight, with that phone. #incall #voice:daniel_call_03
I went up at half ten. I had a headache, so I took one of my tablets. #incall #voice:daniel_call_04
And then? #incall #me
I was asleep before eleven. I didn't wake until my alarm at seven. #incall #voice:daniel_call_05
I came down at ten past seven and found her at the bottom of the stairs. #incall #voice:daniel_call_06
The front door? #incall #me
The chain was still on the front door. The ambulance crew had to wait while I took it off. #incall #voice:daniel_call_07
Did she ever mention Sparrow? #incall #me
She never told me about this Sparrow. Not one word. #incall #voice:daniel_call_08
Find him. Please. #incall #voice:daniel_call_09
#endcall
I keep looking at this. I put it up last night. The last picture I took of her. #speaker:Daniel #share:p_daniel_last
Thursday, half ten, when I said goodnight. She was working. #speaker:Daniel #lead:last_picture
-> DONE

=== after_last_photo ===
Her screen is in your picture, Daniel. Sparrow's message from 23:19 has just come in. #me #thread:Daniel #recap:Last time, you caught Daniel's timing lie: his last picture of Ruth was taken after 23:19, not at half ten.
You weren't asleep before eleven. #me
#pause:2200
You're right. I'm sorry. I lied to the police, and I lied to you. #speaker:Daniel #voice:daniel_03
* [Then tell me the truth. All of it. #tone:Daniel-1]
  Then tell me the truth. All of it. #me
* [Take your time, Daniel. #tone:Daniel+1]
  Take your time, Daniel. #me
- {
  - tone_Daniel < 0:
    Fine. #speaker:Daniel
  - tone_Daniel > 0:
    Thank you. I haven't said this out loud to anyone. #speaker:Daniel
  - else:
    All right. #speaker:Daniel
  }
I didn't go to bed at half ten. I sat on the landing and listened to her talk to them. #speaker:Daniel
* [Go on.]
  Go on. #me
- At twenty past eleven I looked in. She didn't turn round. I took that picture and went to bed. #speaker:Daniel
* [And then?]
  And then? #me
- I got up for water. Quarter to twelve. Her work phone was buzzing on the landing table, over and over. #speaker:Daniel #voice:daniel_04
* [Did you answer it?]
  Did you answer it? #me
* [What did you do?]
  What did you do? #me
- I read it. I wanted to know who she talked to all night instead of me. Then I went back to bed. #speaker:Daniel #voice:daniel_05 #clue:read_it
The landing light was off. I never looked down the stairs. I have to live with that. #speaker:Daniel #voice:daniel_06
* [Why lie about it?]
  Why lie about it? #me
  Because a husband who reads his wife's phone looks like a man who pushes her. #speaker:Daniel
* [Did you reply to him?]
  Did you reply to him? #me
  No. I didn't know how. #speaker:Daniel
- And Detective. Marek lived in that house with her before me. #speaker:Daniel
* [Marek?]
  Marek? #me
- Her ex. She never changed the lock on the back door. I'd bet my life Marek still has a key. #speaker:Daniel #clue:marek_key
Daniel told me what he did. Poor man. Poor, stupid man. #speaker:Agnes #thread:Agnes
* [Did the police find anything at the house?]
  Did the police find anything at the house? #me
- Sergeant Okafor sent me his photos. He says there's nothing in them. #speaker:Agnes
The front door, as they found it. #speaker:Agnes #photo:sp_scene_door
The landing. #speaker:Agnes #photo:sp_scene_landing
The stairs. I can't look at it. #speaker:Agnes #photo:sp_scene_stairs #lead:the_stairs
-> DONE

=== after_mug ===
Agnes. Under the second step, by the glass: a piece of violet china. #me #thread:Agnes #recap:Last time, you found a piece of Ruth's violet mug on the stairs: she went down with tea, not wine.
She went down with tea. Not wine. #me
Her Lamplight mug. The one with the chip. She wouldn't drink from anything else. #speaker:Agnes
* [Someone cleared it away.]
  Someone cleared her mug away and left a wine glass. #me
- I'm sending your page to Sergeant Okafor now. #speaker:Agnes
#pause:1800
#call:Okafor
Okafor. Agnes forwarded your page. #incall #voice:okafor_call_01
A chained front door. A wine glass. An old key to the back. #incall #voice:okafor_call_02
Is it enough to reopen it? #incall #me
It's not enough to reopen a sudden death. #incall #voice:okafor_call_03
But I've asked for her bloods to be rushed. And I'll find out where Marek Lind was on Thursday night. #incall #voice:okafor_call_04
And the house? #incall #me
Don't go near that house without me. #incall #voice:okafor_call_05
#endcall
Lemon it is. I'll order it tomorrow. Night all #speaker:Lena #thread:cake
#music:off
Your screen lights up. A number you don't know. #pause:1400 #time:23:47
are you still there detective #speaker:Unknown
* [Who is this?]
  Who is this? #me
- -> chapter_2

// ============================================================================ CHAPTER 2 · The Regulars
// Burning question: who was in Ruth's hall after she fell? Gull and Marek are cleared by evidence (gull,
// doorbell); the hall light (lights) was on 23:31-23:50 inside a chained house: only Daniel was there.
// The Unknown number (Daniel on Sparrow's phone) steers the detective at Gull, then at Marek, and writes in the
// middle of Daniel's own texts (chapter 3 pays it off: he was holding both phones).

=== chapter_2 ===
Chapter 2 · The Regulars #title #chapter:2 #recap:Sunday. Someone cleared away Ruth's mug and left a wine glass. Who was in her hall after she fell? And Sparrow knows who has her phone now. #music:noir_low #time:08:02 #date:Sunday 13 December
she talked about you lot. the ones who never look up #speaker:Unknown
* [Who is this?]
  Who is this? #me
* [Are you Sparrow?]
  Are you Sparrow? #me
- ask the old one. gull. he waited for her outside #speaker:Unknown
* [Waited where?]
  Waited where? #me
- Agnes. Does a caller called Gull mean anything to you? #me #thread:Agnes #time:08:20
Gull? One of our regular callers. He rang the office this morning, in tears. #speaker:Agnes
A retired harbour pilot, he says. He writes to the River Courier, our local paper, every week. #speaker:Agnes
* [Did he ever meet Ruth?]
  Did he ever meet Ruth? #me
- I don't know. Our door camera caught a man waiting outside the office one night. #speaker:Agnes #photo:sp_doorcam
* [When was this?]
  When was this? #me
- The 17th of November. I never saw his face. But Gull signs his letters "dead slow". #speaker:Agnes
The letters page is online. #speaker:Agnes #link:rivercourier.example/letters #lead:gull
Harbour Dental: a reminder of your check-up on Tue 15 Dec at 09:00. Reply C to confirm. #speaker:Dental
-> DONE

=== after_gull ===
Teodor Vass. Yes, I am Gull. Agnes gave me your number. #speaker:Gull #voice:gull_01 #time:11:05 #recap:Last time, you found Gull on the letters page: Teodor Vass, a retired harbour pilot who rings Lamplight.
* [You waited for Ruth outside Lamplight. #tone:Gull-1]
  You waited for Ruth outside Lamplight on the 17th. #me
  Ah. You have the camera. Yes, I did. #speaker:Gull
* [Tell me about Ruth. #tone:Gull+1]
  Tell me about Ruth. #me
  The kindest voice on the line. She never once hurried me. #speaker:Gull
- I only wanted to see her face once. She came out and walked me to the corner. She was kind about it. #speaker:Gull #voice:gull_02
* [Did she say anything?]
  Did she say anything to you? #me
- She said: if anything happens to me, it won't be an accident. Tell Agnes to listen to me. #speaker:Gull #voice:gull_03 #clue:listen
* [Why didn't you tell anyone?]
  Why didn't you tell anyone? #me
- I thought she was being dramatic. Dead slow, I told her. It's an old pilots' joke. #speaker:Gull #voice:gull_04
{tone_Gull < 0:Check it, if you must. |}On Thursday night I was on the line with Pim, the young volunteer. Half eleven till near midnight. #speaker:Gull
* [I'll check that.]
  I'll check that. #me
- Agnes. Gull says he was on the line with Pim on Thursday night. #me #thread:Agnes
Pim's shift log has him. 23:25 to 23:58, talking about tide tables. #speaker:Agnes #clue:gull_clear
* [Then Gull is clear.]
  Then Gull is clear. #me
  Thank God. He'd have hated being a suspect. He'd have loved it a little too. #speaker:Agnes
* [Did Ruth ever say she was frightened?]
  Did Ruth ever say she was frightened? #me
  Never to me. That's what I can't forgive. #speaker:Agnes
- Detective, it's Daniel. Okafor's been asking me about Marek. #speaker:Daniel #time:12:40
* [What do you know about Marek?]
  What do you know about Marek? #me
- He was at our door on Thursday night. Noor next door has him on her camera. #speaker:Daniel
ask him where marek went after #speaker:Unknown
* [Why do you care?]
  Why do you care? #me
- #pause:1500
Sorry. I'm here. Ask Noor for her video. She's at number 16. #speaker:Daniel
* [Can you give her my number?]
  Can you give her my number? #me
- Done. She's nervous. Be gentle with her. #speaker:Daniel
Hi, is this the detective? I'm Noor, from number 16. Daniel gave me your number. #speaker:Noor #time:13:15
* [It is. Thank you for writing, Noor. #tone:Noor+1]
  It is. Thank you for writing, Noor. #me
* [It is. I need your doorbell video. #tone:Noor-1]
  It is. I need your doorbell video. #me
  Okay. Sorry. #speaker:Noor
- I heard a thump on Thursday, about half eleven. I thought it was the bins. #speaker:Noor #voice:noor_01
{ tone_Noor > 0:
  I keep thinking I should have gone round. #speaker:Noor
}
* [Did your camera see anyone that night?]
  Did your doorbell camera see anyone that night? #me
- Only Marek, the ex. He talked to Ruth on her step for ages. This is him leaving. #speaker:Noor #photo:sp_ev_doorbell
It says 21:24. I don't know if that's any use. #speaker:Noor #lead:doorbell
-> DONE

=== after_doorbell ===
Okafor. Marek left her step at 22:24, not 21:24. Noor's camera is an hour out. The church clock is in her shot. #me #thread:Okafor #recap:Last time, you fixed Noor's camera clock: Marek left Ruth's step at 22:24, not 21:24.
Then it fits. The ferry gate logged his car at 22:31. He clocked on at 22:55. #speaker:Okafor #voice:okafor_02
On the water till six. Whatever happened in that house, Marek wasn't there. #speaker:Okafor #voice:okafor_03 #clue:marek_clear
* [So he never came back.]
  So he never came back with his key. #me
* [What was he doing at her door?]
  What was he doing at her door? #me
- Ask him. I gave him your number. He wasn't happy about it. #speaker:Okafor
Okafor says you think I hurt her. #speaker:Marek #voice:marek_01 #time:15:30
* [I don't. Why were you there? #tone:Marek+1]
  I don't. Why were you at her door on Thursday? #me
* [You were the last to see her. #tone:Marek-1]
  You were the last person to see her outside that house. #me
  I wasn't the last. You know I wasn't. #speaker:Marek
- She asked me to keep a bag for her. From Saturday. She had a room at a friend's. #speaker:Marek #voice:marek_02 #clue:saturday
* [She was leaving Daniel.]
  She was leaving Daniel. #me
- On Saturday. She made me swear not to tell anyone. Not even your lot. #speaker:Marek #voice:marek_03
* [Did she say why she waited?]
  Did she say why she waited till Saturday? #me
- She said she needed proof first. Proof of what, she wouldn't say. #speaker:Marek #voice:marek_04
{ tone_Marek > 0:
  She sounded like herself again. First time in years. #speaker:Marek
}
Okafor again. Her hall bulb is one of those app ones. The company sent me its history. #speaker:Okafor #time:21:40
* [Send it.]
  Send it. #me
- The Thursday before, and last Thursday. I can't see anything in it. #speaker:Okafor #photo:sp_ev_lights_03
Same bulb, a week later. #speaker:Okafor #photo:sp_ev_lights_10 #lead:lights
Bakery says the cake's ready from 8 tomorrow. Who's nearest? #speaker:Lena #thread:cake
not me #speaker:Tomas #thread:cake
-> DONE

=== after_lights ===
#call:Okafor
I see it. 23:31 to 23:50. And she never made her midnight trip down. #incall #voice:okafor_call_06 #recap:Last time, you saw the hall light on from 23:31 to 23:50, inside a chained house.
Daniel says the landing light was off. #incall #me
Never mind the landing. The hall was lit for nineteen minutes, right under him. #incall #voice:okafor_call_07
Anything from her bloods? #incall #me
They came back. No alcohol. None. #incall #voice:okafor_call_08
So the wine was set. #incall #me
And there are bruises on her left wrist. Fingertips. Somebody held her arm. #incall #voice:okafor_call_09 #clue:held_arm
Marek was on the water. Gull was on the line. The front door was chained. #incall #me
Which leaves one man in that house. #incall #voice:okafor_call_10
#endcall
#pause:2000
she wasnt who you think #speaker:Unknown #time:23:12
* [Then who was she?]
  Then who was she? #me
- -> chapter_3

// ============================================================================ CHAPTER 3 · Her Other Phone
// Burning question: who is Sparrow? as_found breaks Daniel's story a third time (he went down and read it
// beside her); her backup holds her deleted texts with Marek and her search of Daniel's texts for "definately";
// Daniel's own photo of his music room shows where Sparrow's phone charges. Daniel speaks from Sparrow's number.

=== chapter_3 ===
Chapter 3 · Her Other Phone #title #chapter:3 #recap:Monday. Only Daniel was in that house. But Sparrow wrote to Ruth for six weeks, and writes to you now. Who is Sparrow? #music:noir_low #time:19:40 #date:Monday 14 December
The vigil's over. Pim filmed Daniel's speech on her phone. I can't watch it again. #speaker:Agnes #post:p_lamplight_vigil
* [Send it to me.]
  Send it to me. #me
- Daniel at the vigil #cutscene:vigil
* [How was he?]
  How was he, afterwards? #me
- Calm. Everyone cried. He shook every hand. #speaker:Agnes
Okafor. The ambulance crew wear cameras now. Friday, 07:18. #speaker:Okafor #time:20:15
* [What did they see?]
  What did they see? #me
- This, from the top of her stairs, before anyone touched a thing. #speaker:Okafor #photo:sp_ev_bodycam #lead:as_found
Cake's in the office fridge. Nobody tell Sami. #speaker:Ama #thread:cake
-> DONE

=== after_as_found ===
Daniel. The crew's camera. Her work phone was at the foot of the stairs, by her hand. #me #thread:Daniel #recap:Last time, the crew's camera put Ruth's work phone by her hand, not on the landing table.
Not on the landing table. #me
#pause:2500
Yes. #speaker:Daniel
* [Tell me what happened. #tone:Daniel+1]
  Tell me what happened. #me
* [That's your second lie, Daniel. #tone:Daniel-1]
  That's the second lie you've told me, Daniel. #me
  I know. #speaker:Daniel
- I heard a noise from the bedroom. I went down. She wasn't breathing. #speaker:Daniel #voice:daniel_07
Her phone was buzzing by her hand. I picked it up. I read him. Right there, next to her. #speaker:Daniel #voice:daniel_08
* [And then you left her there.]
  And then you left her there until morning. #me
* [Why didn't you call anyone?]
  Why didn't you call anyone? #me
- I put it back where it was and went upstairs. I don't know why. I'm not a brave man. #speaker:Daniel #voice:daniel_09 #clue:went_down
Okafor. Her personal phone was never found. But we have her cloud backup now. #speaker:Okafor
* [Can we open it?]
  Can we open it? #me
- It's behind her own question. "The day I came back." #speaker:Okafor
* [Agnes said six years sober.]
  Agnes said she was six years sober. #me
- Then this might help. It was on her landing table. #speaker:Okafor #photo:sp_ev_chip
Here's the backup. #speaker:Okafor #link:cloud.example/ruth #lead:backup
-> DONE

=== after_backup ===
I'm in her backup too. Look at her messages with Marek. #speaker:Okafor #recap:Last time, you opened Ruth's cloud backup with the day she got sober.
* [She deleted them on the 7th.]
  She deleted them on the 7th. The cloud kept them. #me
- And the screenshot. She searched Daniel's texts for one word. #speaker:Okafor
* ["definately." Sparrow spells it that way.]
  "definately." Sparrow spells it that way. So does Daniel. #me
- A spelling mistake isn't proof. Half the city can't spell it. #speaker:Okafor
* [Then we find the phone Sparrow typed on.]
  Then we find the phone Sparrow typed on. #me
- If he has one, it's in that house. I can't search a house on a spelling mistake. #speaker:Okafor
#pause:2500
I can't sleep. I'm sitting in the music room. She used to listen to me teach from that chair. #speaker:Daniel #photo:sp_ev_music #lead:music_room
Sami cried at the candles. Best birthday in years, apparently #speaker:Tomas #thread:cake
-> DONE

=== after_stool ===
Okafor. Daniel's music room. A white cable runs from the third plug into the piano stool. #me #thread:Okafor #recap:Last time, you found a phone charging in Daniel's piano stool. Sparrow's phone.
The lid's shut. What charges inside a shut piano stool? #me
That's enough for me to knock. I'm going now. #speaker:Okafor
#pause:3000
dont #speaker:Unknown
* [Daniel?]
  Daniel? #me
- #pause:2500
I made him to hear her. That's all. I never touched her. #speaker:Unknown #voice:daniel_10 #clue:sparrow_is_daniel
* [You were Sparrow. All six weeks.]
  You were Sparrow. All six weeks. #me
* [Why, Daniel?]
  Why, Daniel? #me
- She gave strangers four hours a night. I wanted to know what she gave them. #speaker:Unknown #voice:daniel_11
#call:Okafor
I'm in the music room. The stool was locked. He gave me the key. #incall #voice:okafor_call_11
What's inside? #incall #me
An old phone, on charge. Lamplight is open on it. Logged in as Sparrow. #incall #voice:okafor_call_12
On Sunday he texted me from both phones at once. #incall #me
He's saying nothing else. I'm taking him in for lying to me. It's all I have that'll hold tonight. #incall #voice:okafor_call_13
#endcall
Gull said she told him: listen to me. #speaker:Agnes #thread:Agnes #time:23:30
* [What are you thinking?]
  What are you thinking? #me
- Detective, what if she meant the log? #speaker:Agnes
-> chapter_4

// ============================================================================ CHAPTER 4 · Ruth's Pointers
// Burning question: what did Ruth leave for us? knew lands the twist (she knew from 5 Nov, eleven minutes after his
// first "definately", and kept him talking because the line keeps every word); pointers finds what she told him
// she kept safe; tin finds it; recorder finds the moment. The case file (final) needs pieces from every chapter
// and the one deduction the story never states: Daniel sent Sparrow's 23:47 message himself, beside her.

=== chapter_4 ===
Chapter 4 · Ruth's Pointers #title #chapter:4 #recap:Tuesday. Daniel was Sparrow. He says he never touched her. Ruth told Gull: listen to me. What did she leave for us? #music:noir_low #time:09:30 #date:Tuesday 15 December
I listened to every reply she ever sent him. All night. #speaker:Agnes #voice:agnes_02
* [And?]
  And? #me
- She knew, didn't she. #speaker:Agnes
I found this in her backup again. Why would she keep a search of Daniel's old texts? #speaker:Agnes #photo:sp_bk_search #lead:knew
We missed you at your check-up at 09:00 today. Call us to rebook. #speaker:Dental
-> DONE

=== after_knew ===
Agnes. Thursday the 5th, 22:41. Eleven minutes after his first "definately". #me #thread:Agnes #recap:Last time, you found Ruth knew Sparrow was Daniel from the first week.
She knew from the first week. #me
#pause:2000
Five weeks. She knew for five weeks, and she kept answering him. #speaker:Agnes #voice:agnes_03
* [The line keeps every word.]
  Because the line keeps every word. He couldn't delete any of it. #me
* [She was building a case.]
  She was building a case against him. #me
- And she told Gull to make me listen. She was leaving us a trail. #speaker:Agnes #voice:agnes_04
He asked her once what she keeps safe. Everyone keeps something, he said. #speaker:Agnes #lead:keeps_safe
-> DONE

=== after_pointers ===
Agnes. The 26th: "Mine's an old blue tin by the door. A thing you never open." #me #thread:Agnes #recap:Last time, you found what Ruth told Sparrow she kept safe: a blue tin by the door.
And: "Buttons. Keys. Old voices." #me
Old voices. Oh, Ruth. #speaker:Agnes
* [Okafor has to see that shelf.]
  Okafor has to photograph the shelf by her front door. #me
- I'll ring him. He's at the house with the search team. #speaker:Agnes
#pause:3000
The shelf by her front door, as it is now. Nobody's touched it. #speaker:Okafor #photo:sp_ev_shelf #lead:tin #time:11:50
Leftover lemon cake in the kitchen if anyone's in today #speaker:Tomas #thread:cake
-> DONE

=== after_tin ===
#call:Okafor
I've got it open. The old one. The lid was rusted on. #incall #voice:okafor_call_14 #recap:Last time, you found Ruth's voice recorder, hidden in her blue tin.
What's inside? #incall #me
Buttons. A key. And a little voice recorder, still running. #incall #voice:okafor_call_15
Still running? #incall #me
It records on a loop. A file a night. Thursday's is here. #incall #voice:okafor_call_16
I've cut out the half hour around her watch time. I'm sending you what it looks like. #incall #voice:okafor_call_17
#endcall
I don't want to guess at this. You find the moment. #speaker:Okafor #photo:sp_ev_wave #lead:recorder
-> DONE

=== after_recorder ===
Okafor. 23:34. Two voices, then the fall. #me #thread:Okafor #recap:Last time, you found the moment on her recorder: two voices at 23:33, then the fall at 23:34.
The big spike at 23:41 is the glass, alone. And at 23:50 somebody climbs. The fourth step sings. #me
I've listened to it. You should too. #speaker:Okafor
* [Play it.]
  Play it. #me
- Thursday, 23:33. The hall. #cutscene:the_tape
* [That's Daniel.]
  That's Daniel's voice. #me
- Daniel Achterberg was charged at 14:10. #speaker:Okafor #time:14:40
* [Did he say anything?]
  Did he say anything? #me
- He asked me if she knew. I didn't answer him. #speaker:Okafor
Detective. Write it down for her. All of it. #speaker:Agnes #thread:Agnes #lead:the_file
-> DONE

=== finale ===
There's one more file on her recorder. The first one, the 26th of November. #speaker:Okafor #thread:Okafor #music:off
I think it's for you. Both of you. #speaker:Okafor
For whoever listens #cutscene:ruths_tape
She was still here. All that time. #speaker:Agnes #thread:Agnes #voice:agnes_05
Lamplight opens at eight tonight. I'll be on the line. #speaker:Agnes #music:noir_theme
Case closed. #title #recap:Daniel Achterberg was Sparrow. At 23:34 on the landing he grabbed for Ruth's work phone and she fell with her tea. He broke a wine glass on the stairs, sent Sparrow's last message at 23:47 and opened it beside her at 23:48. Ruth had known since 5 November, and left every word of him on the line.
-> END
