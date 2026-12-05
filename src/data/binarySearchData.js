export const PRACTICE_PROBLEM = {
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
  target: 31,
  checkpoints: [
    {
      id: 1,
      label: 'Initial Pointers',
      detail: 'Initial values of low (0) and high (8)',
    },
    {
      id: 2,
      label: 'Every Midpoint',
      detail: 'mid & array[mid] per iteration (mid=4 → 23, mid=6 → 38, mid=5 → 31)',
    },
    {
      id: 3,
      label: 'Boundary Updates',
      detail: 'How bounds shift (low = 5 after Iter 1; high = 5 after Iter 2)',
    },
    {
      id: 4,
      label: 'Final Index',
      detail: 'Final index where target 31 is found (5)',
    },
    {
      id: 5,
      label: 'Inspection Count',
      detail: 'Number of middle elements inspected (3)',
    },
  ],
  traceSteps: [
    {
      iteration: 1,
      low: 0,
      high: 8,
      mid: 4,
      midVal: 23,
      comparison: '23 < 31',
      action: 'Search right half: low = mid + 1 = 5',
      nextLow: 5,
      nextHigh: 8,
      found: false,
    },
    {
      iteration: 2,
      low: 5,
      high: 8,
      mid: 6,
      midVal: 38,
      comparison: '38 > 31',
      action: 'Search left half: high = mid - 1 = 5',
      nextLow: 5,
      nextHigh: 5,
      found: false,
    },
    {
      iteration: 3,
      low: 5,
      high: 5,
      mid: 5,
      midVal: 31,
      comparison: '31 == 31',
      action: 'Target found at index 5 (3 middle elements inspected)',
      nextLow: 5,
      nextHigh: 5,
      found: true,
    },
  ],
}

export const CONCEPT_CARD = {
  title: 'Binary Search',
  prerequisites: [
    'Sorted ascending array',
    'Zero-based indexing',
    'Distinct elements',
  ],
  rules: [
    { label: 'Initialise', code: 'low = 0, high = array.length - 1' },
    { label: 'Midpoint', code: 'mid = floor((low + high) / 2)' },
    { label: 'Match', code: 'array[mid] == target → return mid' },
    { label: 'Too Small', code: 'array[mid] < target → low = mid + 1' },
    { label: 'Too Large', code: 'array[mid] > target → high = mid - 1' },
    { label: 'Loop Guard', code: 'Repeat while low <= high; if low > high → return -1' },
  ],
  complexity: {
    time: 'O(log n)',
    iterativeSpace: 'O(1)',
  },
}

export const WORKED_SOLUTION_TEXT = `**Worked Reference Trace — Binary Search for Target \`31\`**

Array: \`[3, 8, 12, 17, 23, 31, 38, 42, 56]\` (indices \`0\` to \`8\`)

1. **Initialisation:** \`low = 0\`, \`high = 8\`
2. **Iteration 1:** \`mid = floor((0 + 8) / 2) = 4\`, \`array[4] = 23\`. Since \`23 < 31\`, discard the left half and set \`low = 4 + 1 = 5\` (\`high\` stays \`8\`).
3. **Iteration 2:** \`mid = floor((5 + 8) / 2) = 6\`, \`array[6] = 38\`. Since \`38 > 31\`, discard the right half and set \`high = 6 - 1 = 5\` (\`low\` stays \`5\`).
4. **Iteration 3:** \`mid = floor((5 + 5) / 2) = 5\`, \`array[5] = 31\`. Since \`31 == 31\`, target is found!
5. **Result:** Found at **index \`5\`** after inspecting **\`3\` middle elements** (\`23\`, \`38\`, \`31\`).`

export const CODE_LAB_SNIPPETS = [
  {
    id: 'py-missing-colon',
    language: 'python',
    title: 'Python: Missing Colon & Loop Syntax',
    category: 'Syntax Error',
    buggyCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    errorLines: [4],
    errorMessage: `File "binary_search.py", line 4
    while low <= high
                     ^
SyntaxError: expected ':'`,
    explanation:
      'In Python, compound statements like `while`, `if`, `elif`, and `else` must end with a colon (`:`) before starting an indented block.',
    fixedCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
  },
  {
    id: 'py-indentation-and-bound',
    language: 'python',
    title: 'Python: Indentation & Infinite-Loop Boundary Bug',
    category: 'Syntax + Logic Bug',
    buggyCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
    mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid
    return -1`,
    errorLines: [5, 11],
    errorMessage: `File "binary_search.py", line 5
    mid = (low + high) // 2
    ^
IndentationError: expected an indented block after 'while' statement on line 4
[Boundary Bug on Line 11]: high = mid does not exclude mid, causing an infinite loop when target < arr[mid] and low == high.`,
    explanation:
      'Line 5 is missing 4 spaces of indentation inside the `while` loop. Additionally, Line 11 sets `high = mid` instead of `high = mid - 1`, which traps `while low <= high:` in an infinite loop when `low == high` and `arr[mid] > target`.',
    fixedCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
  },
  {
    id: 'py-float-midpoint',
    language: 'python',
    title: 'Python: Float Division Midpoint TypeError',
    category: 'Runtime / Type Bug',
    buggyCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) / 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    errorLines: [5],
    errorMessage: `TypeError: list indices must be integers or slices, not float
  Line 5: mid = (low + high) / 2  --> produces 4.0 instead of 4`,
    explanation:
      'In Python 3, `/` performs floating-point division. Per the Concept Card formula `mid = floor((low + high) / 2)`, use integer floor division `//` (`(low + high) // 2`) so `mid` is always an integer index.',
    fixedCode: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
  },
  {
    id: 'java-semicolon-length',
    language: 'java',
    title: 'Java: Missing Semicolon & .length() Method Call',
    category: 'Syntax Error',
    buggyCode: `public static int binarySearch(int[] arr, int target) {
    int low = 0;
    int high = arr.length() - 1
    while (low <= high) {
        int mid = (low + high) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}`,
    errorLines: [3],
    errorMessage: `BinarySearch.java:3: error: cannot find symbol
    int high = arr.length() - 1
                  ^
  symbol:   method length()
  location: variable arr of type int[]
BinarySearch.java:3: error: ';' expected
    int high = arr.length() - 1
                               ^`,
    explanation:
      'In Java, arrays expose `.length` as a property (not `.length()`, which is for `String`), and every statement must end with a semicolon `;`.',
    fixedCode: `public static int binarySearch(int[] arr, int target) {
    int low = 0;
    int high = arr.length - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}`,
  },
  {
    id: 'java-low-mid-bug',
    language: 'java',
    title: 'Java: Stagnant Pointer (low = mid) & Missing Return',
    category: 'Boundary + Compile Bug',
    buggyCode: `public static int binarySearch(int[] arr, int target) {
    int low = 0;
    int high = arr.length - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid;
        } else {
            high = mid - 1;
        }
    }
}`,
    errorLines: [9, 14],
    errorMessage: `BinarySearch.java:14: error: missing return statement
}
^
[Boundary Bug on Line 9]: low = mid fails to advance past mid, causing an infinite loop when arr[mid] < target and low == high.`,
    explanation:
      'Setting `low = mid` leaves `mid` inside the remaining range, so when searching `[31]` or an absent target with `arr[mid] < target`, `low` never exceeds `high`. Also, Java requires `return -1;` after the loop when the target is absent.',
    fixedCode: `public static int binarySearch(int[] arr, int target) {
    int low = 0;
    int high = arr.length - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}`,
  },
]

export const OFFICIAL_TEST_CASES = [
  {
    id: 1,
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    expected: 5,
    note: 'Core Concept Card practice problem',
  },
  {
    id: 2,
    array: [2, 5, 9, 14, 18, 21, 27],
    target: 2,
    expected: 0,
    note: 'Target at first index (left boundary)',
  },
  {
    id: 3,
    array: [2, 5, 9, 14, 18, 21, 27],
    target: 27,
    expected: 6,
    note: 'Target at last index (right boundary)',
  },
  {
    id: 4,
    array: [1, 4, 7, 10, 13],
    target: 6,
    expected: -1,
    note: 'Absent target between elements',
  },
  {
    id: 5,
    array: [],
    target: 9,
    expected: -1,
    note: 'Empty array edge case',
  },
  {
    id: 6,
    array: [8],
    target: 8,
    expected: 0,
    note: 'Single-element array match',
  },
]

export const STARTER_JS_CODE = `function binarySearch(array, target) {
  let low = 0;
  let high = array.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    if (array[mid] === target) {
      return mid;
    } else if (array[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}`
