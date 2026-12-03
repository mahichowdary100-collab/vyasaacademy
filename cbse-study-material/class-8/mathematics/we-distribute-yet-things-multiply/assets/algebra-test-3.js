window.VyasaChapterTest = {
  "length": 19,
  "seconds": 5400,
  "sections": [
    {
      "id": "A",
      "title": "Multiple choice",
      "marksLabel": "8 × 1 = 8 marks"
    },
    {
      "id": "B",
      "title": "Very short answers",
      "marksLabel": "4 × 2 = 8 marks"
    },
    {
      "id": "C",
      "title": "Short answers",
      "marksLabel": "4 × 3 = 12 marks"
    },
    {
      "id": "D",
      "title": "Long answers",
      "marksLabel": "2 × 4 = 8 marks"
    },
    {
      "id": "E",
      "title": "Case study",
      "marksLabel": "1 × 4 = 4 marks"
    }
  ],
  "topicNames": {
    "A01": "Distributive property",
    "A02": "Product increments and decrements",
    "A03": "Identities and equivalent expressions",
    "A04": "Identity 1 and multiplication grids",
    "A05": "Multiplication and simplification",
    "A06": "Fast multiplication",
    "A07": "Identity 1A — Square of a sum",
    "A08": "Identity 1B — Square of a difference",
    "A09": "Identity 1C — Difference of squares",
    "A10": "Pattern investigations",
    "A11": "Mind the Mistake, Mend the Mistake",
    "A12": "Alternative methods and applications",
    "A13": "Textbook reasoning and puzzles"
  },
  "subtopics": {
    "A01.1": "Addition and arrays",
    "A01.2": "Subtraction and reversed order",
    "A01.3": "Terms, signs and prerequisites",
    "A02.1": "Unit changes",
    "A02.2": "Signed or unequal changes",
    "A02.3": "Unchanged-product condition",
    "A03.1": "Identity versus equation",
    "A03.2": "Proof and counterexample",
    "A04.1": "Four products",
    "A04.2": "Grid entries and dimensions",
    "A04.3": "Common-term products",
    "A05.1": "Coefficients, signs and powers",
    "A05.2": "Distribute to every term",
    "A05.3": "Collect like terms and cubing",
    "A06.1": "Multiply by 11",
    "A06.2": "Multiply by 101, 1001 and other shifted sums",
    "A06.3": "Multiply by 99, 999 and other shifted differences",
    "A06.4": "Multiplication by parts and historical attribution",
    "A07.1": "Algebraic expansion",
    "A07.2": "Four-region visual proof",
    "A07.3": "Fast squaring and sign of 2ab",
    "A08.1": "Algebra and signed substitution",
    "A08.2": "Strip overlap visual proof",
    "A08.3": "Fast squaring and reversed differences",
    "A09.1": "Algebraic cancellation",
    "A09.2": "Cut-and-rearrange proof",
    "A09.3": "Midpoint shortcut and reverse factoring",
    "A10.1": "Sum and difference of squares of sums",
    "A10.2": "Higher-power telescoping",
    "A10.3": "Consecutive squares and residues",
    "A10.4": "Growing tile and dot patterns",
    "A11.1": "Missing distribution and cross-products",
    "A11.2": "Invalid collecting, signs and powers",
    "A12.1": "Calendar diagonal products",
    "A12.2": "Area decompositions and borders",
    "A12.3": "Fixed-sum products and alternative squaring",
    "A13.1": "Coin Conjoin",
    "A13.2": "Math Talk and multiple representations"
  },
  "questions": [
    {
      "id": "alg1",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Distributive property",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A01": 1
      },
      "subtopicIds": [
        "A01.1",
        "A01.3"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "A packaging tray has 12 rows split into strips of 5 and 5 columns. How many items are packed?<pre class=\"alg-output\" aria-label=\"Problem layout\">■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\nExample: count two strips sharing the same rows.</pre>",
      "options": [
        "65",
        "10",
        "60",
        "120"
      ],
      "answer": 3,
      "concept": "Multiply both groups by the row count.",
      "solution": "<p>12×5+12×5=60+60=120.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A01",
          "topic": "Distributive property",
          "subtopicIds": [
            "A01.1",
            "A01.3"
          ],
          "reference": "6.1",
          "objective": "Addition and arrays; Terms, signs and prerequisites",
          "prompt": "A packaging tray has 12 rows split into strips of 5 and 5 columns. How many items are packed?",
          "correct": 3,
          "options": [
            "65",
            "10",
            "60",
            "120"
          ],
          "result": 120,
          "answer": "12×5+12×5=60+60=120.",
          "hint": "Multiply both groups by the row count.",
          "skill": "array",
          "diagramReference": "Question-specific text model",
          "visual": "■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\nExample: count two strips sharing the same rows."
        }
      ]
    },
    {
      "id": "alg2",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Product increments and decrements",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A02": 1
      },
      "subtopicIds": [
        "A02.1",
        "A02.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "A 40×29 rectangular grid gains one row and loses one column. What signed change occurs in the number of cells?<pre class=\"alg-output\" aria-label=\"Problem layout\">Original grid    ▪ ▪ ▪\n                 ▪ ▪ ▪\n                 + new row</pre>",
      "options": [
        "-12",
        "-11",
        "70",
        "10"
      ],
      "answer": 0,
      "concept": "Compare (a+1)(b−1) with ab.",
      "solution": "<p>New product (40+1)(29−1) adds 29 and removes 40+1, giving -12.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A02",
          "topic": "Product increments and decrements",
          "subtopicIds": [
            "A02.1",
            "A02.2"
          ],
          "reference": "6.1",
          "objective": "Unit changes; Signed or unequal changes",
          "prompt": "A 40×29 rectangular grid gains one row and loses one column. What signed change occurs in the number of cells?",
          "correct": 0,
          "options": [
            "-12",
            "-11",
            "70",
            "10"
          ],
          "result": -12,
          "answer": "New product (40+1)(29−1) adds 29 and removes 40+1, giving -12.",
          "hint": "Compare (a+1)(b−1) with ab.",
          "skill": "array",
          "diagramReference": "Question-specific text model",
          "visual": "Original grid    ▪ ▪ ▪\n                 ▪ ▪ ▪\n                 + new row"
        }
      ]
    },
    {
      "id": "alg3",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Identities and equivalent expressions",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A03": 1
      },
      "subtopicIds": [
        "A03.1"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "Which equality holds for all x when the added term is 5?",
      "options": [
        "x+5=17",
        "12(x+5)=12x+60",
        "12x=60",
        "x−5=12"
      ],
      "answer": 1,
      "concept": "Check whether any equation restricts x.",
      "solution": "<p>Distribution holds for all x; the other equalities are satisfied at particular x values only.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A03",
          "topic": "Identities and equivalent expressions",
          "subtopicIds": [
            "A03.1"
          ],
          "reference": "6.1",
          "objective": "Identity versus equation",
          "prompt": "Which equality holds for all x when the added term is 5?",
          "correct": 1,
          "options": [
            "x+5=17",
            "12(x+5)=12x+60",
            "12x=60",
            "x−5=12"
          ],
          "result": "12(x+5)=12x+60",
          "answer": "Distribution holds for all x; the other equalities are satisfied at particular x values only.",
          "hint": "Check whether any equation restricts x.",
          "skill": "reason",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg4",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Identity 1 and multiplication grids",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A04": 1
      },
      "subtopicIds": [
        "A04.1",
        "A04.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "In the grid for (12+u)(v−5), which entry lies in row u and column −5?<pre class=\"alg-output\" aria-label=\"Problem layout\">          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □</pre>",
      "options": [
        "5u",
        "−60",
        "−5u",
        "−5v"
      ],
      "answer": 2,
      "concept": "Multiply just the chosen row and column factors.",
      "solution": "<p>The four cells are 12v, −60, uv and −5u.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A04",
          "topic": "Identity 1 and multiplication grids",
          "subtopicIds": [
            "A04.1",
            "A04.2"
          ],
          "reference": "6.1",
          "objective": "Four products; Grid entries and dimensions",
          "prompt": "In the grid for (12+u)(v−5), which entry lies in row u and column −5?",
          "correct": 2,
          "options": [
            "5u",
            "−60",
            "−5u",
            "−5v"
          ],
          "result": "−5u",
          "answer": "The four cells are 12v, −60, uv and −5u.",
          "hint": "Multiply just the chosen row and column factors.",
          "skill": "grid",
          "diagramReference": "Question-specific text model",
          "visual": "          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □"
        }
      ]
    },
    {
      "id": "alg5",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Multiplication and simplification",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A05": 1
      },
      "subtopicIds": [
        "A05.1"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "Multiply (−12x²y)(−5xy³).",
      "options": [
        "−60x³y⁴",
        "17x³y⁴",
        "60x²y³",
        "60x³y⁴"
      ],
      "answer": 3,
      "concept": "Multiply coefficients and add like-base powers.",
      "solution": "<p>(−12)(−5)=60; x²x=x³ and yy³=y⁴.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A05",
          "topic": "Multiplication and simplification",
          "subtopicIds": [
            "A05.1"
          ],
          "reference": "6.1",
          "objective": "Coefficients, signs and powers",
          "prompt": "Multiply (−12x²y)(−5xy³).",
          "correct": 3,
          "options": [
            "−60x³y⁴",
            "17x³y⁴",
            "60x²y³",
            "60x³y⁴"
          ],
          "result": "60x³y⁴",
          "answer": "(−12)(−5)=60; x²x=x³ and yy³=y⁴.",
          "hint": "Multiply coefficients and add like-base powers.",
          "skill": "calculation",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg6",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Fast multiplication",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A06": 1
      },
      "subtopicIds": [
        "A06.1",
        "A06.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "Which pair gives 473×11 and 473×101 in that order?",
      "options": [
        "5,203; 47,773",
        "47,773; 5,203",
        "4,730; 47,300",
        "5,203; 47,300"
      ],
      "answer": 0,
      "concept": "Add the original number to each shifted copy.",
      "solution": "<p>10N+N=5,203; 100N+N=47,773.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A06",
          "topic": "Fast multiplication",
          "subtopicIds": [
            "A06.1",
            "A06.2"
          ],
          "reference": "6.1",
          "objective": "Multiply by 11; Multiply by 101, 1001 and other shifted sums",
          "prompt": "Which pair gives 473×11 and 473×101 in that order?",
          "correct": 0,
          "options": [
            "5,203; 47,773",
            "47,773; 5,203",
            "4,730; 47,300",
            "5,203; 47,300"
          ],
          "result": "5,203; 47,773",
          "answer": "10N+N=5,203; 100N+N=47,773.",
          "hint": "Add the original number to each shifted copy.",
          "skill": "shortcut",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg7",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Identity 1C — Difference of squares",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A09": 1
      },
      "subtopicIds": [
        "A09.1",
        "A09.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "A corner square of side 5 is removed from a larger square of side 17. Which rectangle has exactly the remaining area?<pre class=\"alg-output\" aria-label=\"Problem layout\">┌────────────────┐\n│                │\n│   Remaining    │\n│        ┌───────┤\n│        │ Cut   │\n└────────┴───────┘</pre>",
      "options": [
        "17 by 12",
        "22 by 22",
        "12 by 12",
        "22 by 12"
      ],
      "answer": 3,
      "concept": "The L pieces rearrange to give a sum length and a difference length.",
      "solution": "<p>Using 1C, the area is 289−25 = (17+5)(17−5).</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A09",
          "topic": "Identity 1C — Difference of squares",
          "subtopicIds": [
            "A09.1",
            "A09.2"
          ],
          "reference": "6.2",
          "objective": "Algebraic cancellation; Cut-and-rearrange proof",
          "prompt": "A corner square of side 5 is removed from a larger square of side 17. Which rectangle has exactly the remaining area?",
          "correct": 3,
          "options": [
            "17 by 12",
            "22 by 22",
            "12 by 12",
            "22 by 12"
          ],
          "result": "22 by 12",
          "answer": "Using 1C, the area is 289−25 = (17+5)(17−5).",
          "hint": "The L pieces rearrange to give a sum length and a difference length.",
          "skill": "area",
          "diagramReference": "Difference-of-squares cut-and-rearrange model",
          "visual": "┌────────────────┐\n│                │\n│   Remaining    │\n│        ┌───────┤\n│        │ Cut   │\n└────────┴───────┘"
        }
      ]
    },
    {
      "id": "alg8",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "topic": "Textbook reasoning and puzzles",
      "difficulty": "easy",
      "competency": "Multiple choice",
      "topicMarks": {
        "A13": 1
      },
      "subtopicIds": [
        "A13.1",
        "A13.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "In a 10-row Coin Conjoin Math Talk, direct row counting and pairing must agree. If an inverted target shares 37 positions, which pair gives total coins and moves needed for that target?",
      "options": [
        "37; 18",
        "55; 37",
        "65; 18",
        "55; 18"
      ],
      "answer": 3,
      "concept": "Pair the rows to get r(r+1)/2; keep shared positions.",
      "solution": "<p>There are 1+…+10=55 coins. The target overlaps 37, so move 55−37=18.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A13",
          "topic": "Textbook reasoning and puzzles",
          "subtopicIds": [
            "A13.1",
            "A13.2"
          ],
          "reference": "6.4; Puzzle Time",
          "objective": "Coin Conjoin; Math Talk and multiple representations",
          "prompt": "In a 10-row Coin Conjoin Math Talk, direct row counting and pairing must agree. If an inverted target shares 37 positions, which pair gives total coins and moves needed for that target?",
          "correct": 3,
          "options": [
            "37; 18",
            "55; 37",
            "65; 18",
            "55; 18"
          ],
          "result": "55; 18",
          "answer": "There are 1+…+10=55 coins. The target overlaps 37, so move 55−37=18.",
          "hint": "Pair the rows to get r(r+1)/2; keep shared positions.",
          "skill": "reason",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg9",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "topic": "Distributive property",
      "difficulty": "medium",
      "competency": "Very short answers",
      "topicMarks": {
        "A01": 2
      },
      "subtopicIds": [
        "A01.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "A 5-row display loses its last 4 columns out of 40. Which calculation counts what remains? Enter the count or any equivalent numerical expression. [2]<pre class=\"alg-output\" aria-label=\"Problem layout\">■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\nExample: count two strips sharing the same rows.</pre>",
      "options": null,
      "answer": null,
      "concept": "Remove the same number from each row.",
      "solution": "<p>Each of 5 rows retains 40−4 cells; distributivity gives 5×40−5×4=180.</p><p><strong>Marking</strong> 2 marks for a correct count or equivalent numerical expression.</p>",
      "parts": [
        {
          "topicId": "A01",
          "topic": "Distributive property",
          "subtopicIds": [
            "A01.2"
          ],
          "reference": "6.1",
          "objective": "Subtraction and reversed order",
          "prompt": "A 5-row display loses its last 4 columns out of 40. Which calculation counts what remains?",
          "correct": 0,
          "options": [
            "5×40−5×4",
            "5×40−4",
            "5×(40+4)",
            "(5−4)×40"
          ],
          "result": "5×40−5×4",
          "answer": "Each of 5 rows retains 40−4 cells; distributivity gives 5×40−5×4=180.",
          "hint": "Remove the same number from each row.",
          "skill": "array",
          "diagramReference": "Question-specific text model",
          "visual": "■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\nExample: count two strips sharing the same rows."
        }
      ],
      "exact": "5×40−5×4"
    },
    {
      "id": "alg10",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "topic": "Product increments and decrements",
      "difficulty": "medium",
      "competency": "Very short answers",
      "topicMarks": {
        "A02": 2
      },
      "subtopicIds": [
        "A02.2",
        "A02.3"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "The product (a+2)(b−5) equals ab. Which condition is necessary and sufficient? Your answer should include the relevant computation or reasoning. [2]",
      "options": null,
      "answer": null,
      "concept": "Expand, cancel ab and keep the corner product.",
      "solution": "<p>Δ=2b−5a−10. Setting Δ=0 gives the stated condition.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A02",
          "topic": "Product increments and decrements",
          "subtopicIds": [
            "A02.2",
            "A02.3"
          ],
          "reference": "6.1",
          "objective": "Signed or unequal changes; Unchanged-product condition",
          "prompt": "The product (a+2)(b−5) equals ab. Which condition is necessary and sufficient?",
          "correct": 1,
          "options": [
            "2b=5a",
            "2b=5a+10",
            "2b=5a−10",
            "2b+5a=10"
          ],
          "result": "2b=5a+10",
          "answer": "Δ=2b−5a−10. Setting Δ=0 gives the stated condition.",
          "hint": "Expand, cancel ab and keep the corner product.",
          "skill": "reason",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg11",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "topic": "Fast multiplication",
      "difficulty": "medium",
      "competency": "Very short answers",
      "topicMarks": {
        "A06": 2
      },
      "subtopicIds": [
        "A06.3",
        "A06.4"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "Using multiplication by parts as described by Brahmagupta, what is 473×999 without long multiplication? Your answer should include the relevant computation or reasoning. [2]",
      "options": null,
      "answer": null,
      "concept": "Split 999 into 1000−1.",
      "solution": "<p>The signed split gives 473,000−473=472,527. It is the same distributive principle as multiplying by each chosen part.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A06",
          "topic": "Fast multiplication",
          "subtopicIds": [
            "A06.3",
            "A06.4"
          ],
          "reference": "6.1",
          "objective": "Multiply by 99, 999 and other shifted differences; Multiplication by parts and historical attribution",
          "prompt": "Using multiplication by parts as described by Brahmagupta, what is 473×999 without long multiplication?",
          "correct": 1,
          "options": [
            "473473",
            "472527",
            "473000",
            "46827"
          ],
          "result": 472527,
          "answer": "The signed split gives 473,000−473=472,527. It is the same distributive principle as multiplying by each chosen part.",
          "hint": "Split 999 into 1000−1.",
          "skill": "shortcut",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg12",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "topic": "Mind the Mistake, Mend the Mistake",
      "difficulty": "medium",
      "competency": "Very short answers",
      "topicMarks": {
        "A11": 2
      },
      "subtopicIds": [
        "A11.1",
        "A11.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "A learner writes (x−5)(x+12)=x²+60. Which repair handles the missing products and the wrong sign? Your answer should include the relevant computation or reasoning. [2]",
      "options": null,
      "answer": null,
      "concept": "List all four products before collecting.",
      "solution": "<p>x²+12x−5x−60=x²+7x−60.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A11",
          "topic": "Mind the Mistake, Mend the Mistake",
          "subtopicIds": [
            "A11.1",
            "A11.2"
          ],
          "reference": "6.3",
          "objective": "Missing distribution and cross-products; Invalid collecting, signs and powers",
          "prompt": "A learner writes (x−5)(x+12)=x²+60. Which repair handles the missing products and the wrong sign?",
          "correct": 1,
          "options": [
            "x²−60",
            "x²+7x−60",
            "x²+17x+60",
            "x²+7x+60"
          ],
          "result": "x²+7x−60",
          "answer": "x²+12x−5x−60=x²+7x−60.",
          "hint": "List all four products before collecting.",
          "skill": "error",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg13",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "topic": "Identity 1 and multiplication grids",
      "difficulty": "medium",
      "competency": "Short answers",
      "topicMarks": {
        "A04": 3
      },
      "subtopicIds": [
        "A04.2",
        "A04.3",
        "A04.1"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>A grid for (x+12)(x−5) has x² and −60 in opposite corners. What coefficient of x comes from the other two cells? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □</pre></li><li>Which expansion matches a rectangle with sides (x+12) and (x+5)? Your answer should include the relevant computation or reasoning. [2]<pre class=\"alg-output\" aria-label=\"Problem layout\">          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □</pre></li></ol>",
      "options": null,
      "answer": null,
      "concept": "One cross-product is positive and one is negative.",
      "solution": "<p>The cross-cells are 12x and −5x; the coefficient is 7.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>The cell areas are x², 12x, 5x, 60, so the total is x²+17x+60.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A04",
          "topic": "Identity 1 and multiplication grids",
          "subtopicIds": [
            "A04.2",
            "A04.3"
          ],
          "reference": "6.1",
          "objective": "Grid entries and dimensions; Common-term products",
          "prompt": "A grid for (x+12)(x−5) has x² and −60 in opposite corners. What coefficient of x comes from the other two cells?",
          "correct": 3,
          "options": [
            "17",
            "-7",
            "60",
            "7"
          ],
          "result": 7,
          "answer": "The cross-cells are 12x and −5x; the coefficient is 7.",
          "hint": "One cross-product is positive and one is negative.",
          "skill": "grid",
          "diagramReference": "Question-specific text model",
          "visual": "          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □"
        },
        {
          "topicId": "A04",
          "topic": "Identity 1 and multiplication grids",
          "subtopicIds": [
            "A04.1",
            "A04.3"
          ],
          "reference": "6.1",
          "objective": "Four products; Common-term products",
          "prompt": "Which expansion matches a rectangle with sides (x+12) and (x+5)?",
          "correct": 0,
          "options": [
            "x²+17x+60",
            "x²+60x+17",
            "x²+60",
            "x²+17x"
          ],
          "result": "x²+17x+60",
          "answer": "The cell areas are x², 12x, 5x, 60, so the total is x²+17x+60.",
          "hint": "Count all four regions.",
          "skill": "grid",
          "diagramReference": "Question-specific text model",
          "visual": "          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □"
        }
      ]
    },
    {
      "id": "alg14",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "topic": "Multiplication and simplification",
      "difficulty": "medium",
      "competency": "Short answers",
      "topicMarks": {
        "A05": 3
      },
      "subtopicIds": [
        "A05.2",
        "A05.3"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": false,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>Distribute −5p across p+q−12. Your answer should include the relevant computation or reasoning. [1]</li><li>During the expansion of (x+5y)³, what is the coefficient of x²y? Your answer should include the relevant computation or reasoning. [2]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "Keep the signs of all three products.",
      "solution": "<p>Multiply by p, then q, then −12; only the last product has two negative factors.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>x times 10xy and 5y times x² contribute 10 and 5, giving 15.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A05",
          "topic": "Multiplication and simplification",
          "subtopicIds": [
            "A05.2"
          ],
          "reference": "6.1",
          "objective": "Distribute to every term",
          "prompt": "Distribute −5p across p+q−12.",
          "correct": 0,
          "options": [
            "−5p²−5pq+60p",
            "−5p²+5pq+60p",
            "−5p²−5pq−60p",
            "−5p²+q−12"
          ],
          "result": "−5p²−5pq+60p",
          "answer": "Multiply by p, then q, then −12; only the last product has two negative factors.",
          "hint": "Keep the signs of all three products.",
          "skill": "error",
          "diagramReference": null
        },
        {
          "topicId": "A05",
          "topic": "Multiplication and simplification",
          "subtopicIds": [
            "A05.3"
          ],
          "reference": "6.1",
          "objective": "Collect like terms and cubing",
          "prompt": "During the expansion of (x+5y)³, what is the coefficient of x²y?",
          "correct": 1,
          "options": [
            "5",
            "15",
            "10",
            "75"
          ],
          "result": 15,
          "answer": "x times 10xy and 5y times x² contribute 10 and 5, giving 15.",
          "hint": "Multiply the square by x+by and find both contributions.",
          "skill": "reason",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg15",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "topic": "Identity 1C — Difference of squares",
      "difficulty": "medium",
      "competency": "Short answers",
      "topicMarks": {
        "A09": 3
      },
      "subtopicIds": [
        "A09.2",
        "A09.3",
        "A09.1"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>An L-shape has area 10000−25. What is its rearranged rectangle&#x27;s short side when the other side is 105? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">┌────────────────┐\n│                │\n│   Remaining    │\n│        ┌───────┤\n│        │ Cut   │\n└────────┴───────┘</pre></li><li>Evaluate 94×106 without long multiplication. Your answer should include the relevant computation or reasoning. [2]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "Match sum and difference lengths.",
      "solution": "<p>The short width is 100−5=95; the resulting product is 9975.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>Midpoint 100; offset 6; product 10000−36=9964.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A09",
          "topic": "Identity 1C — Difference of squares",
          "subtopicIds": [
            "A09.2",
            "A09.3"
          ],
          "reference": "6.2",
          "objective": "Cut-and-rearrange proof; Midpoint shortcut and reverse factoring",
          "prompt": "An L-shape has area 10000−25. What is its rearranged rectangle's short side when the other side is 105?",
          "correct": 0,
          "options": [
            "95",
            "105",
            "100",
            "5"
          ],
          "result": 95,
          "answer": "The short width is 100−5=95; the resulting product is 9975.",
          "hint": "Match sum and difference lengths.",
          "skill": "area",
          "diagramReference": "Difference-of-squares cut-and-rearrange model",
          "visual": "┌────────────────┐\n│                │\n│   Remaining    │\n│        ┌───────┤\n│        │ Cut   │\n└────────┴───────┘"
        },
        {
          "topicId": "A09",
          "topic": "Identity 1C — Difference of squares",
          "subtopicIds": [
            "A09.1",
            "A09.3"
          ],
          "reference": "6.2",
          "objective": "Algebraic cancellation; Midpoint shortcut and reverse factoring",
          "prompt": "Evaluate 94×106 without long multiplication.",
          "correct": 1,
          "options": [
            "10036",
            "9964",
            "8836",
            "9994"
          ],
          "result": 9964,
          "answer": "Midpoint 100; offset 6; product 10000−36=9964.",
          "hint": "The two factors are equally far from their midpoint.",
          "skill": "shortcut",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg16",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "topic": "Identity 1B — Square of a difference",
      "difficulty": "medium",
      "competency": "Short answers",
      "topicMarks": {
        "A08": 3
      },
      "subtopicIds": [
        "A08.1",
        "A08.2",
        "A08.3"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": false,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>Two perpendicular 5-wide strips are removed from a square of side 17. Which area is added back? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">                 Strip\n      ┌───────────┬────┐\n      │ Remaining │    │\n      ├───────────┼────┤\nStrip │           │ ?  │\n      └───────────┴────┘</pre></li><li>For a square of side 100 with two 5-wide edge strips removed, what area remains? Your answer should include the relevant computation or reasoning. [2]<pre class=\"alg-output\" aria-label=\"Problem layout\">                 Strip\n      ┌───────────┬────┐\n      │ Remaining │    │\n      ├───────────┼────┤\nStrip │           │ ?  │\n      └───────────┴────┘</pre></li></ol>",
      "options": null,
      "answer": null,
      "concept": "The common corner is removed twice.",
      "solution": "<p>The overlap is 5×5. Add 25 once so only one copy is removed.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>10000−2×500+25=9025.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A08",
          "topic": "Identity 1B — Square of a difference",
          "subtopicIds": [
            "A08.1",
            "A08.2"
          ],
          "reference": "6.2",
          "objective": "Algebra and signed substitution; Strip overlap visual proof",
          "prompt": "Two perpendicular 5-wide strips are removed from a square of side 17. Which area is added back?",
          "correct": 2,
          "options": [
            "85",
            "170",
            "25",
            "50"
          ],
          "result": 25,
          "answer": "The overlap is 5×5. Add 25 once so only one copy is removed.",
          "hint": "The common corner is removed twice.",
          "skill": "area",
          "diagramReference": "Question-specific text model",
          "visual": "                 Strip\n      ┌───────────┬────┐\n      │ Remaining │    │\n      ├───────────┼────┤\nStrip │           │ ?  │\n      └───────────┴────┘"
        },
        {
          "topicId": "A08",
          "topic": "Identity 1B — Square of a difference",
          "subtopicIds": [
            "A08.2",
            "A08.3"
          ],
          "reference": "6.2",
          "objective": "Strip overlap visual proof; Fast squaring and reversed differences",
          "prompt": "For a square of side 100 with two 5-wide edge strips removed, what area remains?",
          "correct": 3,
          "options": [
            "9000",
            "8975",
            "9975",
            "9025"
          ],
          "result": 9025,
          "answer": "10000−2×500+25=9025.",
          "hint": "Start with the full square and correct for the overlap.",
          "skill": "area",
          "diagramReference": "Question-specific text model",
          "visual": "                 Strip\n      ┌───────────┬────┐\n      │ Remaining │    │\n      ├───────────┼────┤\nStrip │           │ ?  │\n      └───────────┴────┘"
        }
      ]
    },
    {
      "id": "alg17",
      "section": "D",
      "type": "subjective",
      "marks": 4,
      "topic": "Identity 1A — Square of a sum",
      "difficulty": "challenging",
      "competency": "Long answers",
      "topicMarks": {
        "A07": 4
      },
      "subtopicIds": [
        "A07.1",
        "A07.2",
        "A07.3"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": true,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "<p>Explain your steps and show how the identities simplify each result.</p><ol type=\"a\"><li>A partitioned square has side (12x+5). What is the combined area of the two non-square strips? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">          a       b\n     ┌─────────┬─────┐\n  a  │   a²    │     │\n     ├─────────┼─────┤\n  b  │         │ b²  │\n     └─────────┴─────┘</pre></li><li>A square of side 105 is partitioned at 100 and 5. Which sum gives its area? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">          a       b\n     ┌─────────┬─────┐\n  a  │   a²    │     │\n     ├─────────┼─────┤\n  b  │         │ b²  │\n     └─────────┴─────┘</pre></li><li>Compare (12−5)² with 12²+(−5)² using Identity 1A. Your answer should include the relevant computation or reasoning. [2]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "Each strip has one side ax and the other b.",
      "solution": "<p>Each contributes 60x; double it to obtain 120x.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>The two cross rectangles each contribute 500, so the total is 11025.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>2×12×(−5)=−120.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A07",
          "topic": "Identity 1A — Square of a sum",
          "subtopicIds": [
            "A07.1",
            "A07.2"
          ],
          "reference": "6.2",
          "objective": "Algebraic expansion; Four-region visual proof",
          "prompt": "A partitioned square has side (12x+5). What is the combined area of the two non-square strips?",
          "correct": 1,
          "options": [
            "60x",
            "120x",
            "120x²",
            "25y²"
          ],
          "result": "120x",
          "answer": "Each contributes 60x; double it to obtain 120x.",
          "hint": "Each strip has one side ax and the other b.",
          "skill": "area",
          "diagramReference": "Question-specific text model",
          "visual": "          a       b\n     ┌─────────┬─────┐\n  a  │   a²    │     │\n     ├─────────┼─────┤\n  b  │         │ b²  │\n     └─────────┴─────┘"
        },
        {
          "topicId": "A07",
          "topic": "Identity 1A — Square of a sum",
          "subtopicIds": [
            "A07.2",
            "A07.3"
          ],
          "reference": "6.2",
          "objective": "Four-region visual proof; Fast squaring and sign of 2ab",
          "prompt": "A square of side 105 is partitioned at 100 and 5. Which sum gives its area?",
          "correct": 2,
          "options": [
            "10000+500+25",
            "10000+25",
            "10000+1000+25",
            "10000−1000+25"
          ],
          "result": "10000+1000+25",
          "answer": "The two cross rectangles each contribute 500, so the total is 11025.",
          "hint": "Count four rectangles, including two of the same area.",
          "skill": "area",
          "diagramReference": "Question-specific text model",
          "visual": "          a       b\n     ┌─────────┬─────┐\n  a  │   a²    │     │\n     ├─────────┼─────┤\n  b  │         │ b²  │\n     └─────────┴─────┘"
        },
        {
          "topicId": "A07",
          "topic": "Identity 1A — Square of a sum",
          "subtopicIds": [
            "A07.1",
            "A07.3"
          ],
          "reference": "6.2",
          "objective": "Algebraic expansion; Fast squaring and sign of 2ab",
          "prompt": "Compare (12−5)² with 12²+(−5)² using Identity 1A.",
          "correct": 3,
          "options": [
            "Larger by 120",
            "Equal",
            "Smaller by 60",
            "Smaller by 120"
          ],
          "result": "Smaller by 120",
          "answer": "2×12×(−5)=−120.",
          "hint": "The extra mixed term is negative because the second addend is negative.",
          "skill": "reason",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg18",
      "section": "D",
      "type": "subjective",
      "marks": 4,
      "topic": "Pattern investigations",
      "difficulty": "challenging",
      "competency": "Long answers",
      "topicMarks": {
        "A10": 2,
        "A08": 1,
        "A03": 1
      },
      "subtopicIds": [
        "A10.1",
        "A10.2",
        "A10.3",
        "A10.4",
        "A08.1",
        "A08.3",
        "A03.2"
      ],
      "sourceType": "Original",
      "isApplication": false,
      "isCompetency": false,
      "isGraphBased": true,
      "isHOTS": true,
      "isCaseBased": false,
      "isPYQ": false,
      "q": "<p>Explain your steps and show how the identities simplify each result.</p><ol type=\"a\"><li>Choose the pair of simplified results for (p+q)²+(p−q)² and (p−5)(p²+5p+25). Your answer should include the relevant computation or reasoning. [1]</li><li>At step 12, a (k+1)×(k+1) dot square has one corner missing. How many dots are there and what is the remainder modulo 7? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">● ● ● ●\n● ● ● ●\n● ● ● ●\n● ● ● □   Example: one empty corner</pre></li><li>Which expansion represents both (12−x)² and (x−12)²? Your answer should include the relevant computation or reasoning. [1]</li><li>Which input disproves (x+5)²=x²+25? Your answer should include the relevant computation or reasoning. [1]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "In each calculation the internal mixed terms cancel.",
      "solution": "<p>Add the two square expansions. In the cube-difference product the p² and p terms each cancel, leaving p³−125.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>Step 12 gives 13²−1=168. Divide by 7 to obtain remainder 0.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>Multiply (x−12) by itself. Both cross-products are −12x.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>At x=12, the missing term is 120, so the sides differ. At x=0 they agree.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A10",
          "topic": "Pattern investigations",
          "subtopicIds": [
            "A10.1",
            "A10.2"
          ],
          "reference": "6.2–6.4",
          "objective": "Sum and difference of squares of sums; Higher-power telescoping",
          "prompt": "Choose the pair of simplified results for (p+q)²+(p−q)² and (p−5)(p²+5p+25).",
          "correct": 0,
          "options": [
            "2p²+2q²; p³−125",
            "2p²; p³+125",
            "4pq; p³−25",
            "2p²−2q²; p³−125"
          ],
          "result": "2p²+2q²; p³−125",
          "answer": "Add the two square expansions. In the cube-difference product the p² and p terms each cancel, leaving p³−125.",
          "hint": "In each calculation the internal mixed terms cancel.",
          "skill": "reason",
          "diagramReference": null
        },
        {
          "topicId": "A10",
          "topic": "Pattern investigations",
          "subtopicIds": [
            "A10.3",
            "A10.4"
          ],
          "reference": "6.2–6.4",
          "objective": "Consecutive squares and residues; Growing tile and dot patterns",
          "prompt": "At step 12, a (k+1)×(k+1) dot square has one corner missing. How many dots are there and what is the remainder modulo 7?",
          "correct": 1,
          "options": [
            "144; 4",
            "168; 0",
            "169; 1",
            "168; 1"
          ],
          "result": "168; 0",
          "answer": "Step 12 gives 13²−1=168. Divide by 7 to obtain remainder 0.",
          "hint": "Subtract one before finding the residue.",
          "skill": "array",
          "diagramReference": "Question-specific text model",
          "visual": "● ● ● ●\n● ● ● ●\n● ● ● ●\n● ● ● □   Example: one empty corner"
        },
        {
          "topicId": "A08",
          "topic": "Identity 1B — Square of a difference",
          "subtopicIds": [
            "A08.1",
            "A08.3"
          ],
          "reference": "6.2",
          "objective": "Algebra and signed substitution; Fast squaring and reversed differences",
          "prompt": "Which expansion represents both (12−x)² and (x−12)²?",
          "correct": 0,
          "options": [
            "x²−24x+144",
            "x²+24x+144",
            "x²−144",
            "x²−24x−144"
          ],
          "result": "x²−24x+144",
          "answer": "Multiply (x−12) by itself. Both cross-products are −12x.",
          "hint": "Opposite differences have the same square.",
          "skill": "reason",
          "diagramReference": null
        },
        {
          "topicId": "A03",
          "topic": "Identities and equivalent expressions",
          "subtopicIds": [
            "A03.2"
          ],
          "reference": "6.1",
          "objective": "Proof and counterexample",
          "prompt": "Which input disproves (x+5)²=x²+25?",
          "correct": 2,
          "options": [
            "0",
            "Every listed input works",
            "12",
            "No real value works"
          ],
          "result": "12",
          "answer": "At x=12, the missing term is 120, so the sides differ. At x=0 they agree.",
          "hint": "Use the omitted 2bx term.",
          "skill": "reason",
          "diagramReference": null
        }
      ]
    },
    {
      "id": "alg19",
      "section": "E",
      "type": "subjective",
      "marks": 4,
      "topic": "Alternative methods and applications",
      "difficulty": "challenging",
      "competency": "Case study",
      "topicMarks": {
        "A12": 3,
        "A10": 1
      },
      "subtopicIds": [
        "A12.1",
        "A12.2",
        "A12.3",
        "A10.4"
      ],
      "sourceType": "Original",
      "isApplication": true,
      "isCompetency": true,
      "isGraphBased": true,
      "isHOTS": true,
      "isCaseBased": true,
      "isPYQ": false,
      "q": "<p>A community centre plans tiled activity areas, coordinates its work by calendar weeks, and compares alternative dimensions. Use algebra to check the following design calculations.</p><ol type=\"a\"><li>A complete calendar block has top-left date 13. Which diagonal product is larger, and by how much? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\"> 13  14\n 20  21</pre></li><li>A garden has an inner 12×12 grass square and one-unit paths around it. Use a midpoint identity to compare inner and outer areas. Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">┌────────────┐\n│ ┌────────┐ │\n│ │ Grass  │ │\n│ └────────┘ │\n└────────────┘</pre></li><li>Which is larger: 95×105 or 96×104? Your answer should include the relevant computation or reasoning. [1]</li><li>A square tile ring has outside side 14 and inside side 12. Find the number of border tiles. Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">● ● ● ●\n● ● ● ●\n● ● ● ●\n● ● ● □   Example: one empty corner</pre></li></ol>",
      "options": null,
      "answer": null,
      "concept": "Write the four entries using n,n+1,n+7,n+8.",
      "solution": "<p>(14)(20)−(13)(21)=7; symbolically the difference reduces to 7.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>(12+2)²−12²=2(2×12+2)=52; strip-counting gives the same result.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>The latter offset is 4, smaller than 5. Both products are the midpoint squared minus the offset squared.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>(12+2)²−12²=4×12+4=52.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A12",
          "topic": "Alternative methods and applications",
          "subtopicIds": [
            "A12.1"
          ],
          "reference": "6.4",
          "objective": "Calendar diagonal products",
          "prompt": "A complete calendar block has top-left date 13. Which diagonal product is larger, and by how much?",
          "correct": 2,
          "options": [
            "Top-left × bottom-right by 7",
            "Top-right × bottom-left by 8",
            "Top-right × bottom-left by 7",
            "They are equal"
          ],
          "result": "Top-right × bottom-left by 7",
          "answer": "(14)(20)−(13)(21)=7; symbolically the difference reduces to 7.",
          "hint": "Write the four entries using n,n+1,n+7,n+8.",
          "skill": "grid",
          "diagramReference": "Question-specific text model",
          "visual": " 13  14\n 20  21"
        },
        {
          "topicId": "A12",
          "topic": "Alternative methods and applications",
          "subtopicIds": [
            "A12.2",
            "A12.3"
          ],
          "reference": "6.4",
          "objective": "Area decompositions and borders; Fixed-sum products and alternative squaring",
          "prompt": "A garden has an inner 12×12 grass square and one-unit paths around it. Use a midpoint identity to compare inner and outer areas.",
          "correct": 3,
          "options": [
            "48",
            "56",
            "26",
            "52"
          ],
          "result": 52,
          "answer": "(12+2)²−12²=2(2×12+2)=52; strip-counting gives the same result.",
          "hint": "The difference of the sides is 2 and their sum is 2a+2.",
          "skill": "area",
          "diagramReference": "Question-specific text model",
          "visual": "┌────────────┐\n│ ┌────────┐ │\n│ │ Grass  │ │\n│ └────────┘ │\n└────────────┘"
        },
        {
          "topicId": "A12",
          "topic": "Alternative methods and applications",
          "subtopicIds": [
            "A12.3"
          ],
          "reference": "6.4",
          "objective": "Fixed-sum products and alternative squaring",
          "prompt": "Which is larger: 95×105 or 96×104?",
          "correct": 0,
          "options": [
            "96×104",
            "95×105",
            "They are equal",
            "Cannot be determined"
          ],
          "result": "96×104",
          "answer": "The latter offset is 4, smaller than 5. Both products are the midpoint squared minus the offset squared.",
          "hint": "Keep the midpoint and compare the offsets.",
          "skill": "shortcut",
          "diagramReference": null
        },
        {
          "topicId": "A10",
          "topic": "Pattern investigations",
          "subtopicIds": [
            "A10.4"
          ],
          "reference": "6.2–6.4",
          "objective": "Growing tile and dot patterns",
          "prompt": "A square tile ring has outside side 14 and inside side 12. Find the number of border tiles.",
          "correct": 3,
          "options": [
            "48",
            "56",
            "144",
            "52"
          ],
          "result": 52,
          "answer": "(12+2)²−12²=4×12+4=52.",
          "hint": "Subtract the inner square or count nonoverlapping strips.",
          "skill": "array",
          "diagramReference": "Question-specific text model",
          "visual": "● ● ● ●\n● ● ● ●\n● ● ● ●\n● ● ● □   Example: one empty corner"
        }
      ]
    }
  ]
};
