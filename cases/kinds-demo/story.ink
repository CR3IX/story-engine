// Kinds demo: a tiny sample case that shows every v3 evidence kind and the message forensics, content only.
// Knots the engine runs: intro, after_<evidenceId>, finale.
VAR name = "Detective"

=== intro ===
Thanks for coming out this late. Ruth's work phone is yours tonight. #speaker:Agnes #time:00:05
She answered our night line. For six weeks a man called Sparrow wrote to her. He never speaks, he only types. #speaker:Agnes
The police say she fell on the stairs before 23:40. Sparrow's messages are still on the line's server. #speaker:Agnes
Ruth said she hid something in a blue tin. I promised not to tell anyone. #speaker:Agnes #deleted:flag:backup
Daniel, her husband, wants to help. He'll message you. #speaker:Agnes
I was asleep by eleven. I definately didn't hear her fall. #speaker:Daniel #edited:I was up late, reading. \| I was asleep by midnight.
Sorry. I can't sleep. I keep listening to the house. #speaker:Daniel #voice:kd_daniel_1 #bg:key_click #bgtext:Under his voice, fast phone-keyboard clicks. Someone is typing while he talks.
I'll find out what happened. #me #read:00:09
Search the line archive for anything you noticed. Tap underlined words to note them. #speaker:Agnes #evidence:archive
-> DONE

=== after_archive ===
He spelled it the same way. Definately. #speaker:Agnes
Ruth kept a hidden album on that phone. It asks for a passcode. #speaker:Agnes
Our anniversary was the 11th of August. She used it for everything. #speaker:Daniel #evidence:phone_lock
-> DONE

=== after_phone_lock ===
The album opened: a blue tin by the door, and the stairs, at 23:39. #speaker:Agnes
There was a backup in it too. You can recover the message I deleted. #speaker:Agnes
The line's server log: Sparrow's 23:47 message was read on Ruth's phone at 23:48. #speaker:Agnes #item:readlog
I took Daniel's statement this morning. Read it against what you hold. #speaker:Agnes #evidence:statement
-> DONE

=== after_statement ===
He's changed his story. Now he says he went down for water. #speaker:Agnes
Put the night in order. #speaker:Agnes #evidence:night
-> DONE

=== after_night ===
Eight minutes after she fell, someone typed to her from inside the house. #speaker:Agnes
Ruth's phone, 23:46: the Wi-Fi it was on. Linden-12 is their house. #speaker:Agnes #photo:kd_wifi #item:wifi
* [So who is Sparrow?]
  Who is Sparrow? #speaker:Agnes #evidence:sparrow
* [Daniel was home.]
  Then prove who Sparrow is. #speaker:Agnes #evidence:sparrow
- -> DONE

=== after_sparrow ===
Daniel. All those kind voice notes. #speaker:Agnes
Write it down in your case file, Detective. All of it. #speaker:Agnes
-> DONE

=== finale ===
The Night Line #title:Case closed
Ruth knew. She kept him talking so the server would keep every word. #speaker:Agnes
-> DONE
