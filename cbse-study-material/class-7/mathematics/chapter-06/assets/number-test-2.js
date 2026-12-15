window.VyasaChapterTest = {
  "length": 19,
  "seconds": 5400,
  "key": "vyasa:class7:number-play:test:1",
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
  "questions": [
    {
      "id": "number-1-1",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "A library during a demonstration line gives taller-before clues 0, 0, 2, 1, 4. Which ranks, shortest = 1, match these clues?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Position</th><th scope=\"col\">1</th><th scope=\"col\">2</th><th scope=\"col\">3</th><th scope=\"col\">4</th><th scope=\"col\">5</th></tr></thead><tbody><tr><td>Clue</td><td>0</td><td>0</td><td>2</td><td>1</td><td>4</td></tr></tbody></table></div>",
      "topic": "Number arrangements and height sequences",
      "topicMarks": {
        "N01": 1
      },
      "subtopicIds": [
        "1"
      ],
      "options": [
        "3, 5, 2, 4, 1",
        "2, 4, 1, 3, 5",
        "5, 2, 4, 1, 3",
        "4, 1, 3, 5, 2"
      ],
      "answer": 0,
      "solution": "<p>Read from the back. Each clue tells how many of the unused ranks must be taller, so the required rank is fixed. Answer: 3, 5, 2, 4, 1. 1 mark.</p>",
      "concept": "Use this idea: restore relative ranks.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-2",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "20 counters are grouped in pairs at the garden club during a demonstration. Which description is correct?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Counters</th><th scope=\"col\">Pairs</th><th scope=\"col\">Leftover</th></tr></thead><tbody><tr><td>20</td><td>?</td><td>?</td></tr></tbody></table></div>",
      "topic": "Odd and even numbers",
      "topicMarks": {
        "N02": 1
      },
      "subtopicIds": [
        "3"
      ],
      "options": [
        "Three counters must stay unpaired",
        "One counter is left",
        "Pairing cannot be attempted",
        "All counters pair"
      ],
      "answer": 3,
      "solution": "<p>20 = 2 × 10 + 0. The last number is the leftover. Answer: All counters pair. 1 mark.</p>",
      "concept": "Use this idea: group units in twos.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-3",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "Two contestants at the workshop during a demonstration have consecutive integer labels, beginning with 79. What is the parity of their sum?",
      "topic": "Parity of operations and expressions",
      "topicMarks": {
        "N03": 1
      },
      "subtopicIds": [
        "6"
      ],
      "options": [
        "Depends on which label is first",
        "Even",
        "The sum is zero",
        "Odd"
      ],
      "answer": 3,
      "solution": "<p>Two consecutive integers have opposite parities, so their sum leaves one unpaired. Answer: Odd. 1 mark.</p>",
      "concept": "Use this idea: check consecutive sums.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-4",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "The research camp during team practice uses a count rule 10n + 23. What parity does the output have for integer n?",
      "topic": "Parity of operations and expressions",
      "topicMarks": {
        "N03": 1
      },
      "subtopicIds": [
        "8"
      ],
      "options": [
        "It alternates with n",
        "Always odd",
        "Always even",
        "Odd only for even n"
      ],
      "answer": 1,
      "solution": "<p>The product with an even coefficient is always even. Adding the odd constant always makes the result odd. Answer: Always odd. 1 mark.</p>",
      "concept": "Use this idea: determine affine parity.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-5",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "The study group during team practice tiles a rectangle with 78 rows and 5 columns of unit tiles. What is the parity of the tile count?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Rows</th><th scope=\"col\">Columns</th></tr></thead><tbody><tr><td>78</td><td>5</td></tr></tbody></table></div>",
      "topic": "Grid parity and unit squares",
      "topicMarks": {
        "N04": 1
      },
      "subtopicIds": [
        "10"
      ],
      "options": [
        "Equal to the sum of dimensions",
        "Odd",
        "Parity cannot be determined",
        "Even"
      ],
      "answer": 3,
      "solution": "<p>A product is odd only when both factors are odd. Answer: Even. 1 mark.</p>",
      "concept": "Use this idea: count a grid product.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-6",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "A 3 × 3 grid uses 1 through 9 once at the classroom in a class challenge. One proposed row sum is 39. Which check disproves it?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Entries</th><th scope=\"col\">Proposed row</th></tr></thead><tbody><tr><td>1 to 9, each once</td><td>39</td></tr></tbody></table></div>",
      "topic": "Row and column sum investigations",
      "topicMarks": {
        "N05": 1
      },
      "subtopicIds": [
        "14"
      ],
      "options": [
        "All row totals must be odd",
        "The total of 1 to 9 is 24",
        "The largest possible row total is 24",
        "Every grid must be magic"
      ],
      "answer": 2,
      "solution": "<p>The three largest available entries are 7, 8 and 9, whose sum is 24. Answer: The largest possible row total is 24. 1 mark.</p>",
      "concept": "Use this idea: check whether grid targets are possible.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-7",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "At the open day in a class challenge, a normal 3 × 3 magic square is changed by adding 12 to each entry. Find the new line sum.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Original line sum</th><th scope=\"col\">Increase to each cell</th></tr></thead><tbody><tr><td>15</td><td>12</td></tr></tbody></table></div>",
      "topic": "Magic squares",
      "topicMarks": {
        "N06": 1
      },
      "subtopicIds": [
        "18"
      ],
      "options": [
        "27",
        "51",
        "180",
        "39"
      ],
      "answer": 1,
      "solution": "<p>Three entries increase by 12 on each line, so 15 + 3 × 12 = 51. Answer: 51. 1 mark.</p>",
      "concept": "Use this idea: shift a square.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-8",
      "section": "A",
      "type": "mcq",
      "marks": 1,
      "q": "A panel at the maths club in a class challenge proposes 0 for the leading letter J in the multi-digit word JKM. What is the rule?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Leading</th><th scope=\"col\">Middle</th><th scope=\"col\">Units</th></tr></thead><tbody><tr><td>J</td><td>K</td><td>M</td></tr></tbody></table></div>",
      "topic": "Cryptarithms and integrated reasoning",
      "topicMarks": {
        "N10": 1
      },
      "subtopicIds": [
        "28"
      ],
      "options": [
        "Any letter can take the same digit as another",
        "A multi-digit number cannot start with zero",
        "Zero is required at the start",
        "Zero is prohibited in every column"
      ],
      "answer": 1,
      "solution": "<p>A leading zero would shorten the written number. Zero remains possible in an inner or final position. Answer: A multi-digit number cannot start with zero. 1 mark.</p>",
      "concept": "Use this idea: respect the leading digit.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-9",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "q": "In a height line at the library in a model experiment, the ranks from front to back are 8, 7, 4, 2, 3, 6, 9, 1, 5. Rank 1 is shortest. What does the last person call?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Position</th><th scope=\"col\">1</th><th scope=\"col\">2</th><th scope=\"col\">3</th><th scope=\"col\">4</th><th scope=\"col\">5</th><th scope=\"col\">6</th><th scope=\"col\">7</th><th scope=\"col\">8</th><th scope=\"col\">9</th></tr></thead><tbody><tr><td>Rank</td><td>8</td><td>7</td><td>4</td><td>2</td><td>3</td><td>6</td><td>9</td><td>1</td><td>5</td></tr></tbody></table></div> <em>Write the answer as an whole number.</em>",
      "topic": "Number arrangements and height sequences",
      "topicMarks": {
        "N01": 2
      },
      "subtopicIds": [
        "0"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>Compare rank 5 with every earlier rank. There are 4 taller predecessors. Answer: 4. 1 mark for method and 1 for the answer.</p>",
      "concept": "Use this idea: count taller predecessors.",
      "sourceType": "Original",
      "difficulty": "Medium",
      "exact": "4"
    },
    {
      "id": "number-1-10",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "q": "At the garden club in a model experiment, find the difference (2 × 32 + 1) − (2 × 7 + 1). <em>Write the answer as an whole number.</em>",
      "topic": "Parity of operations and expressions",
      "topicMarks": {
        "N03": 2
      },
      "subtopicIds": [
        "7"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>The two single add-ons cancel. Two times (32 − 7) is 50, an even result. Answer: 50. 1 mark for method and 1 for the answer.</p>",
      "concept": "Use this idea: predict a difference.",
      "sourceType": "Original",
      "difficulty": "Medium",
      "exact": "50"
    },
    {
      "id": "number-1-11",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "q": "At the workshop, can a 3 × 3 magic square using 1 through 9 once have common sum 47 if all three row totals agree? What value is forced?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Entries</th><th scope=\"col\">Rows</th></tr></thead><tbody><tr><td>1 to 9</td><td>3</td></tr></tbody></table></div> <em>Write the answer as an whole number.</em>",
      "topic": "Magic squares",
      "topicMarks": {
        "N06": 2
      },
      "subtopicIds": [
        "15"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>Nine entries sum to 45. Split that equally among the three rows. Answer: 15. 1 mark for method and 1 for the answer.</p>",
      "concept": "Use this idea: find a normal magic sum.",
      "sourceType": "Original",
      "difficulty": "Medium",
      "exact": "15"
    },
    {
      "id": "number-1-12",
      "section": "B",
      "type": "subjective",
      "marks": 2,
      "q": "A festival rhythm spans 13 beats using ordered short (1) and long (2) durations. How many different rhythms are possible?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">First duration</th><th scope=\"col\">Remaining beats</th></tr></thead><tbody><tr><td>1</td><td>12</td></tr><tr><td>2</td><td>11</td></tr></tbody></table></div> <em>Write the answer as an whole number.</em>",
      "topic": "Rhythm arrangements and sequence parity",
      "topicMarks": {
        "N09": 2
      },
      "subtopicIds": [
        "25"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>Partition by first duration: 233 start with 1 and 144 start with 2. Answer: 377. 1 mark for method and 1 for the answer.</p>",
      "concept": "Use this idea: count rhythms.",
      "sourceType": "Original",
      "difficulty": "Medium",
      "exact": "377"
    },
    {
      "id": "number-1-13",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "q": "<ol type=\"a\"><li>10 students stand at the study group. What is the maximum clue the student in position 7 can say?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Predecessors</th><th scope=\"col\">Chosen position</th><th scope=\"col\">Total class line</th></tr></thead><tbody><tr><td>6</td><td>7</td><td>10</td></tr></tbody></table></div></li><li>After making complete pairs with 47 tiles at the study group, exactly one tile is loose. How many pairs have been formed?</li><li>At the school exhibition during a demonstration, labels start 1, 3, 5 and continue through the positive odd numbers. Find label 85.</li></ol>",
      "topic": "Number arrangements and height sequences",
      "topicMarks": {
        "N01": 1,
        "N02": 2
      },
      "subtopicIds": [
        "2",
        "4",
        "5"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>Only the 6 people standing earlier can be counted. Answer: 6. 1 mark.</p><p>Remove the single leftover and divide the other 46 by two. Answer: 23. 1 mark.</p><p>The positive even at position 85 is 170, and the odd at that position is one less. Answer: 169. 1 mark.</p>",
      "concept": "Use this idea: check a height clue.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-14",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "q": "<ol type=\"a\"><li>At the school exhibition during a demonstration, the code reads TN + N = TT. If N = 3, which even digit is assigned to T?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Tens digit</th><th scope=\"col\">Input units digit</th><th scope=\"col\">Another units digit</th></tr></thead><tbody><tr><td>T</td><td>3</td><td>3</td></tr></tbody></table></div></li><li>The classroom during a demonstration pairs the rows of a 55 × 9 grid, then pairs tiles in the last row. How many tiles in that last row have a partner?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Rows</th><th scope=\"col\">Columns</th><th scope=\"col\">Unpaired row length</th></tr></thead><tbody><tr><td>55</td><td>9</td><td>9</td></tr></tbody></table></div></li><li>Three tiles stacked in one column at the classroom during a demonstration carry 81, 4, and 4. Find the column sum.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Column entries</th></tr></thead><tbody><tr><td>81</td></tr><tr><td>4</td></tr><tr><td>4</td></tr></tbody></table></div></li></ol>",
      "topic": "Parity of operations and expressions",
      "topicMarks": {
        "N03": 1,
        "N04": 1,
        "N05": 1
      },
      "subtopicIds": [
        "9",
        "11",
        "12"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>The two units digits are both 3. Their sum is 6 with no carry, so that even digit is the new units digit. Answer: 6. 1 mark.</p><p>The last row has 9 cells, allowing 4 pairs and one leftover. Answer: 8. 1 mark.</p><p>Add the three values once each: 81 + 4 + 4 = 89. Answer: 89. 1 mark.</p>",
      "concept": "Use this idea: verify parity in a digit code.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-15",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "q": "<ol type=\"a\"><li>A grid at the open day during a demonstration contains entries whose total is 93. Two rows total 9 and 11. Find the third row sum.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">First row</th><th scope=\"col\">Second row</th><th scope=\"col\">All three rows</th></tr></thead><tbody><tr><td>9</td><td>11</td><td>93</td></tr></tbody></table></div></li><li>A verified 3 × 3 magic square at the open day during a demonstration has sum 63. What belongs in the centre?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Common line sum</th><th scope=\"col\">Centre</th></tr></thead><tbody><tr><td>63</td><td>?</td></tr></tbody></table></div></li><li>A 3 × 3 magic square at the science centre during a demonstration has centre 79. The upper-left entry is 86. Find the opposite entry.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Upper left</th><th scope=\"col\">Centre</th><th scope=\"col\">Lower right</th></tr></thead><tbody><tr><td>86</td><td>79</td><td>?</td></tr></tbody></table></div></li></ol>",
      "topic": "Row and column sum investigations",
      "topicMarks": {
        "N05": 1,
        "N06": 2
      },
      "subtopicIds": [
        "13",
        "16",
        "17"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>The row targets must sum to 93. Subtract 9 and 11. Answer: 73. 1 mark.</p><p>The four lines through the centre together count the total plus three extra copies of the centre. This gives three times the centre equal to the magic sum. Answer: 21. 1 mark.</p><p>The three-cell diagonal must total 237. Its outer cells sum to 158. Answer: 72. 1 mark.</p>",
      "concept": "Use this idea: recover a missing row total.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-16",
      "section": "C",
      "type": "subjective",
      "marks": 3,
      "q": "<ol type=\"a\"><li>At the science centre during team practice, every entry in the normal 3 × 3 magic square is multiplied by 7. Find the new line sum.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Original sum</th><th scope=\"col\">Scale factor</th></tr></thead><tbody><tr><td>15</td><td>7</td></tr></tbody></table></div></li><li>For the maths club during team practice, take nine consecutive integers starting at 41. What magic sum is possible using a translation of the normal square?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">First</th><th scope=\"col\">Centre</th><th scope=\"col\">Last</th></tr></thead><tbody><tr><td>41</td><td>45</td><td>49</td></tr></tbody></table></div></li><li>A historical square model at the maths club during team practice uses 1–16 once and has four equal row sums. What line total is required after adding 13 to every entry?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Rows</th><th scope=\"col\">Cells per row</th><th scope=\"col\">Per-cell increase</th></tr></thead><tbody><tr><td>4</td><td>4</td><td>13</td></tr></tbody></table></div></li></ol>",
      "topic": "Magic squares",
      "topicMarks": {
        "N06": 1,
        "N07": 2
      },
      "subtopicIds": [
        "19",
        "20",
        "21"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>Each line is scaled by the same factor, so 15 × 7 = 105. Answer: 105. 1 mark.</p><p>The centre is the middle of the list, 45. Its triple gives the line sum. Answer: 135. 1 mark.</p><p>1 to 16 total 136, giving original sum 34. An increase of 13 in each of 4 cells adds 52. Answer: 86. 1 mark.</p>",
      "concept": "Use this idea: scale a square.",
      "sourceType": "Original",
      "difficulty": "Medium"
    },
    {
      "id": "number-1-17",
      "section": "D",
      "type": "subjective",
      "marks": 4,
      "q": "<ol type=\"a\"><li>A Virahāṅka display at the library during team practice shows consecutive terms 21 and 34. Find the next term.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Previous</th><th scope=\"col\">Current</th><th scope=\"col\">Next</th></tr></thead><tbody><tr><td>21</td><td>34</td><td>?</td></tr></tbody></table></div></li><li>At the library during team practice, the current Virahāṅka term is 5 and the next is 8. Recover the preceding term.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Previous</th><th scope=\"col\">Current</th><th scope=\"col\">Next</th></tr></thead><tbody><tr><td>?</td><td>5</td><td>8</td></tr></tbody></table></div></li><li>The school play during team practice models flowers using textbook Virahāṅka counts starting with 1, 2. Which count is the term at position 13?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Position</th><th scope=\"col\">Value</th></tr></thead><tbody><tr><td>11</td><td>144</td></tr><tr><td>12</td><td>233</td></tr><tr><td>13</td><td>?</td></tr></tbody></table></div></li><li>A sequence display at the school play during team practice starts 1, 2, 3, 5. What is the parity of textbook term 72?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Index</th><th scope=\"col\">Parity</th></tr></thead><tbody><tr><td>1</td><td>Odd</td></tr><tr><td>2</td><td>Even</td></tr><tr><td>3</td><td>Odd</td></tr><tr><td>72</td><td>?</td></tr></tbody></table></div></li></ol>",
      "topic": "Virahāṅka–Fibonacci numbers",
      "topicMarks": {
        "N08": 3,
        "N09": 1
      },
      "subtopicIds": [
        "22",
        "23",
        "24",
        "26"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>The next term is the sum of the last two: 21 + 34 = 55. Answer: 55. 1 mark.</p><p>Subtract the current term from the next: 8 − 5 = 3. Answer: 3. 1 mark.</p><p>Use the sum of the two preceding terms. At position 13 this gives 377. Flower models use selected counts; actual flowers can vary. Answer: 377. 1 mark.</p><p>Odd, even, odd repeats. Terms with position remainder 2 on division by 3 are even. Answer: Odd. 1 mark.</p>",
      "concept": "Use this idea: continue a recurrence.",
      "sourceType": "Original",
      "difficulty": "Challenging"
    },
    {
      "id": "number-1-18",
      "section": "D",
      "type": "subjective",
      "marks": 4,
      "q": "<ol type=\"a\"><li>A vault at the school play during team practice shows S + S = ZH. If S = 6, find H.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Single digit</th><th scope=\"col\">Sum</th><th scope=\"col\">Units place</th></tr></thead><tbody><tr><td>6</td><td>ZH</td><td>?</td></tr></tbody></table></div></li><li>A garden club during team practice code declares F = 4 and K = 4 as different letters in FK + K = ZF. What conclusion is valid before checking the arithmetic?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">First letter</th><th scope=\"col\">Second letter</th><th scope=\"col\">Assigned digit</th></tr></thead><tbody><tr><td>F</td><td>K</td><td>4</td></tr></tbody></table></div></li><li>The garden club in a class challenge tiles a rectangle with 25 rows and 11 columns of unit tiles. What is the parity of the tile count?<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Rows</th><th scope=\"col\">Columns</th></tr></thead><tbody><tr><td>25</td><td>11</td></tr></tbody></table></div></li><li>At the garden club in a class challenge, a normal 3 × 3 magic square is changed by adding 6 to each entry. Find the new line sum.<div class=\"square-table\"><table><thead><tr><th scope=\"col\">Original line sum</th><th scope=\"col\">Increase to each cell</th></tr></thead><tbody><tr><td>15</td><td>6</td></tr></tbody></table></div></li></ol>",
      "topic": "Cryptarithms and integrated reasoning",
      "topicMarks": {
        "N10": 2,
        "N04": 1,
        "N06": 1
      },
      "subtopicIds": [
        "27",
        "29",
        "10",
        "18"
      ],
      "options": null,
      "answer": null,
      "solution": "<p>6 + 6 = 12. Its units digit is 2 and its tens carry is 1. Answer: 2. 1 mark.</p><p>Every repeated letter keeps its digit, but two different letters must use different digits. Answer: The proposed mapping reuses a digit. 1 mark.</p><p>A product is odd only when both factors are odd. Answer: Odd. 1 mark.</p><p>Three entries increase by 6 on each line, so 15 + 3 × 6 = 33. Answer: 33. 1 mark.</p>",
      "concept": "Use this idea: trace a carry.",
      "sourceType": "Original",
      "difficulty": "Challenging"
    },
    {
      "id": "number-1-19",
      "section": "E",
      "type": "subjective",
      "marks": 4,
      "isCaseBased": true,
      "difficulty": "Challenging",
      "topic": "Apply number-numbers",
      "topicMarks": {
        "N08": 2,
        "N09": 2
      },
      "q": "<h4>Rhythm performance</h4><p>A music class makes ordered patterns of one-beat and two-beat notes. Patterns begin with the textbook counts 1, 2, 3, 5.</p><ol type=\"a\"><li>Find the five-beat count.</li><li>Find the six-beat count.</li><li>Write one six-beat pattern.</li><li>Explain why the two starting cases do not overlap.</li></ol>",
      "solution": "<ol type=\"a\"><li>5 + 3 = 8. · 1 mark</li><li>8 + 5 = 13. · 1 mark</li><li>For example 2 + 1 + 1 + 2. · 1 mark</li><li>A pattern begins with either a short 1 or a long 2, so it is counted exactly once. · 1 mark</li></ol>",
      "concept": "Use the stated relationship before simplifying."
    }
  ],
  "subtopics": {
    "0": "Count taller predecessors",
    "1": "Restore relative ranks",
    "2": "Check a height clue",
    "3": "Group units in twos",
    "4": "Track the unpaired unit",
    "5": "Predict an odd position",
    "6": "Check consecutive sums",
    "7": "Predict a difference",
    "8": "Determine affine parity",
    "9": "Verify parity in a digit code",
    "10": "Count a grid product",
    "11": "Pair row lengths",
    "12": "Compute a column total",
    "13": "Recover a missing row total",
    "14": "Check whether grid targets are possible",
    "15": "Find a normal magic sum",
    "16": "Find the centre",
    "17": "Find an opposite entry",
    "18": "Shift a square",
    "19": "Scale a square",
    "20": "Use a general centre",
    "21": "Evaluate a four-by-four magic sum",
    "22": "Continue a recurrence",
    "23": "Find the previous term",
    "24": "Identify a sequence value",
    "25": "Count rhythms",
    "26": "Predict sequence parity",
    "27": "Trace a carry",
    "28": "Respect the leading digit",
    "29": "Enforce distinct digits"
  },
  "topicNames": {
    "N01": "Number arrangements and height sequences",
    "N02": "Odd and even numbers",
    "N03": "Parity of operations and expressions",
    "N04": "Grid parity and unit squares",
    "N05": "Row and column sum investigations",
    "N06": "Magic squares",
    "N07": "Generalised and historical magic squares",
    "N08": "Virahāṅka–Fibonacci numbers",
    "N09": "Rhythm arrangements and sequence parity",
    "N10": "Cryptarithms and integrated reasoning"
  }
};
