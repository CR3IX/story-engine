// SPARROW. Source of truth: docs/sparrow-bible.md. Written with skills/case-writer.
// Knots the engine calls: intro, after_<evidenceId>, finale.
// Released chapter by chapter (case.json meta.chapters 4, released 1). Chapter 1 evidence is visual (v4):
//   item3 (visual-unlock: the pattern from the smudges on Okafor's photo; a lock over the Lamplight app, reachable
//   from the start) > archive (search, supporting step; opens by itself once item3 is solved) > last_photo
//   (riddle-board: the time on Ruth's screen in Daniel's photo) > mug (inspect: the violet china under the glass).
// Burning question of chapter 1: who opened Sparrow's last message at 23:48? (answered by Daniel, after last_photo).
// Every solve opens a door within seconds (case.json "door"); leads come in-world with #lead.
// Chapter 1 ends on the release stop, the line tagged #chapter:2. When chapter 2 ships, that line moves to the top
// of a knot chapter_2 (saves waiting at the stop resume there) and after_mug diverts to it.
// The opening film is case.json "openingCutscene": "opening". Mid-chapter film: training_tape.
// Voices (case.json): Ruth af_heart, Daniel bm_fable, Agnes older_woman, Okafor man_deep. Sparrow is never voiced.

VAR name = "Detective" // fallback only; the engine sets the player's chosen name

=== intro ===
Chapter 1 · The Read Receipt #title #recap:Saturday night. Ruth Achterberg, a night-line volunteer, died at the foot of her stairs. Her watch stopped at 23:36. Someone opened Sparrow's last message at 23:48. Who? #music:noir_low
Detective? Agnes Mbeki, from Lamplight. #speaker:Agnes
The courier has brought you Ruth's work phone. #speaker:Agnes
For six weeks a caller wrote to her on it. He calls himself Sparrow. He only types. #speaker:Agnes
On Thursday night she fell down her stairs. That's what the police say. #speaker:Agnes
His last message is still on it. But the app locks itself after a day, and I never knew her pattern. #speaker:Agnes
Sergeant Okafor photographed the phone before he gave it back. #speaker:Agnes #photo:sp_ev_item3 #lead:work_phone
* [I'll get in.]
  I'll get in. #me
  Thank you. I couldn't bring myself to try. #speaker:Agnes
* [Why was the line's phone at her house?]
  Why was the line's phone at her house? #me
  Because I said yes. She said he was safer talking to her than to no one. #speaker:Agnes
- -> DONE

=== after_item3 ===
That's the last thing on it. The police saw it on Friday. #speaker:Agnes #photo:sp_last_message #music:tension
Her watch stopped at 23:36. Sergeant Okafor wrote it down. #speaker:Agnes #doc:sp_police_note
Twelve minutes later somebody opened his message. The front door was chained all night. #speaker:Agnes
Who opened it, Detective? #speaker:Agnes
A broken wine glass on the stairs, they say. Ruth hadn't had a drink in six years. #speaker:Agnes #clue:sober
The police say he's a stranger online. I don't believe it. I think he knew her. I think he knew her house. #speaker:Agnes #voice:agnes_01
#pause:1500
Detective, this is Daniel. Ruth's husband. Agnes said you'd have her work phone. #speaker:Daniel #voice:daniel_01
Whatever you need, ask me. She did her shifts in the box room, next to ours. #speaker:Daniel #voice:daniel_02
Every morning she went down first, counting the stairs so she wouldn't wake me. The step that sings, she called it. #speaker:Daniel #voice:daniel_02b #lead:her_house
I'll definately be up. I don't really sleep now. #speaker:Daniel
-> DONE

=== after_archive ===
Agnes. Tuesday the first, two minutes to midnight. "the step that sings." #me #thread:Agnes
Oh God. #speaker:Agnes
That's her staircase. She told us about that step on the night shift, laughing. #speaker:Agnes
He's been inside her house. #speaker:Agnes
Who knew about that step? #me
Anyone she ever lived with, I suppose. Ask Daniel. #speaker:Agnes
Before you do. I want you to hear her properly. #speaker:Agnes
We filmed this in the spring, for new volunteers. #speaker:Agnes
Lamplight training film #cutscene:training_tape
That's her. That's exactly her. #speaker:Agnes #photo:sp_ruth_desk
Your phone rings. #pause:700
#call:Daniel
Detective? Sorry. Agnes said you're asking about the house. #incall #voice:daniel_call_01
The singing step? Ruth told everyone about that step. Half the street knows it. #incall #voice:daniel_call_02
Tell me about Thursday night. #incall #me
Thursday was one of her line nights. She was in the box room from eight, with that phone. #incall #voice:daniel_call_03
I went up at half ten. I had a headache, so I took one of my tablets. #incall #voice:daniel_call_04
I was asleep before eleven. I didn't wake until my alarm at seven. #incall #voice:daniel_call_05
I came down at ten past seven and found her at the bottom of the stairs. #incall #voice:daniel_call_06
The chain was still on the front door. The ambulance crew had to wait while I took it off. #incall #voice:daniel_call_07
She never told me about this Sparrow. Not one word. #incall #voice:daniel_call_08
Find him. Please. #incall #voice:daniel_call_09
#endcall
I keep looking at this. The last picture I took of her. #speaker:Daniel #photo:sp_last_photo
Thursday, half ten, when I said goodnight. She was working. #speaker:Daniel #lead:last_picture
-> DONE

=== after_last_photo ===
Her screen is in your picture, Daniel. Sparrow's message from 23:19 has just come in. #me #thread:Daniel
You weren't asleep before eleven. #me
#pause:2200
You're right. I'm sorry. I lied to the police, and I lied to you. #speaker:Daniel #voice:daniel_03
I didn't go to bed at half ten. I sat on the landing and listened to her talk to them. #speaker:Daniel
At twenty past eleven I looked in. She didn't turn round. I took that picture and went to bed. #speaker:Daniel
I got up for water. Quarter to twelve. Her work phone was buzzing on the landing table, over and over. #speaker:Daniel #voice:daniel_04
I read it. I wanted to know who she talked to all night instead of me. Then I went back to bed. #speaker:Daniel #voice:daniel_05 #clue:read_it
The landing light was off. I never looked down the stairs. I have to live with that. #speaker:Daniel #voice:daniel_06
* [Why lie about it?]
  Why lie about it? #me
  Because a husband who reads his wife's phone looks like a man who pushes her. #speaker:Daniel
* [Did you reply to him?]
  Did you reply to him? #me
  No. I didn't know how. #speaker:Daniel
- And Detective. Marek lived in that house with her before me. He knows that step better than I do. #speaker:Daniel
She never changed the lock on the back door. I'd bet my life Marek still has a key. #speaker:Daniel #clue:marek_key
Daniel told me what he did. Poor man. Poor, stupid man. #speaker:Agnes #thread:Agnes
Sergeant Okafor sent me his photos from the house. He says there's nothing in them. #speaker:Agnes
The front door, as they found it. #speaker:Agnes #photo:sp_scene_door
The landing. #speaker:Agnes #photo:sp_scene_landing
The stairs. I can't look at it. #speaker:Agnes #photo:sp_scene_stairs #lead:the_stairs
-> DONE

=== after_mug ===
Agnes. Under the second step, by the glass: a piece of violet china. #me #thread:Agnes
She went down with tea. Not wine. #me
Her Lamplight mug. The one with the chip. She wouldn't drink from anything else. #speaker:Agnes
I'm sending your page to Sergeant Okafor now. #speaker:Agnes
#pause:1800
#call:Okafor
Okafor. Agnes forwarded your page. #incall #voice:okafor_call_01
A chained front door. A wine glass. An old key to the back. #incall #voice:okafor_call_02
It's not enough to reopen a sudden death. #incall #voice:okafor_call_03
But I've asked for her bloods to be rushed. And I'll find out where Marek Lind was on Thursday night. #incall #voice:okafor_call_04
Don't go near that house without me. #incall #voice:okafor_call_05
#endcall
#music:off
Your screen lights up. A number you don't know. #pause:1400 #time:23:47
are you still there detective #speaker:Unknown
#pause:2500
Chapter 2 · The Regulars #title:Coming soon #chapter:2 #recap:Daniel says he read Sparrow's message and never looked down. Someone cleared away Ruth's mug and left a wine glass. Who was in her hall after she fell? And Sparrow knows who has her phone now.
-> DONE
