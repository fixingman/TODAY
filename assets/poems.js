// TODAY — daily poem corpus
// Human-written, public-domain poems about living this day.
// Curated by hand in chat (accept/reject rounds) — never AI-generated.
//
// Shape: { text, author, season }
//   season: 'spring' | 'summer' | 'autumn' | 'winter' | null (year-round)
// Where each poem comes from: docs/poem-sources.json, same order. Not here, because every
// app start downloads this file.
const POEMS = [

  // ── Haiku (trans. Basil Hall Chamberlain, 1902) ─
  {
    text: "Nothing in the cicada's voice\nGives token of a speedy death.",
    author: 'Bashō',
    season: 'summer',
  },
  {
    text: "Awake! awake! I'll make of thee\nMy comrade, sleeping butterfly.",
    author: 'Bashō',
    season: 'spring',
  },
  {
    text: 'But for its voice, the heron were\nA line of snow, and nothing more.',
    author: 'Sōkan',
    season: 'winter',
  },
  {
    text: 'When from the skies that winter shrouds\nThe blossoms flutter round my head,\nSurely the spring its light must shed\nOn lands that lie beyond the clouds.',
    author: 'Kiyohara no Fukayabu',
    season: 'winter',
  },
  // ── English originals ─
  {
    text: "He who binds to himself a joy\nDoes the winged life destroy;\nBut he who kisses the joy as it flies\nLives in eternity's sun rise.",
    author: 'William Blake',
    season: null,
  },
  {
    text: 'That you are here—that life exists and identity,\nThat the powerful play goes on, and you may contribute a verse.',
    author: 'Walt Whitman',
    season: null,
  },
  {
    text: 'There was never any more inception than there is now,\nNor any more youth or age than there is now,\nAnd will never be any more perfection than there is now.',
    author: 'Walt Whitman',
    season: null,
  },
  {
    text: 'Look to this day!\nFor it is life, the very life of life.\nFor yesterday is but a dream,\nAnd tomorrow is only a vision;\nBut today well lived makes\nevery yesterday a dream of happiness,\nAnd every tomorrow a vision of hope.',
    author: 'from the Sanskrit',
    season: null,
  },
  {
    text: "Trust no Future, howe'er pleasant!\nLet the dead Past bury its dead!\nAct,—act in the living Present!\nHeart within, and God o'erhead!",
    author: 'Henry Wadsworth Longfellow',
    season: null,
  },
  {
    text: 'Come, fill the Cup, and in the fire of Spring\nYour Winter-garment of Repentance fling:\nThe Bird of Time has but a little way\nTo flutter—and the Bird is on the Wing.',
    author: 'Omar Khayyám',
    season: 'spring',
  },
  {
    text: 'Gather ye rosebuds while ye may,\nOld Time is still a-flying;\nAnd this same flower that smiles to-day\nTo-morrow will be dying.',
    author: 'Robert Herrick',
    season: 'spring',
  },
  {
    text: 'What is this life if, full of care,\nWe have no time to stand and stare.',
    author: 'W. H. Davies',
    season: null,
  },
  {
    text: 'Time is\nToo slow for those who Wait,\nToo swift for those who Fear,\nToo long for those who Grieve,\nToo short for those who Rejoice;\nBut for those who Love,\nTime is not.',
    author: 'Henry van Dyke',
    season: null,
  },
  {
    text: 'Fall, leaves, fall; die, flowers, away;\nLengthen night and shorten day;\nEvery leaf speaks bliss to me\nFluttering from the autumn tree.',
    author: 'Emily Brontë',
    season: 'autumn',
  },
  {
    text: 'And what is so rare as a day in June?\nThen, if ever, come perfect days;\nThen Heaven tries earth if it be in tune,\nAnd over it softly her warm ear lays.',
    author: 'James Russell Lowell',
    season: 'summer',
  },
  {
    text: "'Summer is coming, summer is coming.\nI know it, I know it, I know it.\nLight again, leaf again, life again, love again,'\nYes, my wild little Poet.",
    author: 'Alfred, Lord Tennyson',
    season: 'summer',
  },
  {
    text: 'Grief melts away\nLike snow in May,\nAs if there were no such cold thing.',
    author: 'George Herbert',
    season: 'spring',
  },
  {
    text: 'My heart leaps up when I behold\nA rainbow in the sky:\nSo was it when my life began;\nSo is it now I am a man.',
    author: 'William Wordsworth',
    season: null,
  },

  // ── Early moderns (all died pre-1956 → PD worldwide) ─
  {
    text: "Life has loveliness to sell,\nAll beautiful and splendid things,\nBlue waves whitened on a cliff,\nSoaring fire that sways and sings,\nAnd children's faces looking up\nHolding wonder like a cup.",
    author: 'Sara Teasdale',
    season: 'summer',
  },
  {
    text: 'Spend all you have for loveliness,\nBuy it and never count the cost;\nFor one white singing hour of peace\nCount many a year of strife well lost,\nAnd for a breath of ecstasy\nGive all you have been, or could be.',
    author: 'Sara Teasdale',
    season: null,
  },
  {
    text: 'These I have loved:\nWhite plates and cups, clean-gleaming,\nRinged with blue lines; and feathery, faery dust;\nWet roofs, beneath the lamp-light; the strong crust\nOf friendly bread; and many-tasting food.',
    author: 'Rupert Brooke',
    season: null,
  },
  {
    text: 'Greatly shining,\nThe Autumn moon floats in the thin sky;\nAnd the fish-ponds shake their backs and flash their dragon scales\nAs she passes over them.',
    author: 'Amy Lowell',
    season: 'autumn',
  },
  {
    text: 'Who has seen the wind?\nNeither I nor you:\nBut when the leaves hang trembling,\nThe wind is passing through.',
    author: 'Christina Rossetti',
    season: null,
  },

  // ── Sufi, bhakti & Stoic voices (all PD worldwide; translations verified
  //    verbatim against Gutenberg/Wikisource source texts) ─
  {
    text: 'Cup-bearer, seize to-day, nor wait\nUntil to-morrow!—or from Fate\nSome passport to felicity,\nSome written surety bring to me!',
    author: 'Hafiz',
    season: null,
  },
  {
    text: 'I laugh when I hear that the fish\nin the water is thirsty:\nYou do not see that the Real is in your home,\nand you wander from forest to forest listlessly!',
    author: 'Kabir',
    season: null,
  },
  {
    text: 'The moon shines in my body,\nbut my blind eyes cannot see it:\nThe moon is within me, and so is the sun.',
    author: 'Kabir',
    season: null,
  },
  {
    text: 'Let life be beautiful like summer flowers\nand death like autumn leaves.',
    author: 'Rabindranath Tagore',
    season: null,
  },
  {
    text: 'If you shed tears when you miss the sun,\nyou also miss the stars.',
    author: 'Rabindranath Tagore',
    season: null,
  },
  {
    text: 'The butterfly counts not months but moments,\nand has time enough.',
    author: 'Rabindranath Tagore',
    season: 'summer',
  },
  {
    text: 'Neither that which is future,\nnor that which is past can hurt thee;\nbut that only which is present.',
    author: 'Marcus Aurelius',
    season: null,
  },
  {
    text: 'No man properly can be said to live\nmore than that which is now present,\nwhich is but a moment of time.',
    author: 'Marcus Aurelius',
    season: null,
  },

  // ── From the pages of Carnegie's How to Stop Worrying (the poems he
  //    quotes are PD even though his 1948 book is not; verified verbatim) ─
  {
    text: 'Happy the man, and happy he alone,\nHe who can call today his own;\nHe who, secure within, can say,\nTomorrow, do thy worst, for I have lived today.',
    author: 'Horace',
    season: null,
  },
  {
    text: 'For every evil under the sun\nThere is a remedy, or there is none;\nIf there be one, try to find it;\nIf there be none, never mind it.',
    author: 'Mother Goose',
    season: null,
  },
  {
    text: "If you can fill the unforgiving minute\nWith sixty seconds' worth of distance run,\nYours is the Earth and everything that's in it.",
    author: 'Rudyard Kipling',
    season: null,
  },
  {
    text: 'The hand writes on. Once written,\nno prayer or wit recalls it—\nno tears wash out a word.\nWhat\'s done is done.',
    author: 'Omar Khayyám',
    season: null,
  },
  {
    text: 'The bird of life is singing in the sun,\nShort is his song, nor only just begun,—\nA call, a trill, a rapture, then—so soon!—\nA silence, and the song is done—is done.',
    author: 'Omar Khayyám',
    season: null,
  },
  {
    text: 'Heed not To-morrow, heed not Yesterday;\nthe magic words of life are Here and Now.',
    author: 'Omar Khayyám',
    season: null,
  },
  {
    text: 'Two men look out through the same bars:\nOne sees the mud, and one the stars.',
    author: 'Frederick Langbridge',
    season: null,
  },
  {
    text: 'I had the blues\nbecause I had no shoes,\nuntil upon the street\nI met a man who had no feet.',
    author: 'traditional',
    season: null,
  },
  {
    text: 'Our main business is not to see\nwhat lies dimly at a distance,\nbut to do what lies clearly at hand.',
    author: 'Thomas Carlyle',
    season: null,
  },
  {
    text: 'Anyone can do his work, however hard, for one day.\nAnyone can live sweetly, patiently, lovingly, purely,\ntill the sun goes down.\nAnd this is all that life really means.',
    author: 'Robert Louis Stevenson',
    season: null,
  },

  // ── Chinese, Greek & Hebrew (all PD worldwide; verified verbatim against
  //    Gutenberg sources) ─
  {
    text: "We cannot keep the gold of yesterday;\nTo-day's dun clouds we cannot roll away.",
    author: 'Li Po',
    season: 'autumn',
  },
  {
    text: 'Oh! she is good, the little rain! and well she knows our need\nWho cometh in the time of spring to aid the sun-drawn seed;\nShe wanders with a friendly wind through silent nights unseen,\nThe furrows feel her happy tears, and lo! the land is green.',
    author: 'Tu Fu',
    season: 'spring',
  },
  {
    text: 'Weeping may endure for a night,\nbut joy cometh in the morning.',
    author: 'Psalm 30',
    season: null,
  },
  {
    text: 'So teach us to number our days,\nthat we may apply our hearts unto wisdom.',
    author: 'Psalm 90',
    season: null,
  },

  // ── Later moderns now PD worldwide (verified verbatim, Gutenberg) ─
  {
    text: 'One must have a mind of winter\nTo regard the frost and the boughs\nOf the pine-trees crusted with snow;\nAnd have been cold a long time\nTo behold the junipers shagged with ice.',
    author: 'Wallace Stevens',
    season: 'winter',
  },
  {
    text: 'Listen . . .\nWith faint dry sound,\nLike steps of passing ghosts,\nThe leaves, frost-crisp’d, break from the trees\nAnd fall.',
    author: 'Adelaide Crapsey',
    season: 'autumn',
  },

  {
    text: 'Among twenty snowy mountains,\nThe only moving thing\nWas the eye of the blackbird.',
    author: 'Wallace Stevens',
    season: 'winter',
  },
  {
    text: 'It was evening all afternoon.\nIt was snowing\nAnd it was going to snow.\nThe blackbird sat\nIn the cedar-limbs.',
    author: 'Wallace Stevens',
    season: 'winter',
  },
  {
    text: 'You are a child of the universe\nno less than the trees and the stars;\nyou have a right to be here.\nAnd whether or not it is clear to you,\nno doubt the universe is unfolding as it should.',
    author: 'Max Ehrmann',
    season: null,
  },

  {
    text: 'I do not know which to prefer,\nThe beauty of inflections\nOr the beauty of innuendoes,\nThe blackbird whistling\nOr just after.',
    author: 'Wallace Stevens',
    season: null,
  },
  {
    text: 'Why, who makes much of a miracle?\nAs to me I know of nothing else but miracles,\nWhether I walk the streets of Manhattan,\nOr dart my sight over the roofs of houses toward the sky.',
    author: 'Walt Whitman',
    season: null,
  },
  {
    text: "Give me the splendid silent sun with all his beams full-dazzling,\nGive me autumnal fruit ripe and red from the orchard,\nGive me a field where the unmow'd grass grows.",
    author: 'Walt Whitman',
    season: 'autumn',
  },
  {
    text: 'Stray birds of summer come to my window to sing and fly away.\nAnd yellow leaves of autumn, which have no songs,\nflutter and fall there with a sigh.',
    author: 'Rabindranath Tagore',
    season: 'autumn',
  },

  // ── US public domain (pub. pre-1931; authors d. post-1956 → still under
  //    copyright in life+70 countries until the 2030s. App is US-hosted.
  //    Cherry-pick decision 2026-07-19: these five kept permanently (Frost ×3,
  //    Yang-ti, Po Chü-i 'After Lunch'); six purged (WCW, Sandburg, H.D.,
  //    Lu Yün, 'Winter Night', 'Ease'). Category closed — no new US-PD-only
  //    additions; worldwide PD is the bar for all future poems. ─
  {
    text: "I'm going out to clean the pasture spring;\nI'll only stop to rake the leaves away\n(And wait to watch the water clear, I may):\nI sha'n't be gone long.—You come too.",
    author: 'Robert Frost',
    season: 'spring',
  },
  {
    text: 'The way a crow\nShook down on me\nThe dust of snow\nFrom a hemlock tree\n\nHas given my heart\nA change of mood\nAnd saved some part\nOf a day I had rued.',
    author: 'Robert Frost',
    season: 'winter',
  },
  {
    text: "Nature's first green is gold,\nHer hardest hue to hold.\nHer early leaf's a flower;\nBut only so an hour.\nThen leaf subsides to leaf.\nSo Eden sank to grief,\nSo dawn goes down to day.\nNothing gold can stay.",
    author: 'Robert Frost',
    season: 'spring',
  },
  {
    text: 'My candle burns at both ends;\nIt will not last the night;\nBut ah, my foes, and oh, my friends—\nIt gives a lovely light!',
    author: 'Edna St. Vincent Millay',
    season: null,
  },
  {
    text: "I'M nobody! Who are you?\nAre you nobody, too?\nThen there's a pair of us—don't tell!\nThey'd banish us, you know.\n\nHow dreary to be somebody!\nHow public, like a frog\nTo tell your name the livelong day\nTo an admiring bog!",
    author: 'Emily Dickinson',
    season: null,
  },

  // ── Early Irish (trans. Kuno Meyer, 1911) ─
  {
    text: 'Ah, blackbird, thou art satisfied\nWhere thy nest is in the bush:\nHermit that clinkest no bell,\nSweet, soft, peaceful is thy note.',
    author: 'Anonymous Irish (9th c.)',
    season: null,
  },
  {
    text: 'A hedge of trees surrounds me,\nA blackbird\'s lay sings to me;\nAbove my lined booklet\nThe trilling birds chant to me.\n\nIn a grey mantle from the top of bushes\nThe cuckoo sings:\nVerily--may the Lord shield me!--\nWell do I write under the greenwood.',
    author: 'Anonymous Irish (9th c.)',
    season: 'spring',
  },
  {
    text: 'My tidings for you: the stag bells,\nWinter snows, summer is gone.\n\nWind high and cold, low the sun,\nShort his course, sea running high.\n\nDeep-red the bracken, its shape all gone--\nThe wild-goose has raised his wonted cry.\n\nCold has caught the wings of birds;\nSeason of ice--these are my tidings.',
    author: 'Anonymous Irish (9th c.)',
    season: 'autumn',
  },

  // ── Sappho (trans. Bliss Carman, 1902) ─
  {
    text: 'In the apple boughs the coolness\nMurmurs, and the grey leaves flicker\nWhere sleep wanders.\n\nIn this garden all the hot noon\nI await thy fluttering footfall\nThrough the twilight.',
    author: 'Sappho (trans. Bliss Carman)',
    season: 'summer',
  },

  // ── Chinese (trans. Arthur Waley, 1918) ─
  {
    text: 'The evening river is level and motionless--\nThe spring colours just open to their full.\nSuddenly a wave carries the moon away\nAnd the tidal water comes with its freight of stars.',
    author: 'Yang-ti (605–617, trans. Arthur Waley)',
    season: 'spring',
  },
  {
    text: 'After lunch--one short nap:\nOn waking up--two cups of tea.\nRaising my head, I see the sun\'s light\nOnce again slanting to the south-west.\nThose who are happy regret the shortness of the day;\nThose who are sad tire of the year\'s sloth.\nBut those whose hearts are devoid of joy or sadness\nJust go on living, regardless of "short" or "long."',
    author: 'Po Chü-i (772–846, trans. Arthur Waley)',
    season: null,
  },

  // ── Round 12 (Jul 2026) ─
  {
    text: "A rough sea, and the Milky Way\nStretching across to Sado's isle.",
    author: 'Bashō',
    season: 'autumn',
  },

  // ── Round 13 (Jul 2026) ─
  {
    text: 'A summer room where, lying down,\nI see the clouds as they go past.',
    author: 'Yaha',
    season: 'summer',
  },
  {
    text: "Sit down by this high-foliaged voiceful pine\nthat rustles her branches beneath the western breezes,\nand beside my chattering waters\nPan's pipe shall bring drowsiness down on thy enchanted eyelids.",
    author: 'Plato (trans. J. W. Mackail)',
    season: 'summer',
  },
  // ── Round 14 (Jul 2026) — Stoics, trans. Farquharson ─
  {
    text: 'Men look for retreats for themselves,\nthe country, the sea-shore, the hills;\nand you yourself, too, are peculiarly accustomed to feel the same want.\nYet all this is very unlike a philosopher,\nwhen you may at any hour you please retreat into yourself.\nFor nowhere does a man retreat into more quiet or more privacy\nthan into his own mind.',
    author: 'Marcus Aurelius (trans. A. S. L. Farquharson)',
    season: null,
  },
  {
    text: "At dawn of day, when you dislike being called, have this thought ready:\n'I am called to man's labour;\nwhy then do I make a difficulty\nif I am going out to do what I was born to do\nand what I was brought into the world for?\nIs it for this that I am fashioned,\nto lie in bedclothes and keep myself warm?'",
    author: 'Marcus Aurelius (trans. A. S. L. Farquharson)',
    season: null,
  },
  {
    text: 'Sunbeams through twinkling pinewoods cast\nTheir shadows on my window screen.\nA night of clouds and rain is past\nAnd, newly blue and freshly green,\nThe Dawn rebuilds my world at last.\nAnd children\'s happy voices rouse the street.',
    author: 'Wen T\'ung (trans. L. Cranmer-Byng)',
    season: 'spring',
  },

  // ── Round 16 (Jul 2026) ─
  {
    text: 'Thanks for today,\nplease for tomorrow.',
    author: 'Mother Askani',
    season: null,
  },

  // ── Round 18 (Jul 2026) — Seneca via Gummere ─
  {
    text: 'There are more things, Lucilius, likely to frighten us\nthan there are to crush us;\nwe suffer more often in imagination than in reality.',
    author: 'Seneca (trans. Richard Mott Gummere)',
    season: null,
  },

  // ── Round 17 (Jul 2026) — Seneca via Aubrey Stewart ─
  {
    text: 'We do not receive a short life,\nbut we make it a short one,\nand we are not poor in days,\nbut wasteful of them.',
    author: 'Seneca (trans. Aubrey Stewart)',
    season: null,
  },
  {
    text: 'Why do you hesitate,\nwhy do you stand back?\nUnless you seize it, it will have fled;\nand even if you do seize it,\nit will still fly.',
    author: 'Seneca (trans. Aubrey Stewart)',
    season: null,
  },

  // ── Round 20 (Jul 2026) — Chamberlain 1902 ─
  {
    text: 'Aye! New Year\'s day, with a clear sky,\nAnd conversation among the sparrows!',
    author: 'Ransetsu',
    season: 'winter',
  },
  {
    text: 'The daylight dawns, and, like a flower,\nOpen the gates of Paradise.',
    author: 'Seibu',
    season: null,
  },

  // ── Round 21 (Jul 2026) — Chamberlain 1902 + Dickinson ─
  {
    text: 'The end of autumn, and some rooks\nAre perched upon a withered branch.',
    author: 'Bashō',
    season: 'autumn',
  },
  {
    text: 'A single river, stretching far\nAcross the moorland swathed in snow.',
    author: 'Bonchō',
    season: 'winter',
  },
  // ── Round 19 (Jul 2026) ─
  {
    text: 'To make a prairie it takes a clover and one bee,\nOne clover, and a bee,\nAnd revery.\nThe revery alone will do,\nIf bees are few.',
    author: 'Emily Dickinson',
    season: null,
  },
  {
    text: 'I stood beside a hill\nSmooth with new-laid snow,\nA single star looked out\nFrom the cold evening glow.\n\nThere was no other creature\nThat saw what I could see—\nI stood and watched the evening star\nAs long as it watched me.',
    author: 'Sara Teasdale',
    season: 'winter',
  },
  {
    text: 'Seek not that the things which happen should happen as you wish;\nbut wish the things which happen to be as they are,\nand you will have a tranquil flow of life.',
    author: 'Epictetus (trans. George Long)',
    season: null,
  },

  // ── Round 22 (Jul 2026) — Publilius Syrus ─
  {
    text: 'It is an unhappy lot which finds no enemies.\nIt is an unhappy lot which an enemy does not envy.',
    author: 'Publilius Syrus (trans. Darius Lyman)',
    season: null,
  },

  // ── Round 25 (Aug 2026) — Hyakunin Isshu (trans. William N. Porter, 1909) ──
  // Four tanka on spring blossoms. Porter d. 1917; all poets d. pre-1200 — PD worldwide.
  // Verified verbatim from Wikisource: A_Hundred_Verses_from_Old_Japan/Poem_N
  {
    text: 'The spring has come, and once again\nThe sun shines in the sky;\nSo gently smile the heavens, that\nIt almost makes me cry,\nWhen blossoms droop and die.',
    author: 'Ki no Tomonori',
    season: 'spring',
  },
  {
    text: 'The village of my youth is gone,\nNew faces meet my gaze;\nBut still the blossoms at thy gate,\nWhose perfume scents the ways,\nRecall my childhood\'s days.',
    author: 'Ki no Tsurayuki',
    season: 'spring',
  },
  {
    text: 'The double cherry trees, which grew\nAt Nara in past days,\nNow beautify this Palace, and\nTheir blossoms all ablaze\nPerfume the royal ways.',
    author: 'Ise no Taifu',
    season: 'spring',
  },
  {
    text: 'The cherry trees are blossoming\nOn Takasago\'s height;\nOh may no mountain mist arise,\nNo clouds so soft and white,\nTo hide them from our sight.',
    author: 'Ōe no Masafusa',
    season: 'spring',
  },

  // ── Round 23 (Jul 2026) — Sara Teasdale, Stars To-night ─
  {
    text: 'Stars over snow,\nAnd in the west a planet\nSwinging below a star—\nLook for a lovely thing and you will find it,\nIt is not far—\nIt never will be far.',
    author: 'Sara Teasdale',
    season: 'winter',
  },
  {
    text: 'Snow-dust driven over the snow\nIn glittering light,\n\nLow hills, far as the eye can go,\nWhite on white;\n\nBlue as a blue jay, shadows run\nDue north from every tree—\n\nChipmunk, do you like the sun,\nThe blowing snow and me?',
    author: 'Sara Teasdale',
    season: 'winter',
  },
  {
    text: 'Evening, and all the birds\nIn a chorus of shimmering sound\nAre easing their hearts of joy\nFor miles around.\n\nThe air is still and sweet,\nThe few first stars are white,—\nOh let me like the birds\nSing before night.',
    author: 'Sara Teasdale',
    season: 'summer',
  },

  // ── Round 24 (Aug 2026) — Latin American, Blackwell anthology ─
  {
    text: 'All things climb a starry stair,\nBy a law that no man knows.\nWhat was yesterday a thorn\nShall tomorrow be a rose.\n\nWhat was once a chrysalid\nSoon shall soar, free fluttering;\nWhat was yesterday a wish\nWill tomorrow be a wing!',
    author: 'Luis G. Urbina',
    season: 'spring',
  },
  {
    text: 'Upon an arch in the prison has fallen a small snowflake.\nIt is a little dove, white as a dream.\n\nShe comes from the turquoise sky, opens her rosy beak\nand says to me tenderly: "She is kind, and thinks of thee!"',
    author: 'Rufino Blanco Fombona',
    season: 'winter',
  },

  // ── Round 33 (Aug 2026) — Syria, Persia, Armenia ─
  {
    text: 'The thunder hath a grandeur, but the rains,\nWithout the thunder, quench the thirst of Earth.',
    author: 'Abu al-Ala al-Ma\'arri (trans. Ameen Rihani)',
    season: null,
  },
  {
    text: 'Roses are a wandering scent from heaven.\nRose-seller, why do you sell your roses?\nFor silver? But with the silver from your roses\nWhat can you buy so precious as your roses?',
    author: 'Abu-Yshac (trans. E. Powys Mathers)',
    season: null,
  },
  {
    text: 'Let the wind blow cold, let it beat my face,\nLet the clouds above heavy snow-flakes fling,\nLet the north wind blow, raging all it will,—\nYet I live in hope soon or late comes spring.\n\nLet the heavy clouds make the clear sky dark,\nLet the dense fogs cover the earth from sight,\nLet the elements be together mixed,\nYet I know the sun will again be bright.',
    author: 'Raphael Patkanian (trans. Alice Stone Blackwell)',
    season: 'winter',
  },

  // ── Round 34 (Aug 2026) — Jamaica ─
  {
    text: 'But oh! for the woods, the flowers\nOf natural, sweet perfume,\nThe heartening, summer showers\nAnd the smiling shrubs in bloom,\nDust-free, dew-tinted at morn,\nThe fresh and life-giving air,\nThe billowing waves of corn\nAnd the birds’ notes rich and clear:—\nFor a man-machine toil-tired\nMay crave beauty too—though he’s hired.',
    author: 'Claude McKay',
    season: 'summer',
  },
  // ── Round 32 (Aug 2026) — !kun oral tradition ─
  {
    text: 'Tell me of something.\nHail, hail!\nWhen the sun rises,\nThou must speak to me,\nThat I may eat something.\nThou must speak to me about a little thing,\nThat I may eat.\nHail, hail,\nYoung Moon!',
    author: 'Traditional !kun (recited by !nanni)',
    season: null,
  },

  // ── Round 30 (Aug 2026) — Chinese (trans. H.A. Giles 1898) + Sappho (trans. Bliss Carman 1904) ──
  {
    text: 'The bright moon shining overhead,\nThe stream beneath the breeze\'s touch,\nAre pure and perfect joys indeed, —\nBut few are they who think them such.',
    author: 'Anonymous (Chinese, Tang dynasty, trans. Herbert Giles)',
    season: null,
  },
  {
    text: 'If death be good,\nWhy do the gods not die?\nIf life be ill,\nWhy do the gods still live?\nIf love be naught,\nWhy do the gods still love?\nIf love be all,\nWhat should men do but love?',
    author: 'Sappho (trans. Bliss Carman)',
    season: null,
  },

  // ── Round 29 (Aug 2026) — Japanese (trans. B.H. Chamberlain 1902) ─
  {
    text: '\'Tis a toad\'s croak. Come! hop away\nFrom underneath the fancier\'s house.',
    author: 'Bashō',
    season: 'summer',
  },
  {
    text: 'How cool the air! and through a shower\nThe radiance of the setting sun.',
    author: 'Anonymous (Japanese, trans. B.H. Chamberlain)',
    season: 'summer',
  },
  {
    text: 'A change of garments, and the spring\nGoes into hiding in the chest.',
    author: 'Anonymous (Japanese, Danrin school, trans. B.H. Chamberlain)',
    season: 'spring',
  },

  // ── Round 28 (Aug 2026) — Tamil (Tirukkural, Pope 1886 / Aiyar 1916) ─
  {
    text: 'The loveless to themselves belong alone;\nThe loving men are others\' to the very bone.',
    author: 'Thiruvalluvar (trans. G. U. Pope)',
    season: null,
  },
  {
    text: 'Love without hatred is ripened fruit;\nWithout some lesser strife, fruit immature.',
    author: 'Thiruvalluvar (trans. G. U. Pope)',
    season: null,
  },
  {
    text: 'I was in the sulks: he then sneezed,\nfor he thought that I would bless him saying,\nLong live my beloved!',
    author: 'Thiruvalluvar (trans. V. V. S. Aiyar)',
    season: null,
  },

  // ── Round 26 (Aug 2026) — Korea Review 1906 ─
  {
    text: 'The rivulets of spring o\'erflow with sudden showers,\nIn the distant summer cloud a magic mountain towers,\nAbove the autumn night the frosty moon shines clear,\nLone on a wintry hill a pine-tree standeth drear.',
    author: 'John Mikson',
    season: null,
  },
  // ── Round 35 (Sep 2026) — Ghana, South Africa, Bolivia ──
  {
    text: 'The stream crosses the path,\nThe path crosses the stream;\nWhich of them is the elder?',
    author: 'Traditional Asante (recorded by R. S. Rattray)',
    season: null,
  },
  {
    text: 'And the woman waited long:\nand she said, “Freedom!”',
    author: 'Olive Schreiner',
    season: null,
  },
  {
    text: 'The rivulet that passes through countries and times goes like the spirit,\npursuing a good it cannot reach by pursuing.',
    author: 'Ricardo Jaimes Freyre (trans. Alice Stone Blackwell)',
    season: null,
  },
  {
    text: 'A fox looked at his shadow at sunrise and said,\n“I will have a camel for lunch today.”\nAnd all morning he went about looking for camels.\nBut at noon he saw his shadow again—and he said,\n“A mouse will do.”',
    author: 'Kahlil Gibran',
    season: null,
  },

  // ── Round 36 (Sep 2026) — England, US, Russia, Australia ─
  {
    text: 'I will not waste myself to embers for them,\nNot all for them shall the fires of my life be hot.',
    author: 'D. H. Lawrence',
    season: null,
  },
  {
    text: 'Today you shall have but little song from me,\nFor I belong to the sunlight.\nThis I would not barter for any kingdom.',
    author: 'John Gould Fletcher',
    season: null,
  },
  {
    text: 'The stones and faded flowers,\ntogether with the autumn scent of the leaves,\nall told of forgiveness, melancholy, and peace.',
    author: 'Anton Chekhov (trans. Constance Garnett)',
    season: 'autumn',
  },
  {
    text: 'Quietly as rosebuds\nTalk to the thin air,\nLove came so lightly\nI knew not he was there.',
    author: 'John Shaw Neilson',
    season: null,
  },

  // ── Round 37 (Sep 2026) — seasonal fill ─
  {
    text: 'This lovely morn the dewdrops flash\nLike diamonds on the grass—\nA blaze of sparkling jewels! But\nThe autumn wind, alas!\nScatters them as I pass.',
    author: 'Fun\'ya no Asayasu',
    season: 'autumn',
  },
  {
    text: 'The snow whispers about me,\nAnd my wooden clogs\nLeave holes behind me in the snow.\nBut no one will pass this way\nSeeking my footsteps,\nAnd when the temple bell rings again\nThey will be covered and gone.',
    author: 'Amy Lowell',
    season: 'winter',
  },

  // ── Round 38 (Sep 2026) — Rain Water moment ─
  {
    text: 'On the dusty earth-drum\nBeats the falling rain;\nNow a whispered murmur,\nNow a louder strain.',
    author: 'Joseph S. Cotter, Jr.',
    season: 'spring',
  },

  // ── Round 39 (Sep 2026) — India, Bengal ─
  {
    text: 'The earth is his delightful couch,\nthe arms of the creepers are his pillow,\nthe heaven is his canopy, the winds his fan,\nthe moon is his twinkling lamp.\nThe sage, rejoicing because he has been freed from desire,\nlives in peace and happiness, as though he were the lord of the universe.',
    author: 'Bhartrihari (trans. B. Hale Wortham)',
    season: null,
  },
  {
    text: 'My day is done, and I am like a boat drawn on the beach,\nlistening to the dance-music of the tide in the evening.',
    author: 'Rabindranath Tagore',
    season: null,
  },

  // ── Round 40 (Sep 2026) — the present moment ─
  {
    text: 'Forever is composed of Nows —\n’Tis not a different time,\nExcept for infiniteness\nAnd latitude of home.',
    author: 'Emily Dickinson',
    season: null,
  },

  // ── Round 41 (Sep 2026) — the present through transience ─
  {
    text: 'Ah, yes, because the rose\nFades like the sunset skies;\nBecause rude winter blows\nAll bare, and music dies—\nTherefore, now is to me\nEternity!',
    author: 'Richard Watson Gilder',
    season: null,
  },

  // ── Round 42 (Sep 2026) — existential self-observation ─
  {
    text: 'Meanwhile do I talk to myself as one who hath time.\nNo one telleth me anything new,\nso I tell myself mine own story.',
    author: 'Friedrich Nietzsche (trans. Thomas Common)',
    season: null,
  },

  // ── Round 43 (Sep 2026) — life as the unwritten poem ─
  {
    text: 'My life has been the poem I would have writ,\nBut I could not both live and utter it.',
    author: 'Henry David Thoreau',
    season: null,
  },

  // ── Round 44 (Sep 2026) — love as the source of life's value ─
  {
    text: 'It is true: we love life,\nnot because we are accustomed to life,\nbut because we are accustomed to love.',
    author: 'Friedrich Nietzsche (trans. Alexander Tille)',
    season: null,
  },

  // ── Round 45 (Sep 2026) — happiness through giving light ─
  {
    text: 'Thou great star! What would be thy happiness,\nwere it not for those for whom thou shinest.',
    author: 'Friedrich Nietzsche (trans. Alexander Tille)',
    season: null,
  },

  // ── Round 46 (Oct 2026) — seasonal fill: margin, freedom, snow, slow progress ──
  {
    text: 'There were times when I could not afford to sacrifice\nthe bloom of the present moment to any work,\nwhether of the head or hands.\nI love a broad margin to my life.',
    author: 'Henry David Thoreau',
    season: 'summer',
  },
  {
    text: 'Life seems neither long nor short, and we take no more heed\nto save time or make haste than do the trees and stars.\nThis is true freedom, a good practical sort of immortality.',
    author: 'John Muir',
    season: 'summer',
  },
  {
    text: "Well then, we'll off to see the snow,\nFar as we can without a tumble.",
    author: 'Bashō',
    season: 'winter',
  },
  {
    text: 'If winter should say, “Spring is in my heart,”\nwho would believe winter?',
    author: 'Kahlil Gibran',
    season: 'winter',
  },
  {
    text: 'The moon moves slowly,\nbut it crosses the town.',
    author: 'Traditional Asante (recorded by R. S. Rattray)',
    season: null,
  },
  {
    text: 'We often borrow from our tomorrows\nto pay our debts to our yesterdays.',
    author: 'Kahlil Gibran',
    season: null,
  },

  // ── Round 47 (Oct 2026) — autumn calm, starting small ─
  {
    text: 'No clouds. Weather cool, calm, bright\nas if no great thing was yet ready to be done.',
    author: 'John Muir',
    season: 'autumn',
  },
  {
    text: 'When one would climb a tree,\none begins from the bottom and not from the top.',
    author: 'Traditional Asante (recorded by R. S. Rattray)',
    season: null,
  },

  // ── Rounds 48–49 (Oct 2026) — autumn: late sun, frost, a last butterfly, herons ─
  {
    text: "The south wall warms me: November has begun,\nYet never shone the sun as fair as now\nWhile the sweet last-left damsons from the bough\nWith spangles of the morning's storm drop down\nBecause the starling shakes it, whistling what\nOnce swallows sang.",
    author: 'Edward Thomas',
    season: 'autumn',
  },
  {
    text: "It was a white chrysanthemum\nI came to take away;\nBut, which are coloured, which are white,\nI’m half afraid to say,\nSo thick the frost to-day!",
    author: 'Ōshikōchi no Mitsune',
    season: 'autumn',
  },
  {
    text: 'Poor autumn butterfly!—when left without a comrade,\nit follows after man!',
    author: 'Anonymous (Japanese, trans. Lafcadio Hearn)',
    season: 'autumn',
  },
  {
    text: 'A dried leaf crumbles at a touch,\nBut I have seen many Autumns\nWith herons blowing like smoke\nAcross the sky.',
    author: 'Amy Lowell',
    season: 'autumn',
  },

  // ── Round 51 (Oct 2026) — brief prose and proverbs: November, the year's lag, every day ──
  {
    text: 'Our northern November day itself is like spring water.\nIt is melted frost, dissolved snow.\nThere is a chill in it and an exhilaration also.',
    author: 'John Burroughs',
    season: 'autumn',
  },
  {
    text: 'The season is always a little behind the sun in our climate,\njust as the tide is always a little behind the moon.',
    author: 'John Burroughs',
    season: null,
  },
  {
    text: 'One good word can warm three winter months;\none bad one can stir up anger.',
    author: 'Chinese proverb (trans. William Scarborough)',
    season: 'winter',
  },
  {
    text: 'Write it on your heart\nthat every day is the best day in the year.',
    author: 'Ralph Waldo Emerson',
    season: null,
  },
  {
    text: 'To the attentive eye, each moment of the year has its own beauty,\nand in the same field, it beholds, every hour,\na picture which was never seen before,\nand which shall never be seen again.',
    author: 'Ralph Waldo Emerson',
    season: null,
  },
  {
    text: "No one knows the story\nof to-morrow's dawn.",
    author: 'Traditional Asante (recorded by R. S. Rattray)',
    season: null,
  },
  {
    text: 'Every seed\nis a longing.',
    author: 'Kahlil Gibran',
    season: null,
  },

  // ── Round 52 (Oct 2026) — days and years, roots, slow work, the old moon ──
  {
    text: 'The years teach much\nwhich the days never know.',
    author: 'Ralph Waldo Emerson',
    season: null,
  },
  {
    text: 'He only is rich\nwho owns the day.',
    author: 'Ralph Waldo Emerson',
    season: null,
  },
  {
    text: 'In most enterprises the temptation is always to begin too far along;\nwe want to start where somebody else leaves off.\nGo back to the stump, and see what an impetus you get.',
    author: 'John Burroughs',
    season: null,
  },
  {
    text: 'Turtles can tell more about the roads\nthan hares.',
    author: 'Kahlil Gibran',
    season: null,
  },
  {
    text: 'A root is a flower\nthat disdains fame.',
    author: 'Kahlil Gibran',
    season: null,
  },
  {
    text: 'Remembrance\nis a form of meeting.',
    author: 'Kahlil Gibran',
    season: null,
  },
  {
    text: 'Slow work\nproduces fine goods.',
    author: 'Chinese proverb (trans. William Scarborough)',
    season: null,
  },
  {
    text: 'The ancients see not the modern moon;\nbut the modern moon shone on the ancients.',
    author: 'Chinese proverb (trans. William Scarborough)',
    season: null,
  },

  // ── Round 53 (Oct 2026) ──
  {
    text: 'Our strength grows\nout of our weakness.',
    author: 'Ralph Waldo Emerson',
    season: null,
  },

  // ── Round 54 (Oct 2026) — back to verse: the west wind, honey, a word ──
  {
    text: 'The trumpet of a prophecy! O, wind,\nIf Winter comes, can Spring be far behind?',
    author: 'Percy Bysshe Shelley',
    season: 'winter',
  },
  {
    text: 'The pedigree of honey\nDoes not concern the bee;\nA clover, any time, to him\nIs aristocracy.',
    author: 'Emily Dickinson',
    season: 'summer',
  },
  {
    text: 'A word is dead\nWhen it is said,\nSome say.\nI say it just\nBegins to live\nThat day.',
    author: 'Emily Dickinson',
    season: null,
  },

  // ── The owner's selection (November 2026) — friendship at the table ──
  {
    text: 'You must reflect carefully beforehand\nwith whom you are to eat and drink,\nrather than what you are to eat and drink.\nFor a dinner of meats without the company of a friend\nis like the life of a lion or a wolf.',
    author: 'Epicurus',
    season: null,
  },

  // ── Also a season's own poem (season-data.js, same words), added to summer December 2026 ──
  {
    text: "A mid-day plunge will temper heat;\nThe breeze is rich with forest flowers;\nTo slumber in the shade is sweet;\nAnd charming are the twilight hours.",
    author: "Kālidāsa (trans. Arthur W. Ryder)",
    season: 'summer',
  },
  {
    text: "Under the leaves and cool flowers\nThe wind brought me the sound of a flute\nFrom far away.",
    author: "Li Po (trans. E. Powys Mathers)",
    season: 'summer',
  },
  {
    text: "Although the night is damp,\nThe little firefly ventures out\nAnd slowly lights his lamp.",
    author: "Suiriū (trans. William N. Porter)",
    season: 'summer',
  },
];
