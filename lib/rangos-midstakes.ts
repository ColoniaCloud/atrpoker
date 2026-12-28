// Rangos preflop ATR para mid stakes, creados por Dogthor.
// Leídos por color del visor de itch.io (subida 8676062).

import type { Spot } from "./rangos";

export const SPOTS_MID: Spot[] = [
  {
    "id": "utg-oop",
    "kind": "open",
    "hero": "UTG",
    "villains": [],
    "label": "UTG",
    "variant": "Fuera de posición",
    "groups": {
      "red": "AA AKs KK QQ",
      "yellow": "AQs ATs AKo KQs QJs JJ JTs TT 99 88 77 76s 65s",
      "green": "AJs A5s KJs AQo",
      "blue": "A9s A8s A7s A6s A4s A3s A2s KTs K9s KQo QTs AJo T9s 98s 87s 66 55 44",
      "gray": "K8s Q9s KJo J9s ATo 54s 33 22"
    }
  },
  {
    "id": "utg-ip",
    "kind": "open",
    "hero": "UTG",
    "villains": [],
    "label": "UTG",
    "variant": "En posición",
    "groups": {
      "red": "AA AKs KK",
      "yellow": "AQs AJs AKo KQs KTs QQ QJs JJ JTs TT 99 88 76s",
      "green": "ATs A5s KJs",
      "blue": "A9s A8s A7s A6s A4s A3s A2s K9s AQo KQo QTs AJo T9s 98s 87s 77 66 65s 55 44",
      "gray": "K8s Q9s KJo J9s ATo 54s 33 22"
    }
  },
  {
    "id": "mp-oop",
    "kind": "open",
    "hero": "MP",
    "villains": [],
    "label": "MP",
    "variant": "Fuera de posición",
    "groups": {
      "red": "AA AKs AKo KK QQ JJ",
      "yellow": "AQs AJs KQs QJs JTs TT T9s 99 98s 88 87s 77 76s",
      "green": "ATs A5s KJs AQo",
      "blue": "A9s A8s A7s A6s A4s A3s A2s KTs K9s K8s KQo QTs Q9s AJo KJo QJo J9s ATo 66 65s 55 54s 44",
      "gray": "K7s K6s K5s Q8s J8s KTo QTo T8s A9o 97s 86s 33 22"
    }
  },
  {
    "id": "mp-ip",
    "kind": "open",
    "hero": "MP",
    "villains": [],
    "label": "MP",
    "variant": "En posición",
    "groups": {
      "red": "AA AKs KK",
      "yellow": "AQs AJs AKo KQs KJs KTs QQ QJs QTs JJ JTs TT T9s 99 88 77 76s",
      "green": "ATs A5s AQo",
      "blue": "A9s A8s A7s A6s A4s A3s A2s K9s K8s KQo Q9s AJo KJo QJo J9s ATo 98s 87s 66 65s 55 54s 44",
      "gray": "K7s K6s K5s Q8s J8s KTo QTo T8s A9o 97s 86s 33 22"
    }
  },
  {
    "id": "co-oop",
    "kind": "open",
    "hero": "CO",
    "villains": [],
    "label": "CO",
    "variant": "Fuera de posición",
    "groups": {
      "red": "AA AKs AKo KK QQ JJ TT",
      "yellow": "AQs AJs ATs A9s KQs QJs QTs JTs T9s 99 98s 88 87s 77 76s 66 65s",
      "blue": "A8s A7s A6s A3s A2s K9s K8s K7s K6s K5s KQo Q9s Q8s Q7s KJo QJo J9s J8s J7s ATo KTo QTo JTo T8s A9o 97s 86s 55 54s 44 33 22",
      "green": "A5s A4s KJs KTs AQo AJo",
      "gray": "K4s K3s Q6s Q5s T7s A8o A5o 43s"
    }
  },
  {
    "id": "co-ip",
    "kind": "open",
    "hero": "CO",
    "villains": [],
    "label": "CO",
    "variant": "En posición",
    "groups": {
      "red": "AA AKs AKo KK QQ",
      "yellow": "AQs AJs ATs A9s A4s A3s KQs KJs QJs QTs JJ JTs TT T9s 99 98s 88 87s 77 76s 66 65s 55",
      "blue": "A8s A7s A6s A2s K9s K8s K7s K6s K5s KQo Q9s Q8s Q7s AJo KJo QJo J9s J8s J7s ATo KTo QTo JTo T8s A9o 97s 86s 54s 44 33 22",
      "green": "A5s KTs AQo",
      "gray": "K4s K3s Q6s Q5s T7s A8o A5o 43s"
    }
  },
  {
    "id": "btn-sb",
    "kind": "open",
    "hero": "BTN",
    "villains": [
      "SB"
    ],
    "label": "BTN",
    "variant": "3-bet de SB",
    "groups": {
      "red": "AA AKs AKo KK QQ JJ",
      "yellow": "AQs AJs ATs A9s A8s A7s A6s A5s A4s A3s KQs KJs KTs K9s K8s AQo KQo QJs QTs Q9s AJo JTs J9s J8s TT T9s T8s 99 98s 97s 88 87s 86s 77 76s 75s 66 65s 64s 55 54s 44 33 22",
      "green": "A2s K7s KJo ATo",
      "blue": "K6s K5s K4s K3s K2s Q8s Q7s Q6s Q5s Q4s Q3s QJo J7s J6s J5s KTo QTo JTo T7s T6s A9o K9o Q9o J9o T9o 96s A8o K8o 98o A7o A6o A5o A4o A3o",
      "gray": "Q2s J4s J3s T5s 95s Q8o J8o T8o 85s 84s K7o 74s 63s 53s 43s A2o"
    }
  },
  {
    "id": "btn-bb",
    "kind": "open",
    "hero": "BTN",
    "villains": [
      "BB"
    ],
    "label": "BTN",
    "variant": "3-bet de BB",
    "groups": {
      "red": "AA AKs AKo KK QQ",
      "yellow": "AQs AJs ATs A9s A5s A4s KQs KJs KTs AQo KQo QJs QTs AJo JJ JTs J9s TT T9s 99 98s 88 87s 77 76s 66 65s 55 54s 44 33 22",
      "blue": "A8s A7s A6s A2s K8s K7s K6s K5s K4s K3s K2s Q9s Q8s Q7s Q6s Q5s Q4s Q3s KJo QJo J8s J7s J6s J5s KTo QTo JTo T8s T7s T6s A9o K9o Q9o J9o T9o 97s 96s A8o K8o 98o 86s A7o 75s A6o 64s A5o A4o A3o",
      "green": "A3s K9s ATo",
      "gray": "Q2s J4s J3s T5s 95s Q8o J8o T8o 85s 84s K7o 74s 63s 53s 43s A2o"
    }
  },
  {
    "id": "sb-bb",
    "kind": "open",
    "hero": "SB",
    "villains": [
      "BB"
    ],
    "label": "SB",
    "variant": "Contra BB",
    "groups": {
      "red": "AA AKs AKo KK QQ JJ TT",
      "yellow": "AQs AJs ATs A9s A8s A7s A6s A5s A4s KQs KJs KTs K9s K8s K7s K6s KQo QJs QTs Q9s QJo JTs J9s J8s T9s T8s 99 98s 97s 88 87s 86s 77 76s 75s 66 65s 64s 55 54s 44 33 22",
      "green": "A3s A2s AQo Q8s AJo KJo ATo",
      "blue": "K5s K4s K3s K2s Q7s Q6s Q5s Q4s Q3s Q2s J7s J6s J5s J4s KTo QTo JTo T7s T6s A9o K9o Q9o J9o T9o 96s A8o K8o J8o T8o 98o 85s A7o 74s A6o A5o 53s A4o",
      "gray": "J3s J2s T5s T4s T3s 95s 94s 93s Q8o 84s 83s K7o Q7o J7o 97o 87o 73s 76o 63s 43s 42s A3o 32s A2o"
    }
  },
  {
    "id": "3b-mp-utg",
    "kind": "threebet",
    "hero": "MP",
    "villains": [
      "UTG"
    ],
    "label": "MP vs temprana",
    "groups": {
      "red": "AA AKs AKo KK",
      "yellow": "AQs QQ JJ TT 99",
      "blue": "AJs ATs A5s KQs KJs AQo QJs JTs T9s"
    }
  },
  {
    "id": "3b-co-utg",
    "kind": "threebet",
    "hero": "CO",
    "villains": [
      "UTG"
    ],
    "label": "CO vs temprana",
    "groups": {
      "red": "AA AKs AKo KK",
      "yellow": "AQs QQ JJ TT 99",
      "blue": "AJs ATs A5s A4s KQs KJs AQo QJs JTs 88"
    }
  },
  {
    "id": "3b-co-mp",
    "kind": "threebet",
    "hero": "CO",
    "villains": [
      "MP"
    ],
    "label": "CO vs MP",
    "groups": {
      "red": "AA AKs AKo KK",
      "yellow": "AQs QQ JJ TT 99",
      "blue": "AJs ATs A5s A4s KQs KJs AQo QJs JTs 88"
    }
  },
  {
    "id": "3b-btn-utg",
    "kind": "threebet",
    "hero": "BTN",
    "villains": [
      "UTG"
    ],
    "label": "BTN vs temprana",
    "groups": {
      "yellow": "AA AQs AJs KQs QJs JJ JTs TT T9s 99",
      "red": "AKs AKo KK QQ",
      "blue": "ATs A5s A4s KJs KTs AQo AJo 88"
    }
  },
  {
    "id": "3b-btn-mp",
    "kind": "threebet",
    "hero": "BTN",
    "villains": [
      "MP"
    ],
    "label": "BTN vs MP",
    "groups": {
      "yellow": "AA AQs AJs ATs KQs QJs JJ JTs TT T9s 99 88 76s",
      "red": "AKs AKo KK QQ",
      "blue": "A9s A5s A4s KJs KTs AQo KQo QTs AJo 77"
    }
  },
  {
    "id": "3b-btn-co",
    "kind": "threebet",
    "hero": "BTN",
    "villains": [
      "CO"
    ],
    "label": "BTN vs CO",
    "groups": {
      "yellow": "AA AQs AJs ATs A5s KQs KJs KTs AQo QJs JTs TT T9s 99 88 77 76s 66 65s",
      "red": "AKs AKo KK QQ JJ",
      "blue": "A9s A8s A4s A3s K9s KQo QTs Q9s AJo J9s ATo 98s 87s"
    },
    "unknown": "A2s K2s Q2s J2s T2s 92s 82s 72s 62s A5o K5o Q5o J5o T5o 95o 85o 75o 65o 55 54s 53s 52s A4o K4o Q4o J4o T4o 94o 84o 74o 64o 54o 44 43s 42s A3o K3o Q3o J3o T3o 93o 83o 73o 63o 53o 43o 33 32s A2o K2o Q2o J2o T2o 92o 82o 72o 62o 52o 42o 32o 22"
  },
  {
    "id": "3b-sb-utg",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "UTG"
    ],
    "label": "SB vs temprana",
    "groups": {
      "yellow": "AA AQs AJs JJ JTs TT",
      "red": "AKs AKo KK QQ",
      "blue": "ATs A5s KQs KJs KTs AQo QJs T9s 99 98s 88"
    }
  },
  {
    "id": "3b-sb-mp",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "MP"
    ],
    "label": "SB vs MP",
    "groups": {
      "yellow": "AA AQs AJs JJ JTs TT",
      "red": "AKs AKo KK QQ",
      "blue": "ATs A5s KQs KJs KTs AQo QJs T9s 99 98s 88"
    }
  },
  {
    "id": "3b-sb-co",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "CO"
    ],
    "label": "SB vs CO",
    "groups": {
      "yellow": "AA AQs AJs ATs A5s KQs KJs QJs JJ JTs TT T9s 99 88 77 76s",
      "red": "AKs AKo KK QQ",
      "blue": "A4s KTs AQo QTs AJo J9s 87s"
    }
  },
  {
    "id": "3b-sb-btn",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "BTN"
    ],
    "label": "SB vs BTN",
    "groups": {
      "yellow": "AA AQs AJs ATs A5s A4s KQs KJs KTs AQo QJs QTs JTs TT T9s 99 88 87s 77 76s 66 65s",
      "red": "AKs AKo KK QQ JJ",
      "blue": "A9s A8s A3s K9s KQo Q9s AJo J9s ATo T8s 55"
    }
  },
  {
    "id": "bb-utg",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "UTG"
    ],
    "label": "vs temprana",
    "groups": {
      "red": "AA AKs AKo KK QQ",
      "yellow": "AQs AJs KQs JJ JTs",
      "green": "ATs A5s A4s KJs QJs T9s 76s 65s",
      "blue": "A9s A8s A7s A6s A3s A2s KTs K9s K8s K7s K6s K5s K4s AQo KQo QTs Q9s Q8s Q7s Q6s AJo KJo QJo J9s J8s J7s ATo KTo TT T8s T7s 99 98s 97s 88 87s 86s 77 75s 66 64s 55 54s 53s 44 43s 33 22"
    }
  },
  {
    "id": "bb-co",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "CO"
    ],
    "label": "vs CO",
    "groups": {
      "red": "AA AKs AKo KK QQ JJ",
      "yellow": "AQs AJs ATs KQs KJs QJs JTs TT T9s 99 87s 76s 65s",
      "green": "A9s A5s A4s A3s KTs QTs Q9s J9s 98s 54s",
      "blue": "A8s A7s A6s A2s K9s K8s K7s K6s K5s K4s K3s K2s AQo KQo Q8s Q7s Q6s Q5s Q4s Q3s AJo KJo QJo J8s J7s J6s ATo KTo QTo JTo T8s T7s T6s A9o 97s 96s A8o 88 86s 85s 77 75s 74s 66 64s 63s A5o 55 53s 44 43s 33 22"
    }
  },
  {
    "id": "bb-btn",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "BTN"
    ],
    "label": "vs BTN",
    "groups": {
      "yellow": "AA AQs AJs ATs A9s A5s A4s KQs KJs KTs AQo QJs QTs JTs TT T9s 99 88 87s 77 76s 65s",
      "red": "AKs AKo KK QQ JJ",
      "blue": "A8s A7s A6s A2s K8s K7s K6s K5s K4s K3s K2s Q8s Q7s Q6s Q5s Q4s Q3s Q2s AJo KJo QJo J8s J7s J6s J5s J4s ATo KTo QTo JTo T7s T6s T5s A9o K9o Q9o J9o T9o 96s 95s A8o 98o 85s A7o 75s 74s A6o 66 64s 63s A5o 55 54s 53s A4o 44 43s 33 22",
      "green": "A3s K9s KQo Q9s J9s T8s 98s 97s 86s"
    }
  },
  {
    "id": "bb-sb",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "SB"
    ],
    "label": "vs SB",
    "groups": {
      "yellow": "AA AQs AJs ATs A9s KQs KJs KTs AQo QJs QTs AJo JTs T9s 99 98s 88 87s 77 76s 65s",
      "red": "AKs A5s A4s AKo KK QQ JJ TT",
      "blue": "A8s A7s A6s A2s K9s K8s K5s K4s K3s K2s KQo Q9s Q8s Q7s Q6s Q5s Q4s Q3s Q2s KJo QJo J9s J7s J6s J4s J3s J2s ATo KTo QTo JTo T8s T7s T6s T4s T3s A9o K9o Q9o J9o T9o 97s 96s 95s 94s 93s A8o T8o 98o 86s 85s 84s A7o 97o 87o 75s 74s 73s A6o K6o 86o 76o 66 64s 63s 62s A5o K5o 65o 55 54s 53s 52s A4o 54o 44 43s 42s 33 32s 22",
      "green": "A3s K7s K6s J8s J5s T5s T2s K8o Q8o J8o K7o A3o A2o"
    }
  },
  {
    "id": "sqz-ep",
    "kind": "squeeze",
    "villains": [
      "UTG",
      "MP"
    ],
    "label": "vs temprana",
    "groups": {
      "red": "AA AKs AQs AJs ATs A5s AKo KK KQs KJs AQo QQ QJs JJ JTs TT 99"
    }
  },
  {
    "id": "sqz-eplate",
    "kind": "squeeze",
    "villains": [
      "UTG",
      "CO"
    ],
    "label": "vs temprana + tardía",
    "groups": {
      "red": "AA AKs AQs AJs ATs A5s AKo KK KQs KJs KTs AQo KQo QQ QJs AJo JJ JTs TT T9s 99 88 77"
    }
  },
  {
    "id": "sqz-late",
    "kind": "squeeze",
    "villains": [
      "CO",
      "BTN"
    ],
    "label": "vs tardías",
    "groups": {
      "red": "AA AKs AQs AJs ATs A5s A4s A3s AKo KK KQs KJs KTs AQo KQo QQ QJs QTs AJo JJ JTs J9s TT T9s 99 98s 88 87s 77 76s 66 65s"
    }
  },
  {
    "id": "sqz-bb",
    "kind": "squeeze",
    "hero": "BB",
    "villains": [
      "BTN",
      "SB"
    ],
    "label": "BB vs BTN y SB",
    "groups": {
      "red": "AA AKs AQs AJs ATs A9s A8s A7s A6s A5s A4s A3s A2s AKo KK KQs KJs KTs K5s K4s K3s K2s AQo KQo QQ QJs QTs Q4s Q3s Q2s JJ JTs TT T9s 99 98s 97s 88 87s 86s 77 76s 75s 66 65s 64s 54s A4o A3o A2o"
    }
  }
];
