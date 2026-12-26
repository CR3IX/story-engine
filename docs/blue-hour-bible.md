# THE BLUE HOUR: story bible (case 2, `cases/blue-hour/`)

Story director, Dec 26, 2026. Evidence spec: `docs/blue-hour-evidence.md`. Proof: `npx tsx tools/puzzle-checks/blue-hour.ts`. Story: `cases/blue-hour/story.ink`. Answers: `cases/blue-hour/solutions.json`. Panel: `docs/blue-hour-panel.md`.

## Logline

The night before it goes under the hammer, a famous painting turns out to be a copy. Everyone is hunting for the thief who carried it off. You're the only one who thinks it never left the building.

## Promise to the player

- You're an outsider. An art-loss investigator the insurer sends in. Nobody here is your family, and nothing here is your fault.
- You play by watching and examining. Lines arrive one at a time. People text you, send voice notes and photos, and ring you mid-case. Every evidence item is a picture you look at until it gives up its clue.
- The interest is cunning against cunning. The thief planned a quiet, clever crime and even helps you all day. Each clue is a small "he thought of that, but not of this". The last one is yours.
- No timer, no interrogation room, no red string. The case board at the end puts every clue beside ten lots, and you find the one.

## Setting

Ashgrove's is an auction house founded in 1874, in a brick warehouse on a canal in an old harbour city. The city is never named: trams, bridges, rain, gulls, a lighthouse at the harbour mouth. Ashgrove's has four floors that matter:

- **The studio**, top floor: Ines's restoration room, with a UV lamp, an easel and a bench. Its windows open onto the inner light well, which you can see from the roof stairs.
- **The Long Room**, ground floor: the viewing gallery, with the guard desk and key cabinet by the staff door.
- **The loading bay**, ground floor, at the back: a red roller door to the yard, the service lift, and the framing workshop's plaster sacks.
- **The store**, basement: twelve bins of framed lots standing on edge, one pillar, and one camera. There is also an **annex** across the yard, a second store with no camera.

The yard has a gate onto the canal path, and a brass **bids box** set in the gate pillar for phone-bid forms (Saturday's sale only). One camera watches the yard.

Time: one Friday in late autumn, about 08:30 to 15:30. The sale is on Saturday at 11:00.

## The painting

*The Blue Hour* (1911) by Ottilie Brandt, oil on canvas, 61 x 46 cm. A woman leans on a sill at an open window above a harbour at dusk: a thin moon, a lighthouse beam, three small boats, two gulls, a vase of white flowers, a blue curtain. Estimate 1.2 to 1.8 million. Greta Lindqvist, Brandt's friend, owned it from 1931. It is consigned by her grandson Theo.

## The detective (the player)

An independent art-loss investigator retained by the insurer, Meridian Fine Art. The engine sets the name ({name}); everyone calls you "Detective". You speak only in short `#me` lines: dry, curious, kind to frightened people, unimpressed by easy answers. Your habit is the theme. When a crime looks obvious, ask what the obvious version is for.

## Cast and voices (Kokoro)

| character | who | voice | in the case |
|---|---|---|---|
| **Margit Ashgrove** | Director, third generation, 58. Brisk and frightened. The house is in debt and she's restructuring. | `bf_emma` | Rings you at 07:52 to open the case. Sends the camera stills and the bid form. |
| **Felix Moreau** | Senior art handler, 22 years at Ashgrove's, 54. Warm, funny, knows every crate. He is being let go in January when handling is outsourced. **The thief.** | `am_adam` | Your "legs" all day: photos, voice notes, theories (the yard door, Kofi, Theo's umbrella). |
| **Ines Duarte** | Restorer, 41. Precise and prickly. A trained painter. Found the copy under UV at 07:40. | `af_nicole` | Shows you the copy. Becomes a suspect when the tape turns out to be hers. Measures the stretcher. |
| **Kofi Mensah** | Night guard, 47. Proud of his perfect log. His daughter Ama studies abroad, where his 2 am is her afternoon. | `am_michael` | Rings you to confess his roof calls. Sends his 01:59 noodle photo. |
| **Theo Lindqvist** | The seller, 36, Greta's grandson. The family fought over selling. The insurance would pay him 1.6 million if the painting is never found. | `bm_lewis` | Sends the 1978 snapshot. Left his umbrella in the studio. Voice notes, a little drunk on guilt. |
| **Yuki Arai** | Catalogue photographer, 27. Shot *The Blue Hour* three weeks ago. | `af_sky` | Sends her catalogue photo. Traces the file: it was opened on the handlers' shared tablet. |
| **Arthur Penrose** | Meridian's loss adjuster, 63, your client. Dry and old-school. | `bm_george` | Rings mid-case with the lab result on the copy's paint, and the money: who gains. |

Mentioned, no voice: **Dara Achebe** (the other handler, also in chevron boots, size 38), **Ama** (Kofi's daughter), **R. Vey** (a new phone bidder; she is Rosa Vey, Felix's sister, in a red coat).

## The crime, and the true timeline

Felix's plan is to make the theft look like a break-in by an outsider who carried the painting away. Meanwhile the original sits inside a cheap lot in Saturday's sale. His sister buys that lot by phone for a few hundred, and Felix packs and ships it himself, as handlers do. If the copy had gone undetected, a buyer would have found it in a year and the trail would lead to the house. So the copy was always meant to be found, and found fast, so that everyone searches outside.

| when | what really happened |
|---|---|
| 3 weeks ago, 2 Dec | Yuki photographs the painting out of its frame, with Felix handling. At 19:40 the raw catalogue file is opened on the handlers' shared store tablet. Felix sends it to a copyist his sister found online ("decorative reproductions"). |
| Thursday 16:10 | Felix condition-checks lot 21, *Orchard* (56 x 76 cm, portrait, est. 400-600, store bin C3, low). It has a deep frame with a paper backing. His label: "Checked F.M." |
| Thu 19:04 | Felix carries a flat brown-paper parcel (the copy, already stretched) in through the bay from his car. Nobody questions a handler with a parcel. (Yard still 1.) |
| Thu 18:00-21:30 | Viewing party. *The Blue Hour* hangs in the Long Room. Ines leaves at 20:15. |
| Thu 21:50 | Felix carries the painting up to the studio for Ines's 07:30 UV check and covers it. Theo begs for "two minutes alone with it", and Felix lets him: a suspect for later. Theo cries, forgets his umbrella and leaves at 22:05. |
| Thu 22:09 | Felix badges out at the staff door, says goodnight to Kofi, and palms the **store key** from the cabinet. He doesn't leave. He goes down the service stairs and locks himself in the store. |
| Thu 22:31 | Margit leaves through the yard gate with her umbrella. (Yard still 2.) |
| Thu 22:10-02:05 | In the store, out of the camera's sight (bins A1, A3, C3, D3 are blind), Felix slits *Orchard*'s paper backing, ready. |
| Fri 01:59 | Kofi sends Ama his nightly noodle photo. The spoon reflects the cabinet: the store key's hook is already empty. |
| 02:05 | Kofi goes up to the roof to call Ama, as every night, with the roof key and the ladder-chain key on his belt. |
| 02:06-02:15 | Felix takes the **studio key**, swaps the canvases in the studio (same stretcher, so it takes seven minutes) and tears strips from Ines's tape roll. He leaves the studio light on by mistake and locks up. |
| 02:16-02:21 | Felix takes the service lift down (one torn scrap falls on the lift floor), slides the original on its side behind *Orchard*'s canvas and reseals the paper backing with the studio tape. |
| 02:22-02:24 | Felix rides the lift up and hangs both keys back. Then he knocks open the plaster sack by the lift and walks **backwards** from the plaster to the yard door, so the prints point in like a break-in. He leaves the yard door unlatched. In the yard, still walking backwards, he faces the building. (Yard still 4.) |
| 02:25 | Kofi comes down the roof stairs and sees the studio light on across the light well. He writes it down. |
| 05:30 | Kofi panics about his job, tears out the night's page and rewrites it neatly, without the roof or the light. The pen pressed through to the next page. |
| 06:12 | Rosa Vey, in a red coat, posts a phone-bid form in the bids box. She wrote "six hundred" and struck it out, wrote "nine hundred", and folded the form wet. On reflection she blacked the amount out (she'll give it by phone). (Yard still 6.) |
| 07:00 | Felix badges in and "finds" the yard door unlatched. |
| 07:40 | Ines's UV check: the varnish is weeks old. It's a copy. She tapes a note to its back with a strip from her roll. |
| 07:52 | Margit rings you. |

**Why the detective wins.** Felix thought of the copy, the timing, the keys, the camera, the fake break-in and the cheap lot. He didn't think of six small things. The copyist painted the camera's dust. Kofi's pen pressed through his page. A spoon turns the world upside down. Plaster wears off a sole. A torn strip remembers its neighbours. A folded form prints itself backwards.

## Suspects and red herrings

1. **Kofi** (guard). He rewrote his log and was off his post for twenty minutes, so he looks like the inside man. Cleared when he confesses the roof calls and Ama's call log matches. His own log is what dates the swap.
2. **Ines** (restorer). She is a trained painter who could have made the copy. She "found" it, so she controlled the discovery, and the scrap in the lift is from her roll. Cleared because her badge shows her out at 20:15 and never back in. The tape was taken from her bench and the scrap fits only after her own morning strip. Anyone could take it, and someone wanted it traced to her.
3. **Theo** (seller). He was alone with the painting at 21:55, left his umbrella in the studio, and gains 1.6 million if the painting is never found. Arthur makes this sharp mid-case. Cleared because he left at 22:05 by the visitor log and has no access to the store or the file.
4. **Margit** (director). The house is in debt, and last month she raised Ashgrove's own liability cover (Arthur). Cleared because the stills show her leaving at 22:31, and the store key wasn't hers to palm.
5. **The outsider from the yard.** This is Felix's planted story: an unlatched door, prints coming in. It dies at the bootprints, which walked out backwards.

The thief, **Felix**, is hidden in plain sight as the helper. He sends the logbook photo (to sink Kofi), the bay floor (to sell the break-in) and the umbrella (to sink Theo). Every clue is fair against him, but none names him. The board names the lot, and the lot's label names the man.

## Chapter plan

| ch | title | beats | evidence | calls and voice notes |
|---|---|---|---|---|
| 1 | **Not the painting** | 07:52 call. You arrive. Ines and the copy under UV. Felix introduces himself as your legs. Yuki's and Theo's photos arrive. | `glare` (the copy painted Yuki's dust) | **Call: Margit** (opens the case). VN: Ines, Yuki, Theo, Felix. |
| 1 | | Yuki traces the file to the handlers' tablet. Felix points out that Kofi's log is "too neat". | `logbook` (indented writing, two nights) | VN: Yuki, Felix |
| 2 | **Twenty minutes** | Kofi rings in tears: the roof, Ama, the noodle photo. | `spoon` (concave spoon turns the cabinet upside down) | **Call: Kofi**. VN: Kofi (photo), Felix |
| 2 | | The store key went first. Felix: "But the yard door! Someone came in!" | `bootprints` (walked out backwards) | VN: Felix |
| 2 | | It never left the building. Margit: "The store camera recorded nothing." | `storecam` (view edges and pillar) | VN: Margit |
| 3 | **Studio tape** | Arthur rings with money and motives. Ines finds a scrap of tape in the lift. | `tape` (torn-edge chain) | **Call: Arthur**. VN: Ines |
| 3 | | The tape is Ines's. She's furious, then measures the copy's stretcher for you. | `calliper` (cracked LCD, never zeroed) | VN: Ines, Theo |
| 4 | **Under the hammer** | The yard camera's clock was reset by Thursday's power cut. Six stills. | `yardcam` (order: puddle, moon) | VN: Margit |
| 4 | | The red coat's envelope: a phone-bid form, amount blacked out. | `bidform` (wet ink set off across the fold) | VN: Margit, Felix |
| finale | **The case board** | Margit's list of the ten lots big enough to hide it, beside every clue. | `caseboard` (final) | **Call: Theo** (before the board). After: Felix's last voice note, Kofi, Ines, Arthur. |

Calls land at 07:52 (Margit), after the logbook (Kofi), after the store camera (Arthur), and before the board (Theo). The phone rings while the player is between evidence items, never mid-examination. Every call is also kept in the call log.

## The finale (summary)

Board: "Lots big enough to hide it" (Margit's database list). Ten lot cards, all titled with seven-letter words, beside the nine clues. Each clue rules out exactly one lot that nothing else does. The one left is **ORCHARD**, a portrait frame, so the 61 x 46 canvas went in on its side. The story never names it before the board. After the solve: Ines opens *Orchard*'s back and *The Blue Hour* lies behind it, sideways. The label says "Checked F.M.", the boots are size 44 (Dara wears 38), and R. Vey is Rosa Vey, Felix's sister. Felix's last voice note says why: twenty-two years, and a letter in January.

## Art direction

- **Palette:** dusk blues (#1f2a4d, #2b3a67, #5b6fa8) with one warm accent per scene: lamp amber #e8b04a, Ines's tape check blue #3d6fd1, the red coat #c8323a. Paper #f4efe2. Ink #20242c.
- **Style:** flat, clean vector like `docs/art-direction.md`, outline 3, detail 1.5, no gradients except sky and the spoon's steel. Text at least 13 units in a 300-wide viewBox, and anything smaller that matters gets a zoom inset. No colour-only clue: every clue reads in greyscale too (whiteness, depth, shape, position).
- **Photos as photos:** phone photos get a thin white border and a timestamp chip, the 1978 snapshot a yellow cast and rounded corners, camera stills a monospace overlay and slight noise.
- ***The Blue Hour* itself** is the case's emblem. One master drawing is used in four places (the copy, Yuki's photo, the 1978 snapshot, the reveal), so the comparison in `glare` is exact.
- **Faces:** characters appear as simple avatar portraits (head and shoulders, flat colour), never in evidence photos. The thief in the stills is a cap and a hood, never a face.
- **Music:** `noir_low` (investigation bed, double bass and brushed snare), `tension` (pulsing low strings for the reveals of method), `reveal` (solo piano, the board and the ending).
