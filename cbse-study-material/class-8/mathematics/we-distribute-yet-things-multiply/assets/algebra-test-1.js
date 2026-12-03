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
      "q": "A packaging tray has 10 rows split into strips of 3 and 5 columns. How many items are packed?<pre class=\"alg-output\" aria-label=\"Problem layout\">■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\nExample: count two strips sharing the same rows.</pre>",
      "options": [
        "35",
        "80",
        "8",
        "30"
      ],
      "answer": 1,
      "concept": "Multiply both groups by the row count.",
      "solution": "<p>10×3+10×5=30+50=80.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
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
          "prompt": "A packaging tray has 10 rows split into strips of 3 and 5 columns. How many items are packed?",
          "correct": 1,
          "options": [
            "35",
            "80",
            "8",
            "30"
          ],
          "result": 80,
          "answer": "10×3+10×5=30+50=80.",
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
      "q": "A 34×25 rectangular grid gains one row and loses one column. What signed change occurs in the number of cells?<pre class=\"alg-output\" aria-label=\"Problem layout\">Original grid    ▪ ▪ ▪\n                 ▪ ▪ ▪\n                 + new row</pre>",
      "options": [
        "-9",
        "60",
        "-10",
        "8"
      ],
      "answer": 2,
      "concept": "Compare (a+1)(b−1) with ab.",
      "solution": "<p>New product (34+1)(25−1) adds 25 and removes 34+1, giving -10.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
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
          "prompt": "A 34×25 rectangular grid gains one row and loses one column. What signed change occurs in the number of cells?",
          "correct": 2,
          "options": [
            "-9",
            "60",
            "-10",
            "8"
          ],
          "result": -10,
          "answer": "New product (34+1)(25−1) adds 25 and removes 34+1, giving -10.",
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
      "q": "Which equality holds for all x when the added term is 3?",
      "options": [
        "x+3=13",
        "10x=30",
        "x−3=10",
        "10(x+3)=10x+30"
      ],
      "answer": 3,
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
          "prompt": "Which equality holds for all x when the added term is 3?",
          "correct": 3,
          "options": [
            "x+3=13",
            "10x=30",
            "x−3=10",
            "10(x+3)=10x+30"
          ],
          "result": "10(x+3)=10x+30",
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
      "q": "In the grid for (10+u)(v−3), which entry lies in row u and column −3?<pre class=\"alg-output\" aria-label=\"Problem layout\">          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □</pre>",
      "options": [
        "−3u",
        "3u",
        "−30",
        "−3v"
      ],
      "answer": 0,
      "concept": "Multiply just the chosen row and column factors.",
      "solution": "<p>The four cells are 10v, −30, uv and −3u.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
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
          "prompt": "In the grid for (10+u)(v−3), which entry lies in row u and column −3?",
          "correct": 0,
          "options": [
            "−3u",
            "3u",
            "−30",
            "−3v"
          ],
          "result": "−3u",
          "answer": "The four cells are 10v, −30, uv and −3u.",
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
      "q": "Multiply (−10x²y)(−3xy³).",
      "options": [
        "−30x³y⁴",
        "30x³y⁴",
        "13x³y⁴",
        "30x²y³"
      ],
      "answer": 1,
      "concept": "Multiply coefficients and add like-base powers.",
      "solution": "<p>(−10)(−3)=30; x²x=x³ and yy³=y⁴.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A05",
          "topic": "Multiplication and simplification",
          "subtopicIds": [
            "A05.1"
          ],
          "reference": "6.1",
          "objective": "Coefficients, signs and powers",
          "prompt": "Multiply (−10x²y)(−3xy³).",
          "correct": 1,
          "options": [
            "−30x³y⁴",
            "30x³y⁴",
            "13x³y⁴",
            "30x²y³"
          ],
          "result": "30x³y⁴",
          "answer": "(−10)(−3)=30; x²x=x³ and yy³=y⁴.",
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
      "q": "Which pair gives 431×11 and 431×101 in that order?",
      "options": [
        "43,531; 4,741",
        "4,310; 43,100",
        "4,741; 43,531",
        "4,741; 43,100"
      ],
      "answer": 2,
      "concept": "Add the original number to each shifted copy.",
      "solution": "<p>10N+N=4,741; 100N+N=43,531.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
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
          "prompt": "Which pair gives 431×11 and 431×101 in that order?",
          "correct": 2,
          "options": [
            "43,531; 4,741",
            "4,310; 43,100",
            "4,741; 43,531",
            "4,741; 43,100"
          ],
          "result": "4,741; 43,531",
          "answer": "10N+N=4,741; 100N+N=43,531.",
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
      "q": "A corner square of side 3 is removed from a larger square of side 15. Which rectangle has exactly the remaining area?<pre class=\"alg-output\" aria-label=\"Problem layout\">┌────────────────┐\n│                │\n│   Remaining    │\n│        ┌───────┤\n│        │ Cut   │\n└────────┴───────┘</pre>",
      "options": [
        "15 by 12",
        "18 by 12",
        "18 by 18",
        "12 by 12"
      ],
      "answer": 1,
      "concept": "The L pieces rearrange to give a sum length and a difference length.",
      "solution": "<p>Using 1C, the area is 225−9 = (15+3)(15−3).</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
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
          "prompt": "A corner square of side 3 is removed from a larger square of side 15. Which rectangle has exactly the remaining area?",
          "correct": 1,
          "options": [
            "15 by 12",
            "18 by 12",
            "18 by 18",
            "12 by 12"
          ],
          "result": "18 by 12",
          "answer": "Using 1C, the area is 225−9 = (15+3)(15−3).",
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
      "q": "In a 8-row Coin Conjoin Math Talk, direct row counting and pairing must agree. If an inverted target shares 24 positions, which pair gives total coins and moves needed for that target?",
      "options": [
        "24; 12",
        "36; 12",
        "36; 24",
        "44; 12"
      ],
      "answer": 1,
      "concept": "Pair the rows to get r(r+1)/2; keep shared positions.",
      "solution": "<p>There are 1+…+8=36 coins. The target overlaps 24, so move 36−24=12.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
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
          "prompt": "In a 8-row Coin Conjoin Math Talk, direct row counting and pairing must agree. If an inverted target shares 24 positions, which pair gives total coins and moves needed for that target?",
          "correct": 1,
          "options": [
            "24; 12",
            "36; 12",
            "36; 24",
            "44; 12"
          ],
          "result": "36; 12",
          "answer": "There are 1+…+8=36 coins. The target overlaps 24, so move 36−24=12.",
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
      "q": "A 3-row display loses its last 4 columns out of 34. Which calculation counts what remains? Enter the count or any equivalent numerical expression. [2]<pre class=\"alg-output\" aria-label=\"Problem layout\">■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\nExample: count two strips sharing the same rows.</pre>",
      "options": null,
      "answer": null,
      "concept": "Remove the same number from each row.",
      "solution": "<p>Each of 3 rows retains 34−4 cells; distributivity gives 3×34−3×4=90.</p><p><strong>Marking</strong> 2 marks for a correct count or equivalent numerical expression.</p>",
      "parts": [
        {
          "topicId": "A01",
          "topic": "Distributive property",
          "subtopicIds": [
            "A01.2"
          ],
          "reference": "6.1",
          "objective": "Subtraction and reversed order",
          "prompt": "A 3-row display loses its last 4 columns out of 34. Which calculation counts what remains?",
          "correct": 2,
          "options": [
            "3×34−4",
            "3×(34+4)",
            "3×34−3×4",
            "(3−4)×34"
          ],
          "result": "3×34−3×4",
          "answer": "Each of 3 rows retains 34−4 cells; distributivity gives 3×34−3×4=90.",
          "hint": "Remove the same number from each row.",
          "skill": "array",
          "diagramReference": "Question-specific text model",
          "visual": "■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\n■ ■ ■ │ ■ ■\nExample: count two strips sharing the same rows."
        }
      ],
      "exact": "3×34−3×4"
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
      "q": "The product (a+2)(b−3) equals ab. Which condition is necessary and sufficient? Your answer should include the relevant computation or reasoning. [2]",
      "options": null,
      "answer": null,
      "concept": "Expand, cancel ab and keep the corner product.",
      "solution": "<p>Δ=2b−3a−6. Setting Δ=0 gives the stated condition.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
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
          "prompt": "The product (a+2)(b−3) equals ab. Which condition is necessary and sufficient?",
          "correct": 3,
          "options": [
            "2b=3a",
            "2b=3a−6",
            "2b+3a=6",
            "2b=3a+6"
          ],
          "result": "2b=3a+6",
          "answer": "Δ=2b−3a−6. Setting Δ=0 gives the stated condition.",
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
      "q": "Using multiplication by parts as described by Brahmagupta, what is 431×999 without long multiplication? Your answer should include the relevant computation or reasoning. [2]",
      "options": null,
      "answer": null,
      "concept": "Split 999 into 1000−1.",
      "solution": "<p>The signed split gives 431,000−431=430,569. It is the same distributive principle as multiplying by each chosen part.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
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
          "prompt": "Using multiplication by parts as described by Brahmagupta, what is 431×999 without long multiplication?",
          "correct": 3,
          "options": [
            "431431",
            "431000",
            "42669",
            "430569"
          ],
          "result": 430569,
          "answer": "The signed split gives 431,000−431=430,569. It is the same distributive principle as multiplying by each chosen part.",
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
      "q": "A learner writes (x−3)(x+10)=x²+30. Which repair handles the missing products and the wrong sign? Your answer should include the relevant computation or reasoning. [2]",
      "options": null,
      "answer": null,
      "concept": "List all four products before collecting.",
      "solution": "<p>x²+10x−3x−30=x²+7x−30.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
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
          "prompt": "A learner writes (x−3)(x+10)=x²+30. Which repair handles the missing products and the wrong sign?",
          "correct": 3,
          "options": [
            "x²−30",
            "x²+13x+30",
            "x²+7x+30",
            "x²+7x−30"
          ],
          "result": "x²+7x−30",
          "answer": "x²+10x−3x−30=x²+7x−30.",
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
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>A grid for (x+10)(x−3) has x² and −30 in opposite corners. What coefficient of x comes from the other two cells? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □</pre></li><li>Which expansion matches a rectangle with sides (x+10) and (x+3)? Your answer should include the relevant computation or reasoning. [2]<pre class=\"alg-output\" aria-label=\"Problem layout\">          Column 1     Column 2\nRow 1        □             □\nRow 2        □             □</pre></li></ol>",
      "options": null,
      "answer": null,
      "concept": "One cross-product is positive and one is negative.",
      "solution": "<p>The cross-cells are 10x and −3x; the coefficient is 7.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>The cell areas are x², 10x, 3x, 30, so the total is x²+13x+30.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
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
          "prompt": "A grid for (x+10)(x−3) has x² and −30 in opposite corners. What coefficient of x comes from the other two cells?",
          "correct": 1,
          "options": [
            "13",
            "7",
            "-7",
            "30"
          ],
          "result": 7,
          "answer": "The cross-cells are 10x and −3x; the coefficient is 7.",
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
          "prompt": "Which expansion matches a rectangle with sides (x+10) and (x+3)?",
          "correct": 2,
          "options": [
            "x²+30x+13",
            "x²+30",
            "x²+13x+30",
            "x²+13x"
          ],
          "result": "x²+13x+30",
          "answer": "The cell areas are x², 10x, 3x, 30, so the total is x²+13x+30.",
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
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>Distribute −3p across p+q−10. Your answer should include the relevant computation or reasoning. [1]</li><li>During the expansion of (x+3y)³, what is the coefficient of x²y? Your answer should include the relevant computation or reasoning. [2]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "Keep the signs of all three products.",
      "solution": "<p>Multiply by p, then q, then −10; only the last product has two negative factors.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>x times 6xy and 3y times x² contribute 6 and 3, giving 9.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
      "parts": [
        {
          "topicId": "A05",
          "topic": "Multiplication and simplification",
          "subtopicIds": [
            "A05.2"
          ],
          "reference": "6.1",
          "objective": "Distribute to every term",
          "prompt": "Distribute −3p across p+q−10.",
          "correct": 2,
          "options": [
            "−3p²+3pq+30p",
            "−3p²−3pq−30p",
            "−3p²−3pq+30p",
            "−3p²+q−10"
          ],
          "result": "−3p²−3pq+30p",
          "answer": "Multiply by p, then q, then −10; only the last product has two negative factors.",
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
          "prompt": "During the expansion of (x+3y)³, what is the coefficient of x²y?",
          "correct": 3,
          "options": [
            "3",
            "6",
            "27",
            "9"
          ],
          "result": 9,
          "answer": "x times 6xy and 3y times x² contribute 6 and 3, giving 9.",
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
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>An L-shape has area 6400−9. What is its rearranged rectangle&#x27;s short side when the other side is 83? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">┌────────────────┐\n│                │\n│   Remaining    │\n│        ┌───────┤\n│        │ Cut   │\n└────────┴───────┘</pre></li><li>Evaluate 76×84 without long multiplication. Your answer should include the relevant computation or reasoning. [2]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "Match sum and difference lengths.",
      "solution": "<p>The short width is 80−3=77; the resulting product is 6391.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>Midpoint 80; offset 4; product 6400−16=6384.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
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
          "prompt": "An L-shape has area 6400−9. What is its rearranged rectangle's short side when the other side is 83?",
          "correct": 2,
          "options": [
            "83",
            "80",
            "77",
            "3"
          ],
          "result": 77,
          "answer": "The short width is 80−3=77; the resulting product is 6391.",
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
          "prompt": "Evaluate 76×84 without long multiplication.",
          "correct": 3,
          "options": [
            "6416",
            "5776",
            "6396",
            "6384"
          ],
          "result": 6384,
          "answer": "Midpoint 80; offset 4; product 6400−16=6384.",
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
      "q": "<p>Show your intermediate steps for each part.</p><ol type=\"a\"><li>Two perpendicular 3-wide strips are removed from a square of side 15. Which area is added back? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">                 Strip\n      ┌───────────┬────┐\n      │ Remaining │    │\n      ├───────────┼────┤\nStrip │           │ ?  │\n      └───────────┴────┘</pre></li><li>For a square of side 80 with two 3-wide edge strips removed, what area remains? Your answer should include the relevant computation or reasoning. [2]<pre class=\"alg-output\" aria-label=\"Problem layout\">                 Strip\n      ┌───────────┬────┐\n      │ Remaining │    │\n      ├───────────┼────┤\nStrip │           │ ?  │\n      └───────────┴────┘</pre></li></ol>",
      "options": null,
      "answer": null,
      "concept": "The common corner is removed twice.",
      "solution": "<p>The overlap is 3×3. Add 9 once so only one copy is removed.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>6400−2×240+9=5929.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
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
          "prompt": "Two perpendicular 3-wide strips are removed from a square of side 15. Which area is added back?",
          "correct": 0,
          "options": [
            "9",
            "45",
            "90",
            "18"
          ],
          "result": 9,
          "answer": "The overlap is 3×3. Add 9 once so only one copy is removed.",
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
          "prompt": "For a square of side 80 with two 3-wide edge strips removed, what area remains?",
          "correct": 1,
          "options": [
            "5920",
            "5929",
            "5911",
            "6391"
          ],
          "result": 5929,
          "answer": "6400−2×240+9=5929.",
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
      "q": "<p>Explain your steps and show how the identities simplify each result.</p><ol type=\"a\"><li>A partitioned square has side (10x+3). What is the combined area of the two non-square strips? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">          a       b\n     ┌─────────┬─────┐\n  a  │   a²    │     │\n     ├─────────┼─────┤\n  b  │         │ b²  │\n     └─────────┴─────┘</pre></li><li>A square of side 83 is partitioned at 80 and 3. Which sum gives its area? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">          a       b\n     ┌─────────┬─────┐\n  a  │   a²    │     │\n     ├─────────┼─────┤\n  b  │         │ b²  │\n     └─────────┴─────┘</pre></li><li>Compare (10−3)² with 10²+(−3)² using Identity 1A. Your answer should include the relevant computation or reasoning. [2]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "Each strip has one side ax and the other b.",
      "solution": "<p>Each contributes 30x; double it to obtain 60x.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>The two cross rectangles each contribute 240, so the total is 6889.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>2×10×(−3)=−60.</p><p><strong>Marking</strong> Award 1 mark for the correct setup and 1 mark for the correct result.</p>",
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
          "prompt": "A partitioned square has side (10x+3). What is the combined area of the two non-square strips?",
          "correct": 3,
          "options": [
            "30x",
            "60x²",
            "9y²",
            "60x"
          ],
          "result": "60x",
          "answer": "Each contributes 30x; double it to obtain 60x.",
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
          "prompt": "A square of side 83 is partitioned at 80 and 3. Which sum gives its area?",
          "correct": 0,
          "options": [
            "6400+480+9",
            "6400+240+9",
            "6400+9",
            "6400−480+9"
          ],
          "result": "6400+480+9",
          "answer": "The two cross rectangles each contribute 240, so the total is 6889.",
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
          "prompt": "Compare (10−3)² with 10²+(−3)² using Identity 1A.",
          "correct": 1,
          "options": [
            "Larger by 60",
            "Smaller by 60",
            "Equal",
            "Smaller by 30"
          ],
          "result": "Smaller by 60",
          "answer": "2×10×(−3)=−60.",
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
      "q": "<p>Explain your steps and show how the identities simplify each result.</p><ol type=\"a\"><li>Choose the pair of simplified results for (p+q)²+(p−q)² and (p−3)(p²+3p+9). Your answer should include the relevant computation or reasoning. [1]</li><li>At step 10, a (k+1)×(k+1) dot square has one corner missing. How many dots are there and what is the remainder modulo 7? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">● ● ● ●\n● ● ● ●\n● ● ● ●\n● ● ● □   Example: one empty corner</pre></li><li>Which expansion represents both (10−x)² and (x−10)²? Your answer should include the relevant computation or reasoning. [1]</li><li>Which input disproves (x+3)²=x²+9? Your answer should include the relevant computation or reasoning. [1]</li></ol>",
      "options": null,
      "answer": null,
      "concept": "In each calculation the internal mixed terms cancel.",
      "solution": "<p>Add the two square expansions. In the cube-difference product the p² and p terms each cancel, leaving p³−27.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>Step 10 gives 11²−1=120. Divide by 7 to obtain remainder 1.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>Multiply (x−10) by itself. Both cross-products are −10x.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>At x=10, the missing term is 60, so the sides differ. At x=0 they agree.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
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
          "prompt": "Choose the pair of simplified results for (p+q)²+(p−q)² and (p−3)(p²+3p+9).",
          "correct": 2,
          "options": [
            "2p²; p³+27",
            "4pq; p³−9",
            "2p²+2q²; p³−27",
            "2p²−2q²; p³−27"
          ],
          "result": "2p²+2q²; p³−27",
          "answer": "Add the two square expansions. In the cube-difference product the p² and p terms each cancel, leaving p³−27.",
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
          "prompt": "At step 10, a (k+1)×(k+1) dot square has one corner missing. How many dots are there and what is the remainder modulo 7?",
          "correct": 3,
          "options": [
            "100; 2",
            "121; 2",
            "120; 2",
            "120; 1"
          ],
          "result": "120; 1",
          "answer": "Step 10 gives 11²−1=120. Divide by 7 to obtain remainder 1.",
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
          "prompt": "Which expansion represents both (10−x)² and (x−10)²?",
          "correct": 2,
          "options": [
            "x²+20x+100",
            "x²−100",
            "x²−20x+100",
            "x²−20x−100"
          ],
          "result": "x²−20x+100",
          "answer": "Multiply (x−10) by itself. Both cross-products are −10x.",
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
          "prompt": "Which input disproves (x+3)²=x²+9?",
          "correct": 0,
          "options": [
            "10",
            "0",
            "Every listed input works",
            "No real value works"
          ],
          "result": "10",
          "answer": "At x=10, the missing term is 60, so the sides differ. At x=0 they agree.",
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
      "q": "<p>A community centre plans tiled activity areas, coordinates its work by calendar weeks, and compares alternative dimensions. Use algebra to check the following design calculations.</p><ol type=\"a\"><li>A complete calendar block has top-left date 11. Which diagonal product is larger, and by how much? Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\"> 11  12\n 18  19</pre></li><li>A garden has an inner 10×10 grass square and one-unit paths around it. Use a midpoint identity to compare inner and outer areas. Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">┌────────────┐\n│ ┌────────┐ │\n│ │ Grass  │ │\n│ └────────┘ │\n└────────────┘</pre></li><li>Which is larger: 77×83 or 78×82? Your answer should include the relevant computation or reasoning. [1]</li><li>A square tile ring has outside side 12 and inside side 10. Find the number of border tiles. Your answer should include the relevant computation or reasoning. [1]<pre class=\"alg-output\" aria-label=\"Problem layout\">● ● ● ●\n● ● ● ●\n● ● ● ●\n● ● ● □   Example: one empty corner</pre></li></ol>",
      "options": null,
      "answer": null,
      "concept": "Write the four entries using n,n+1,n+7,n+8.",
      "solution": "<p>(12)(18)−(11)(19)=7; symbolically the difference reduces to 7.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>(10+2)²−10²=2(2×10+2)=44; strip-counting gives the same result.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>The latter offset is 2, smaller than 3. Both products are the midpoint squared minus the offset squared.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p><p>(10+2)²−10²=4×10+4=44.</p><p><strong>Marking</strong> Award 1 mark for a correct result with the requested justification.</p>",
      "parts": [
        {
          "topicId": "A12",
          "topic": "Alternative methods and applications",
          "subtopicIds": [
            "A12.1"
          ],
          "reference": "6.4",
          "objective": "Calendar diagonal products",
          "prompt": "A complete calendar block has top-left date 11. Which diagonal product is larger, and by how much?",
          "correct": 0,
          "options": [
            "Top-right × bottom-left by 7",
            "Top-left × bottom-right by 7",
            "Top-right × bottom-left by 8",
            "They are equal"
          ],
          "result": "Top-right × bottom-left by 7",
          "answer": "(12)(18)−(11)(19)=7; symbolically the difference reduces to 7.",
          "hint": "Write the four entries using n,n+1,n+7,n+8.",
          "skill": "grid",
          "diagramReference": "Question-specific text model",
          "visual": " 11  12\n 18  19"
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
          "prompt": "A garden has an inner 10×10 grass square and one-unit paths around it. Use a midpoint identity to compare inner and outer areas.",
          "correct": 1,
          "options": [
            "40",
            "44",
            "48",
            "22"
          ],
          "result": 44,
          "answer": "(10+2)²−10²=2(2×10+2)=44; strip-counting gives the same result.",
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
          "prompt": "Which is larger: 77×83 or 78×82?",
          "correct": 2,
          "options": [
            "77×83",
            "They are equal",
            "78×82",
            "Cannot be determined"
          ],
          "result": "78×82",
          "answer": "The latter offset is 2, smaller than 3. Both products are the midpoint squared minus the offset squared.",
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
          "prompt": "A square tile ring has outside side 12 and inside side 10. Find the number of border tiles.",
          "correct": 1,
          "options": [
            "40",
            "44",
            "48",
            "100"
          ],
          "result": 44,
          "answer": "(10+2)²−10²=4×10+4=44.",
          "hint": "Subtract the inner square or count nonoverlapping strips.",
          "skill": "array",
          "diagramReference": "Question-specific text model",
          "visual": "● ● ● ●\n● ● ● ●\n● ● ● ●\n● ● ● □   Example: one empty corner"
        }
      ]
    }
  ]
};
