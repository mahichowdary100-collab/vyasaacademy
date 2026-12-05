window.VyasaHealthLabs = [
  {
    "id": "dimensions",
    "title": "Dimensions of Health Explorer",
    "goal": "Classify support for body, mind and relationships.",
    "prompt": "Which dimension is most directly supported?",
    "options": [
      [
        "A regular sleep routine",
        "Physical rest is directly supported. Mental wellbeing may improve as well.",
        [
          8,
          4,
          2
        ]
      ],
      [
        "Talking with a trusted adult",
        "Emotional support helps mental wellbeing and uses a social connection.",
        [
          2,
          8,
          5
        ]
      ],
      [
        "Welcoming a new pupil",
        "Participation directly supports social wellbeing.",
        [
          2,
          4,
          8
        ]
      ]
    ],
    "labels": [
      "Physical",
      "Mental",
      "Social"
    ]
  },
  {
    "id": "nutrition",
    "title": "Balanced Nutrition Studio",
    "goal": "Compare variety in three fictional lunchboxes.",
    "prompt": "Which covers more food groups?",
    "options": [
      [
        "Rice alone",
        "It provides energy and shows one food group in this simplified model.",
        [
          1,
          0,
          0,
          0
        ]
      ],
      [
        "Rice and dal",
        "A grain and a pulse add variety.",
        [
          1,
          1,
          0,
          0
        ]
      ],
      [
        "Roti, dal, greens and fruit",
        "All four illustrated groups are represented. This is an example of variety, not a prescription.",
        [
          1,
          1,
          1,
          1
        ]
      ]
    ],
    "labels": [
      "Grain",
      "Protein foods",
      "Vegetables",
      "Fruit"
    ]
  },
  {
    "id": "deficiency",
    "title": "Nutrient and Deficiency Detective",
    "goal": "Match an established textbook association.",
    "prompt": "Which association is correct?",
    "options": [
      [
        "Vitamin C and scurvy",
        "Correct. Scurvy can follow a sustained lack of vitamin C.",
        [
          1
        ]
      ],
      [
        "Iron and influenza",
        "Influenza is caused by a virus. An iron deficiency can cause a form of anaemia.",
        [
          0
        ]
      ],
      [
        "Iodine and goitre",
        "Correct for iodine-deficiency goitre. Goitre can also have other causes.",
        [
          1
        ]
      ]
    ],
    "labels": [
      "Matching association"
    ]
  },
  {
    "id": "hygiene",
    "title": "Hand Hygiene and Contamination Laboratory",
    "goal": "Follow a harmless virtual tracer on shared classroom cards.",
    "prompt": "Which record shows fewer remaining tracer marks?",
    "options": [
      [
        "Before hand hygiene",
        "The starting record contains 12 marks. Marks stand for a harmless virtual tracer.",
        [
          12
        ]
      ],
      [
        "After water-only rinse",
        "The sample record shows fewer marks. This is a fictional comparison.",
        [
          8
        ]
      ],
      [
        "After washing with soap and water",
        "The sample record has the fewest marks. Tracer marks are not a measurement of infection.",
        [
          2
        ]
      ]
    ],
    "labels": [
      "Tracer marks"
    ]
  },
  {
    "id": "classification",
    "title": "Disease Classification Laboratory",
    "goal": "Sort conditions using known causes and transmission routes.",
    "prompt": "Does the condition spread through infection?",
    "options": [
      [
        "Asthma",
        "Non-communicable. Several factors influence asthma.",
        [
          0,
          1
        ]
      ],
      [
        "Typhoid",
        "Communicable. Its agent can spread through contaminated food or water.",
        [
          1,
          0
        ]
      ],
      [
        "Nutritional scurvy",
        "Non-communicable. It develops from a dietary deficiency.",
        [
          0,
          1
        ]
      ],
      [
        "Measles",
        "Communicable. Measles is a viral infection with respiratory transmission.",
        [
          1,
          0
        ]
      ]
    ],
    "labels": [
      "Communicable",
      "Non-communicable"
    ]
  },
  {
    "id": "pathogens",
    "title": "Pathogen Identification Centre",
    "goal": "Compare textbook agents and review the cell models in Chapter 2.",
    "prompt": "Which group is the known causative agent in the example?",
    "options": [
      [
        "Cholera",
        "The agent is a bacterium. A prepared bacterial model illustrates cellular structure.",
        [
          1,
          0,
          0,
          0
        ]
      ],
      [
        "Measles",
        "The agent is a virus. Viruses are distinct from bacteria.",
        [
          0,
          1,
          0,
          0
        ]
      ],
      [
        "Malaria",
        "Plasmodium is a protozoan parasite. The mosquito is the carrier.",
        [
          0,
          0,
          1,
          0
        ]
      ],
      [
        "Ascariasis",
        "A roundworm is the agent.",
        [
          0,
          0,
          0,
          1
        ]
      ]
    ],
    "labels": [
      "Bacteria",
      "Viruses",
      "Protozoa",
      "Worms"
    ]
  },
  {
    "id": "transmission",
    "title": "Disease Transmission Simulator",
    "goal": "Compare fictional recorded contacts before and after a route-specific protection.",
    "prompt": "Which link does the selected intervention interrupt?",
    "options": [],
    "labels": []
  },
  {
    "id": "ventilation",
    "title": "Respiratory Transmission and Ventilation Laboratory",
    "goal": "Compare prepared observations from a classroom marker demonstration.",
    "prompt": "What can a particle marker show and what can it not show?",
    "options": [
      [
        "Low airflow record",
        "More classroom markers remain in the fictional shared-air record.",
        [
          15,
          12,
          9
        ]
      ],
      [
        "Airflow improvement record",
        "The marker count falls faster in this record. The values do not estimate illness.",
        [
          15,
          7,
          3
        ]
      ],
      [
        "Another room with unknown airflow",
        "The difference cannot be attributed to airflow until the comparison controls other factors.",
        [
          15,
          11,
          7
        ]
      ]
    ],
    "labels": [
      "Start",
      "Check 1",
      "Check 2"
    ]
  },
  {
    "id": "water",
    "title": "Safe Water and Sanitation Laboratory",
    "goal": "Trace events using source-protection records.",
    "prompt": "Which control acts most directly on contamination from waste?",
    "options": [
      [
        "Unprotected source",
        "The diagram shows a possible route from waste to a drinking supply.",
        [
          1,
          0,
          0
        ]
      ],
      [
        "Protected source and sanitation",
        "Controls interrupt the model route before drinking. Clear appearance alone cannot confirm safety.",
        [
          1,
          1,
          1
        ]
      ],
      [
        "Only a clear container",
        "Appearance is easier to see but protection of the source is unchanged.",
        [
          1,
          0,
          1
        ]
      ]
    ],
    "labels": [
      "Source considered",
      "Waste separated",
      "Visible check"
    ]
  },
  {
    "id": "mosquito",
    "title": "Mosquito Life Cycle and Vector Control Laboratory",
    "goal": "Move through stored illustrations of egg, larva, pupa and adult.",
    "prompt": "Which prevention action targets potential breeding containers?",
    "options": [
      [
        "Egg",
        "Many mosquitoes use water or water-holding sites early in the life cycle.",
        [
          1,
          0,
          0,
          0
        ]
      ],
      [
        "Larva",
        "Larvae are aquatic in this model.",
        [
          1,
          1,
          0,
          0
        ]
      ],
      [
        "Pupa",
        "The aquatic pupal stage follows the larva.",
        [
          1,
          1,
          1,
          0
        ]
      ],
      [
        "Adult",
        "The flying adult emerges after the pupal stage.",
        [
          1,
          1,
          1,
          1
        ]
      ],
      [
        "Container prevention",
        "Removing unneeded standing water and covering storage interrupt aquatic stages.",
        [
          0,
          0,
          0,
          1
        ]
      ]
    ],
    "labels": [
      "Egg",
      "Larva",
      "Pupa",
      "Adult"
    ]
  },
  {
    "id": "vectors",
    "title": "Malaria and Dengue Transmission Explorer",
    "goal": "Separate agent, vector and host.",
    "prompt": "What changes between the two routes?",
    "options": [],
    "labels": []
  },
  {
    "id": "immunity",
    "title": "Interactive Human Immune System Explorer",
    "goal": "Inspect simplified body stations from barriers to memory.",
    "prompt": "Which stage best explains a quicker response on repeat exposure?",
    "options": [],
    "labels": []
  },
  {
    "id": "vaccination",
    "title": "Vaccination and Immune Memory Simulator",
    "goal": "Compare fixed classroom response curves.",
    "prompt": "Which record rises sooner after the antigen marker appears?",
    "options": [],
    "labels": []
  },
  {
    "id": "resistance",
    "title": "Antibiotics and Antimicrobial Resistance Laboratory",
    "goal": "Compare preset counters before and after hypothetical selection.",
    "prompt": "Can the fraction rise while the resistant count stays the same?",
    "options": [],
    "labels": []
  },
  {
    "id": "research",
    "title": "Master Public Health Research Studio",
    "goal": "Run a fair comparison using fictional observation summaries.",
    "prompt": "Which single changed factor is being investigated?",
    "options": [],
    "labels": []
  }
];
