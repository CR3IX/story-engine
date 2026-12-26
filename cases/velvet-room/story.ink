// The Velvet Room: a short noir sample case (engine v2 proof, content only).
// Knots the engine runs: intro, after_<evidenceId>, finale.
VAR name = "Detective"

=== intro ===
The Velvet Room #title:Bombay, 1958 #recap:A jazz singer, a stolen ledger, and a club owner who wants it all to go away. #music:noir_low
Rain hammers the window of your office above the tailor's shop on Colaba Causeway.
At twelve past one, the telephone on your desk gives a short buzz. A message.
Are you the detective Max told me about? The one who reads people? #speaker:Rosa
I'm Rosa. I sing at the Velvet Room. #speaker:Rosa
They're saying I stole Mr Bhatt's ledger. The black one, with every debt in this city written in it. I didn't. I was on stage all night. Please, come before the police do. #speaker:Rosa #voice:rosa_1
* [I'm on my way.]
  I'm on my way. Don't talk to anyone. #me
  Hurry. #speaker:Rosa
* [Why would anyone think it was you?]
  Why would anyone think it was you? #me
  Because Mr Bhatt has a photograph. He says it's me, at his safe. #speaker:Rosa
- Twenty minutes later the Velvet Room is all brass and cold cigarette smoke. The band has gone home. Rosa hasn't. #pause:600 #photo:club
This was on the piano when I came off stage. My setlist. Somebody has been writing on it. #speaker:Rosa #evidence:setlist
-> DONE

=== after_setlist ===
D. O. C. K. Dock? #speaker:Rosa
Leo plays whatever is on that sheet. He'd never notice. Someone used my songs to send a message to somebody in the room. #speaker:Rosa
And the green ink? #me
Mr Bhatt signs everything in green. That fountain pen of his. He's very proud of it. #speaker:Rosa #voice:rosa_2
Your phone buzzes again. Not a message this time. #pause:500
Inspector Kale, Colaba police. #call:Kale
This is Inspector Kale. I hear you're poking around the Velvet Room at two in the morning. #incall #voice:kale_1
Rosa hired me. She says she didn't take the ledger. #incall #me
Bhatt's photo says she did. Her red coat, at his safe. The clock on the wall says ten to three. #incall #voice:kale_2
Between you and me, Bhatt owes money to half the harbour. If that ledger vanishes, so do his debts. And the insurance pays out. #incall #voice:kale_3 #clue:debts
I'm sending you the photo. Find me something real before morning. #incall #voice:kale_4
#endcall
A photograph arrives a moment later, signed in green ink. #speaker:Kale #evidence:photo
-> DONE

=== after_photo ===
Ten past nine. #speaker:Rosa
I was singing at ten past nine. Forty people watched me do it. #speaker:Rosa
Then someone wore your coat to that safe at nine ten, and Bhatt told the police it was ten to three. #me
Behind the bar, Max is polishing the same glass for the fifth time. #sfx:paper
You want to know who used the office phone tonight? Look at the redial card. I didn't tell you that. #speaker:Max
The office phone sits on Bhatt's desk, beside a bottle of green ink. #evidence:phone
-> DONE

=== after_phone ===
P. A. W. N. S. H. O. P. #me
A pawnshop? Who calls a pawnshop at midnight? #speaker:Rosa
The pawnbrokers on Sassoon Dock open at dawn, for the fishing boats. Interesting timing. #speaker:Kale
Bhatt's insurance policy. Cover on the ledger raised last Monday. #speaker:Kale #doc:policy
You clear a space on the wall of Bhatt's office and pin up everything you know. #music:tension
-> DONE

=== finale ===
The Ledger #title:Case closed #music:reveal
At twenty to six, Inspector Kale walks into a pawnshop on Sassoon Dock and finds Mr Bhatt counting out the price of his own ledger.
Green ink on a setlist, a photograph taken in a mirror, and a man who pawns his own debts. You've got a cunning mind, detective. #speaker:Kale #voice:kale_5
I'm singing tonight. The first song is for you. #speaker:Rosa #voice:rosa_3
Outside, for the first time in three days, the rain stops.
-> DONE
