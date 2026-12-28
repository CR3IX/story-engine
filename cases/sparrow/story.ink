// SPARROW. Source of truth: docs/sparrow-bible.md. Written with skills/case-writer.
// Knots the engine calls: intro, after_<evidenceId>, finale.
// Released chapter by chapter (case.json meta.chapters 4, released 1): archive (search) > account (contradiction)
// > page1 (casefile). Chapter 1 ends on the release stop, the line tagged #chapter:2. When chapter 2 ships, that
// line moves to the top of a knot chapter_2 (saves waiting at the stop resume there) and after_page1 diverts to it.
// The opening film is case.json "openingCutscene": "opening". Mid-chapter film: training_tape.
// Voices (case.json): Ruth af_heart, Daniel bm_fable, Agnes older_woman, Okafor man_deep. Sparrow is never voiced.

VAR name = "Detective" // fallback only; the engine sets the player's chosen name

=== intro ===
Chapter 1 · The Read Receipt #title #recap:Saturday night. A volunteer on a night line died at the foot of her stairs. The police call it a fall. #music:noir_low
Detective? Agnes Mbeki, from Lamplight. We spoke this afternoon. #speaker:Agnes
The courier says you have Ruth's work phone now. The police gave it back yesterday. #speaker:Agnes
Lamplight is a night line for lonely people. Not a crisis line. People just talk. #speaker:Agnes
Ruth answered on Tuesdays and Thursdays. Three years. #speaker:Agnes
On Thursday night she fell down her stairs. That's what the police say. #speaker:Agnes
For six weeks a caller wrote to her. He calls himself Sparrow. He only types. #speaker:Agnes
This was still on her screen when they found her. #speaker:Agnes #photo:sp_last_message
The police say he's a stranger online. I don't believe it. I think he knew her. I think he knew her house. #speaker:Agnes #voice:agnes_01
* [I'll read every word.]
  I'll read every word. #me
  Thank you. I couldn't get past Thursday. #speaker:Agnes
* [Why was the line's phone at her house?]
  Why was the line's phone at her house? #me
  Because I said yes. She said he was safer talking to her than to no one. #speaker:Agnes
- Evidence: Ruth's Lamplight log #speaker:Agnes #evidence:archive
Sergeant Okafor gave me this with the phone. #speaker:Agnes #doc:sp_police_note
A broken wine glass on the stairs, they say. Ruth hadn't had a drink in six years. #speaker:Agnes #clue:sober
#pause:1500
Detective, this is Daniel. Ruth's husband. Agnes said you'd have her work phone. #speaker:Daniel #voice:daniel_01
Whatever you need, ask me. She did her shifts in the box room, next to ours. #speaker:Daniel #voice:daniel_02
Every morning she went down first, counting the stairs so she wouldn't wake me. The step that sings, she called it. #speaker:Daniel #voice:daniel_02b
I'll definately be up. I don't really sleep now. #speaker:Daniel
-> DONE

=== after_archive ===
Agnes. Tuesday the first, two minutes to midnight. "the step that sings." #me #thread:Agnes #music:tension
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
Evidence: Daniel's account #evidence:account
-> DONE

=== after_account ===
Ruth's watch stopped at 23:36. Someone opened Sparrow's message at 23:48. The chain was on. #me #thread:Daniel
Who was awake, Daniel? #me
#pause:2200
You're right. I'm sorry. I lied to the police, and I lied to you. #speaker:Daniel #voice:daniel_03
I got up for water. Quarter to twelve. Her work phone was buzzing on the landing table, over and over. #speaker:Daniel #voice:daniel_04
I read it. I wanted to know who she talked to all night instead of me. Then I went back to bed. #speaker:Daniel #voice:daniel_05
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
Write down what the police missed, Detective. I'll send it to Sergeant Okafor tonight. #speaker:Agnes
Evidence: Case file, page 1 #speaker:Agnes #evidence:page1
-> DONE

=== after_page1 ===
Sent to Agnes for Sergeant Okafor. #me #thread:Agnes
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
Chapter 2 · The Regulars #title:Coming soon #chapter:2 #recap:Someone was awake in Ruth's house at 23:48. And Sparrow knows who has her phone now.
-> DONE
