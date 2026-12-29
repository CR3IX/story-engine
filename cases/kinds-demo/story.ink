// Kinds demo: a tiny sample case that shows every v3 evidence kind and the message forensics, content only.
// Knots the engine runs: intro, after_<evidenceId>, finale.
VAR name = "Detective"
// Blocks v6 (docs/blocks-v6.md): Agnes's attitude, moved by #tone choices (src/engine/tone.ts).
VAR tone_Agnes = 0

=== intro ===
Thanks for coming out this late. Ruth's work phone is yours tonight. #speaker:Agnes #time:00:05 #recap:Ruth fell on her stairs before 23:40. Sparrow's messages to her are still on the line's server.
She answered our night line. For six weeks a man called Sparrow wrote to her. He never speaks, he only types. #speaker:Agnes
The police say she fell on the stairs before 23:40. Sparrow's messages are still on the line's server. #speaker:Agnes
Ruth said she hid something in a blue tin. I promised not to tell anyone. #speaker:Agnes #deleted:flag:backup
Daniel, her husband, wants to help. He'll message you. #speaker:Agnes
I was asleep by eleven. I definately didn't hear her fall. #speaker:Daniel #edited:I was up late, reading. \| I was asleep by midnight.
Sorry. I can't sleep. I keep listening to the house. #speaker:Daniel #voice:kd_daniel_1 #bg:key_click #bgtext:Under his voice, fast phone-keyboard clicks. Someone is typing while he talks.
I'll find out what happened. #me #read:00:09
// Blocks v6: the Book club thread is ambient (case.json phone.threads): it arrives quietly and never takes a turn.
Who's bringing the cake on Saturday? #speaker:Bea #thread:bookclub
Search the line archive for anything you noticed. Tap underlined words to note them. #speaker:Agnes #evidence:archive
Iris here, scene photos. This is Ruth's kitchen at 23:30. She posted it too. #speaker:Iris #photo:kd_kitchen #post:p_quiet
-> DONE

// Visual evidence v4 (Iris's thread): each solve opens the next door.
=== after_kitchen ===
A wet umbrella on a dry night. Someone came in from outside. #speaker:Iris
Her browser wants a code. She kept her codes on the fridge, she told me once. #speaker:Iris #lead:fridge
The fridge is in her Kitchen album. #speaker:Iris #lead:fridge_photo
-> DONE

=== after_fridge_lock ===
You're in. Her last page was the building's camera site. #speaker:Iris
-> DONE

=== after_hallway ===
#call:Iris
The chain was off on Thursday, and those are a man's boots. He was already inside. #incall
I'm sending you the stairwell stills. They're out of order, and one isn't from that night. #incall
Stairwell stills, camera 2. #speaker:Iris #evidence:stills
-> DONE

=== after_stills ===
The door, the light, then up the stairs. The daylight one is from last week. #speaker:Iris
Last thing: three voice notes from her phone. Match each to the room it was recorded in. #speaker:Iris #evidence:voices
-> DONE

=== after_voices ===
Kitchen, conservatory, bedroom. She walked through the house while she talked. #speaker:Iris
-> DONE

=== after_note ===
SPARROW, in her own hand, days before. She knew who he was. #speaker:Iris
-> DONE

=== after_archive ===
He spelled it the same way. Definately. #speaker:Agnes #recap:Sparrow and Daniel both spell it "definately".
Ruth kept a hidden album on that phone. It asks for a passcode. #speaker:Agnes
Our anniversary was the 11th of August. She used it for everything. #speaker:Daniel #evidence:phone_lock
Lemon, if it's me. #speaker:Tom #thread:bookclub
-> DONE

=== after_phone_lock ===
The album opened: a blue tin by the door, and the stairs, at 23:39. #speaker:Agnes #recap:Ruth's hidden album showed a blue tin by the door and the stairs at 23:39.
There was a backup in it too. You can recover the message I deleted. #speaker:Agnes
The line's server log: Sparrow's 23:47 message was read on Ruth's phone at 23:48. #speaker:Agnes #item:readlog
I took Daniel's statement this morning. Read it against what you hold. #speaker:Agnes #evidence:statement
-> DONE

=== after_statement ===
He's changed his story. Now he says he went down for water. He even posted it. #speaker:Agnes #share:p_daniel #story:s_daniel
Put the night in order. #speaker:Agnes #evidence:night
-> DONE

=== after_night ===
Eight minutes after she fell, someone typed to her from inside the house. #speaker:Agnes #recap:Someone typed to Ruth from inside the house, eight minutes after she fell.
Ruth's phone, 23:46: the Wi-Fi it was on. Linden-12 is their house. #speaker:Agnes #photo:kd_wifi #item:wifi
* [So who is Sparrow? #tone:Agnes+1]
  Who is Sparrow? #speaker:Agnes #evidence:sparrow
* [Daniel was home. #tone:Agnes-1]
  Then prove who Sparrow is. #speaker:Agnes #evidence:sparrow
- -> DONE

=== after_sparrow ===
{tone_Agnes < 0:Daniel. You saw it before I did.|Daniel. All those kind voice notes.} #speaker:Agnes
Write it down in your case file, Detective. All of it. #speaker:Agnes
-> DONE

=== finale ===
The Night Line #title:Case closed
Ruth knew. She kept him talking so the server would keep every word. #speaker:Agnes
-> DONE
