// Rangos preflop ATR para microlímites (NL2/5/10), creados por Dogthor.
// Transcritos del visor de itch.io (subida 10200969) y comparados celda por celda.

import type { Spot } from "./rangos";

export const SPOTS_MICRO: Spot[] = [
  {
    "id": "open-utg-oop",
    "kind": "open",
    "hero": "UTG",
    "villains": [],
    "label": "UTG",
    "variant": "Fuera de posición",
    "groups": {
      "red": "AA KK AKs",
      "green": "ATs",
      "yellow": "QQ JJ TT 99 88 AQs AJs KQs AKo",
      "blue": "77 66 A9s A8s A7s A6s A5s A4s A3s A2s KJs KTs K9s QJs QTs Q9s JTs J9s T9s AQo AJo ATo KQo KJo"
    }
  },
  {
    "id": "open-utg-ip",
    "kind": "open",
    "hero": "UTG",
    "villains": [],
    "label": "UTG",
    "variant": "En posición",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT 99 AQs AJs KQs AKo",
      "blue": "88 77 66 ATs A9s A8s A7s A6s A5s A4s A3s A2s KJs KTs K9s QJs QTs Q9s JTs J9s T9s AQo AJo ATo KQo KJo"
    }
  },
  {
    "id": "open-mp-ip",
    "kind": "open",
    "hero": "MP",
    "villains": [],
    "label": "MP",
    "variant": "En posición",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT 99 AQs AJs KQs KJs AKo",
      "blue": "88 77 66 55 44 ATs A9s A8s A7s A6s A5s A4s A3s A2s KTs K9s K8s QJs QTs Q9s JTs J9s T9s 98s AQo AJo ATo KQo KJo QJo"
    }
  },
  {
    "id": "open-mp-oop",
    "kind": "open",
    "hero": "MP",
    "villains": [],
    "label": "MP",
    "variant": "Fuera de posición",
    "groups": {
      "red": "AA KK QQ AKs AKo",
      "green": "AQo",
      "yellow": "JJ TT 99 88 AQs AJs ATs KQs KJs QJs JTs",
      "blue": "77 66 55 44 A9s A8s A7s A6s A5s A4s A3s A2s KTs K9s K8s QTs Q9s J9s T9s 98s AJo ATo KQo KJo QJo"
    }
  },
  {
    "id": "open-co-ip",
    "kind": "open",
    "hero": "CO",
    "villains": [],
    "label": "CO",
    "variant": "En posición",
    "groups": {
      "red": "AA KK QQ AKs AKo",
      "green": "AQo",
      "yellow": "JJ TT 99 88 77 AQs AJs ATs KQs KJs KTs QJs QTs JTs T9s",
      "blue": "66 55 44 33 22 A9s A8s A7s A6s A5s A4s A3s A2s K9s K8s K7s K6s K5s Q9s Q8s Q7s J9s J8s J7s T8s 98s 97s 87s 86s 76s AJo ATo A9o KQo KJo KTo QJo QTo JTo"
    }
  },
  {
    "id": "open-co-oop",
    "kind": "open",
    "hero": "CO",
    "villains": [],
    "label": "CO",
    "variant": "Fuera de posición",
    "groups": {
      "red": "AA KK QQ JJ AKs AKo",
      "green": "AQo",
      "yellow": "TT 99 88 77 AQs AJs ATs KQs KJs KTs QJs QTs JTs",
      "blue": "66 55 44 33 22 A9s A8s A7s A6s A5s A4s A3s A2s K9s K8s K7s K6s K5s K4s Q9s Q8s Q7s J9s J8s J7s T9s T8s T7s 98s 97s 87s 86s 76s 65s 54s AJo ATo A9o KQo KJo KTo QJo QTo JTo"
    }
  },
  {
    "id": "open-btn-contra-3-bet-de-sb",
    "kind": "open",
    "hero": "BTN",
    "villains": [
      "SB"
    ],
    "label": "BTN",
    "variant": "3-bet de SB",
    "groups": {
      "red": "AA KK QQ JJ AKs AKo",
      "green": "A2s AJo",
      "yellow": "TT 99 88 77 66 55 AQs AJs ATs A9s A8s A5s A4s A3s KQs KJs KTs K9s QJs QTs Q9s JTs J9s T9s 98s 87s AQo KQo",
      "blue": "44 33 22 A7s A6s K8s K7s K6s K5s K4s K3s K2s Q8s Q7s Q6s Q5s Q4s Q3s J8s J7s J6s J5s T8s T7s T6s 97s 96s 86s 76s 75s 65s 64s 54s ATo A9o A8o A7o A6o A5o A4o KJo KTo K9o K8o QJo QTo Q9o JTo J9o T9o"
    }
  },
  {
    "id": "open-btn-contra-3-bet-de-bb",
    "kind": "open",
    "hero": "BTN",
    "villains": [
      "BB"
    ],
    "label": "BTN",
    "variant": "3-bet de BB",
    "groups": {
      "red": "AA KK QQ AKs AKo",
      "green": "AJo",
      "yellow": "JJ TT 99 88 77 66 AQs AJs ATs A9s A5s A4s A3s KQs KJs KTs K9s QJs QTs Q9s JTs J9s T9s 98s AQo KQo",
      "blue": "55 44 33 22 A8s A7s A6s A2s K8s K7s K6s K5s K4s K3s K2s Q8s Q7s Q6s Q5s Q4s Q3s J8s J7s J6s J5s T8s T7s T6s 97s 96s 87s 86s 76s 75s 65s 64s 54s ATo A9o A8o A7o A6o A5o A4o KJo KTo K9o K8o QJo QTo Q9o JTo J9o T9o"
    }
  },
  {
    "id": "open-sb-contra-bb",
    "kind": "open",
    "hero": "SB",
    "villains": [
      "BB"
    ],
    "label": "SB",
    "variant": "Contra BB",
    "groups": {
      "red": "AA KK QQ JJ AKs AKo",
      "green": "A2s AJo",
      "yellow": "TT 99 88 77 66 55 AQs AJs ATs A9s A8s A5s A4s A3s KQs KJs KTs K9s QJs QTs Q9s JTs J9s T9s 98s 87s AQo KQo",
      "blue": "44 33 22 A7s A6s K8s K7s K6s K5s K4s K3s K2s Q8s Q7s Q6s Q5s Q4s Q3s Q2s J8s J7s J6s J5s J4s T8s T7s T6s 97s 96s 86s 85s 76s 75s 65s 64s 54s ATo A9o A8o A7o A6o A5o A4o KJo KTo K9o K8o QJo QTo Q9o JTo J9o T9o 98o"
    }
  },
  {
    "id": "threebet-mp-contra-open-de-utg",
    "kind": "threebet",
    "hero": "MP",
    "villains": [
      "UTG"
    ],
    "label": "MP vs UTG",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT AQs AKo",
      "blue": "99 AJs ATs A5s KQs KJs QJs JTs AQo"
    }
  },
  {
    "id": "threebet-co-contra-open-de-utg",
    "kind": "threebet",
    "hero": "CO",
    "villains": [
      "UTG"
    ],
    "label": "CO vs UTG",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT AQs AKo",
      "blue": "99 88 AJs ATs A5s A4s KQs KJs QJs JTs AQo"
    }
  },
  {
    "id": "threebet-co-contra-open-de-mp",
    "kind": "threebet",
    "hero": "CO",
    "villains": [
      "MP"
    ],
    "label": "CO vs MP",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT AQs AKo",
      "blue": "99 88 AJs ATs A5s A4s KQs KJs QJs JTs AQo"
    }
  },
  {
    "id": "threebet-btn-contra-open-de-posici-n-temprana",
    "kind": "threebet",
    "hero": "BTN",
    "villains": [
      "UTG"
    ],
    "label": "BTN vs temprana",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT AQs AKo",
      "blue": "99 88 AJs ATs A5s A4s KQs KJs KTs QJs JTs T9s AQo AJo"
    }
  },
  {
    "id": "threebet-btn-contra-open-de-mp",
    "kind": "threebet",
    "hero": "BTN",
    "villains": [
      "MP"
    ],
    "label": "BTN vs MP",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT 99 AQs AJs AKo",
      "blue": "88 77 ATs A9s A5s A4s KQs KJs KTs QJs QTs JTs T9s 76s AQo AJo KQo"
    }
  },
  {
    "id": "threebet-btn-contra-open-de-co",
    "kind": "threebet",
    "hero": "BTN",
    "villains": [
      "CO"
    ],
    "label": "BTN vs CO",
    "groups": {
      "red": "AA KK AKs AKo",
      "yellow": "QQ JJ TT 99 AQs AJs ATs KQs AQo",
      "blue": "88 77 66 A9s A8s A5s A4s A3s KJs KTs K9s QJs QTs Q9s JTs J9s T9s 98s 87s 76s 65s AJo ATo KQo"
    }
  },
  {
    "id": "threebet-sb-contra-open-de-posici-n-temprana",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "UTG"
    ],
    "label": "SB vs temprana",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT AQs AKo",
      "blue": "99 88 AJs ATs A5s KQs KJs KTs QJs JTs T9s 98s AQo"
    }
  },
  {
    "id": "threebet-sb-contra-open-de-mp",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "MP"
    ],
    "label": "SB vs MP",
    "groups": {
      "red": "AA KK AKs",
      "yellow": "QQ JJ TT AQs AKo",
      "blue": "99 88 AJs ATs A5s KQs KJs KTs QJs JTs T9s 98s AQo"
    }
  },
  {
    "id": "threebet-sb-contra-open-de-co",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "CO"
    ],
    "label": "SB vs CO",
    "groups": {
      "red": "AA KK AKs AKo",
      "yellow": "QQ JJ TT 99 AQs AJs",
      "blue": "88 77 ATs A5s A4s KQs KJs KTs QJs QTs JTs J9s T9s 87s 76s AQo AJo"
    }
  },
  {
    "id": "threebet-sb-contra-open-de-btn",
    "kind": "threebet",
    "hero": "SB",
    "villains": [
      "BTN"
    ],
    "label": "SB vs BTN",
    "groups": {
      "red": "AA KK QQ AKs AKo",
      "yellow": "JJ TT 99 88 AQs AJs ATs KQs AQo",
      "blue": "77 66 55 A9s A8s A5s A4s A3s KJs KTs K9s QJs QTs Q9s JTs J9s T9s T8s 87s 76s 65s AJo ATo KQo"
    }
  },
  {
    "id": "bb-bb-contra-open-temprano-bot-n-vs-utg-oop",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "UTG"
    ],
    "label": "vs temprana",
    "groups": {
      "red": "AA KK QQ AKs AKo",
      "yellow": "JJ AQs",
      "green": "AJs ATs A5s A4s KQs KJs QJs JTs T9s 76s 65s",
      "blue": "TT 99 88 77 66 55 44 33 22 A9s A8s A7s A6s A3s A2s KTs K9s K8s K7s K6s K5s K4s QTs Q9s Q8s J9s J8s T8s 98s 87s 54s AQo AJo ATo KQo KJo"
    }
  },
  {
    "id": "bb-bb-contra-open-de-co-oop",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "CO"
    ],
    "label": "vs CO",
    "groups": {
      "red": "AA KK QQ AKs AKo",
      "yellow": "JJ TT AQs",
      "green": "99 AJs ATs A9s A5s A4s A3s KQs KJs KTs QJs QTs Q9s JTs J9s T9s 98s 87s 76s 65s 54s",
      "blue": "88 77 66 55 44 33 22 A8s A7s A6s A2s K9s K8s K7s K6s K5s K4s K3s K2s Q8s Q7s Q6s Q5s Q4s Q3s J8s J7s J6s T8s T7s T6s 97s 96s 86s AQo AJo ATo A9o A8o KQo KJo KTo QJo QTo JTo"
    }
  },
  {
    "id": "bb-bb-contra-open-de-btn-oop",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "BTN"
    ],
    "label": "vs BTN",
    "groups": {
      "red": "KK QQ AKs AKo",
      "yellow": "AA JJ TT 99 AQs AJs AQo",
      "green": "88 77 ATs A9s A5s A4s A3s KQs KJs KTs K9s QJs QTs Q9s JTs J9s T9s T8s 98s 97s 87s 86s 76s 65s KQo",
      "blue": "66 55 44 33 22 A8s A7s A6s A2s K8s K7s K6s K5s K4s K3s K2s Q8s Q7s Q6s Q5s Q4s Q3s Q2s J8s J7s J6s J5s J4s T7s T6s 96s 54s AJo ATo A9o A8o A5o KJo KTo K9o QJo QTo Q9o JTo J9o T9o"
    }
  },
  {
    "id": "bb-bb-contra-open-de-sb-ip",
    "kind": "bb",
    "hero": "BB",
    "villains": [
      "SB"
    ],
    "label": "vs SB",
    "groups": {
      "red": "KK QQ JJ AKs AKo",
      "yellow": "AA TT 99 88 AQs AJs ATs KQs AQo",
      "green": "77 A9s A5s A4s A3s KJs KTs K7s K6s QJs QTs JTs J8s J5s T9s T5s T2s 98s 87s 76s 65s AJo A3o A2o K8o K7o Q8o J8o",
      "blue": "66 55 44 33 22 A8s A7s A6s A2s K9s K8s K5s K4s K3s K2s Q9s Q8s Q7s Q6s Q5s Q4s Q3s Q2s J9s J7s J6s J4s J3s J2s T8s T7s T6s T4s T3s 97s 96s 95s 86s 85s 75s 74s 64s 63s 54s 53s 43s ATo A9o A8o A7o A6o A5o A4o KQo KJo KTo K9o QJo QTo Q9o JTo J9o T9o T8o 98o"
    }
  },
  {
    "id": "squeeze-contra-posiciones-tempranas",
    "kind": "squeeze",
    "villains": [
      "UTG",
      "MP"
    ],
    "label": "vs temprana",
    "groups": {
      "red": "AA KK QQ JJ TT 99 AKs AQs AJs ATs A5s KQs KJs QJs JTs AKo AQo"
    }
  },
  {
    "id": "squeeze-contra-temprana-tard-a",
    "kind": "squeeze",
    "villains": [
      "UTG",
      "CO"
    ],
    "label": "vs temprana + tardía",
    "groups": {
      "red": "AA KK QQ JJ TT 99 88 77 AKs AQs AJs ATs A5s KQs KJs KTs QJs JTs T9s AKo AQo AJo KQo"
    }
  },
  {
    "id": "squeeze-contra-posiciones-tard-as",
    "kind": "squeeze",
    "villains": [
      "CO",
      "BTN"
    ],
    "label": "vs tardías",
    "groups": {
      "red": "AA KK QQ JJ TT 99 88 77 66 AKs AQs AJs ATs A5s A4s A3s KQs KJs KTs QJs QTs JTs J9s T9s 98s 87s 76s 65s AKo AQo AJo KQo"
    }
  },
  {
    "id": "squeeze-bb-contra-btn-y-sb",
    "kind": "squeeze",
    "hero": "BB",
    "villains": [
      "BTN",
      "SB"
    ],
    "label": "BB vs BTN y SB",
    "groups": {
      "red": "AA KK QQ JJ TT 99 88 77 66 AKs AQs AJs ATs A9s A8s A7s A6s A5s A4s A3s A2s KQs KJs KTs K5s K4s K3s K2s QJs QTs Q4s Q3s Q2s JTs T9s 98s 97s 87s 86s 76s 75s 65s 64s 54s AKo AQo A4o A3o A2o KQo"
    }
  }
];
