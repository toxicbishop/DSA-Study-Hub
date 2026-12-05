import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  RotateCcw,
  BarChart3,
  Settings2,
  Volume2,
  VolumeX,
  Square,
} from "lucide-react";
import ComplexityChart from "./ComplexityChart";
import useLocalStorage from "../hooks/useLocalStorage";

// Pure utility — lives outside the component so it never causes dep changes
const randomIntFromInterval = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1) + min);

const SortingVisualizer: React.FC = () => {
  const [array, setArray] = useState<number[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [isSortedState, setIsSortedState] = useState(false); // true = finished naturally
  const [speed, setSpeed] = useLocalStorage("sortingSpeed", 50);
  const [algorithm, setAlgorithm] = useLocalStorage(
    "sortingAlgorithm",
    "bubble",
  );
  const [comparisons, setComparisons] = useState(0);
  const isSortedRef = useRef(false); // ref mirror so the effect closure is always fresh

  const containerRef = useRef<HTMLDivElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false); // ref so playSound always sees the latest value
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isSortingRef = useRef(false);
  const checkIfSorting = () => isSortingRef.current;

  // Keep isMutedRef in sync whenever the toggle fires
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Audio Context initialization helper
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      )();
    }
    return audioCtxRef.current;
  };

  const playSound = (value: number) => {
    if (isMutedRef.current) return; // always reads the latest toggle
    const ctx = getAudioContext();
    if (ctx.state === "suspended") ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Map value (approx 5-500) to frequency (200Hz - 1200Hz)
    osc.frequency.value = 200 + value * 2;
    osc.type = "triangle";

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.1);
    osc.stop(ctx.currentTime + 0.1);
  };

  const [mounted, setMounted] = useState(false);

  const resetArray = useCallback(() => {
    if (isSortingRef.current) return;
    const width = containerRef.current?.offsetWidth || 800;
    const numBars = Math.floor(width / (width < 600 ? 8 : 12)); // Responsive bar count
    const newArray: number[] = [];
    for (let i = 0; i < numBars; i++) {
      newArray.push(randomIntFromInterval(5, 500));
    }
    setArray(newArray);
    setComparisons(0);

    // Reset colors
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    for (let i = 0; i < bars.length; i++) {
      bars[i].style.backgroundColor = "#06b6d4"; // Default Orange
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Stable — uses isSortingRef.current, not isSorting state

  useEffect(() => {
    setMounted(true);
  }, []);

  // Only fire once when the component mounts on the client
  useEffect(() => {
    if (mounted) {
      resetArray();
    }
  }, [mounted]); // intentionally omit resetArray — it is stable and should not retrigger

  const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  // --- ALGORITHMS ---

  const bubbleSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;

    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (!isSortingRef.current) return; // Stop if reset

        // Highlight comparison
        bars[j].style.backgroundColor = "#f43f5e"; // Pink
        bars[j + 1].style.backgroundColor = "#f43f5e";

        await sleep(100 - speed);
        playSound(arr[j]);

        if (arr[j] > arr[j + 1]) {
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          setArray([...arr]);
          setComparisons((prev) => prev + 1);
        }

        // Reset color
        bars[j].style.backgroundColor = "#06b6d4";
        bars[j + 1].style.backgroundColor = "#06b6d4";
      }
      // Mark as sorted
      bars[arr.length - i - 1].style.backgroundColor = "#2dd4bf"; // Green
    }
    // Mark remaining as sorted
    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
    setIsSorting(false);
  };

  const selectionSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;

    for (let i = 0; i < arr.length; i++) {
      let minIdx = i;
      bars[i].style.backgroundColor = "#f43f5e"; // Current Pivot

      for (let j = i + 1; j < arr.length; j++) {
        if (!isSortingRef.current) return;
        bars[j].style.backgroundColor = "#eab308"; // Scanning
        playSound(arr[j]);
        await sleep(100 - speed);

        if (arr[j] < arr[minIdx]) {
          if (minIdx !== i) bars[minIdx].style.backgroundColor = "#06b6d4"; // Unmark old min
          minIdx = j;
          bars[minIdx].style.backgroundColor = "#f43f5e"; // New Min
        } else {
          bars[j].style.backgroundColor = "#06b6d4";
        }
        setComparisons((prev) => prev + 1);
      }

      if (minIdx !== i) {
        const temp = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = temp;
        setArray([...arr]);
      }
      bars[minIdx].style.backgroundColor = "#06b6d4";
      bars[i].style.backgroundColor = "#2dd4bf"; // Sorted
    }
    setIsSorting(false);
  };

  const insertionSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;

    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;

      bars[i].style.backgroundColor = "#f43f5e"; // Current element
      await sleep(100 - speed);
      playSound(key);

      while (j >= 0 && arr[j] > key) {
        if (!isSortingRef.current) return;

        bars[j].style.backgroundColor = "#6366f1";
        setComparisons((prev) => prev + 1);

        arr[j + 1] = arr[j];
        setArray([...arr]);
        await sleep(100 - speed);

        bars[j].style.backgroundColor = "#06b6d4";
        j = j - 1;
      }
      arr[j + 1] = key;
      setArray([...arr]);

      for (let k = 0; k <= i; k++) {
        bars[k].style.backgroundColor = "#2dd4bf";
      }
    }
    setIsSorting(false);
  };

  const cocktailSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    let swapped = true;
    let start = 0;
    let end = arr.length - 1;

    while (swapped) {
      swapped = false;
      for (let i = start; i < end; i++) {
        if (!isSortingRef.current) return;
        bars[i].style.backgroundColor = "#f43f5e";
        bars[i + 1].style.backgroundColor = "#f43f5e";
        await sleep(100 - speed);
        playSound(arr[i]);

        setComparisons((prev) => prev + 1);
        if (arr[i] > arr[i + 1]) {
          const temp = arr[i];
          arr[i] = arr[i + 1];
          arr[i + 1] = temp;
          setArray([...arr]);
          swapped = true;
        }
        bars[i].style.backgroundColor = "#06b6d4";
        bars[i + 1].style.backgroundColor = "#06b6d4";
      }
      if (!swapped) break;
      swapped = false;
      bars[end].style.backgroundColor = "#2dd4bf";
      end--;

      for (let i = end - 1; i >= start; i--) {
        if (!isSortingRef.current) return;
        bars[i].style.backgroundColor = "#f43f5e";
        bars[i + 1].style.backgroundColor = "#f43f5e";
        await sleep(100 - speed);
        playSound(arr[i]);

        setComparisons((prev) => prev + 1);
        if (arr[i] > arr[i + 1]) {
          const temp = arr[i];
          arr[i] = arr[i + 1];
          arr[i + 1] = temp;
          setArray([...arr]);
          swapped = true;
        }
        bars[i].style.backgroundColor = "#06b6d4";
        bars[i + 1].style.backgroundColor = "#06b6d4";
      }
      bars[start].style.backgroundColor = "#2dd4bf";
      start++;
    }
    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
    setIsSorting(false);
  };

  const combSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    let gap = arr.length;
    const shrink = 1.3;
    let sorted = false;

    while (!sorted) {
      gap = Math.floor(gap / shrink);
      if (gap <= 1) {
        gap = 1;
        sorted = true;
      }

      for (let i = 0; i + gap < arr.length; i++) {
        if (!isSortingRef.current) return;

        bars[i].style.backgroundColor = "#f43f5e";
        bars[i + gap].style.backgroundColor = "#f43f5e";
        await sleep(100 - speed);
        playSound(arr[i]);

        setComparisons((prev) => prev + 1);
        if (arr[i] > arr[i + gap]) {
          const temp = arr[i];
          arr[i] = arr[i + gap];
          arr[i + gap] = temp;
          setArray([...arr]);
          sorted = false;
        }
        bars[i].style.backgroundColor = "#06b6d4";
        bars[i + gap].style.backgroundColor = "#06b6d4";
      }
    }
    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
    setIsSorting(false);
  };

  const shellSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    const n = arr.length;

    for (
      let gap = Math.floor(n / 2);
      gap > 0;
      gap = Math.floor(gap / n > 2 ? gap / 2.2 : gap / 2)
    ) {
      if (gap === 0) gap = 1;
      for (let i = gap; i < n; i += 1) {
        if (!isSortingRef.current) return;
        const temp = arr[i];
        let j;

        bars[i].style.backgroundColor = "#f43f5e";
        await sleep(100 - speed);
        playSound(temp);

        for (j = i; j >= gap && arr[j - gap] > temp; j -= gap) {
          if (!isSortingRef.current) return;
          bars[j - gap].style.backgroundColor = "#6366f1";
          setComparisons((prev) => prev + 1);
          arr[j] = arr[j - gap];
          setArray([...arr]);
          await sleep(100 - speed);
          playSound(arr[j]);
          bars[j - gap].style.backgroundColor = "#06b6d4";
        }
        arr[j] = temp;
        setArray([...arr]);
        bars[i].style.backgroundColor = "#06b6d4";
      }
    }
    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
    setIsSorting(false);
  };

  const bogoSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;

    const isSorted = (a: number[]) => {
      for (let i = 0; i < a.length - 1; i++) {
        if (a[i] > a[i + 1]) return false;
      }
      return true;
    };

    const shuffle = (a: number[]) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
    };

    while (!isSorted(arr)) {
      if (!isSortingRef.current) return;
      shuffle(arr);
      setArray([...arr]);
      setComparisons((prev) => prev + arr.length);
      await sleep(100 - speed);
      playSound(arr[0]); // Just play one random-ish sound
    }

    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
    setIsSorting(false);
  };

  const radixSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;

    const getMax = (a: number[]) => {
      let max = a[0];
      for (let i = 1; i < a.length; i++) if (a[i] > max) max = a[i];
      return max;
    };

    const countingSort = async (a: number[], exp: number) => {
      const output = new Array(a.length);
      const count = new Array(10).fill(0);

      for (let i = 0; i < a.length; i++) {
        count[Math.floor(a[i] / exp) % 10]++;
      }

      for (let i = 1; i < 10; i++) count[i] += count[i - 1];

      for (let i = a.length - 1; i >= 0; i--) {
        if (!isSortingRef.current) return;
        const digit = Math.floor(a[i] / exp) % 10;
        output[count[digit] - 1] = a[i];
        count[digit]--;
      }

      for (let i = 0; i < a.length; i++) {
        if (!isSortingRef.current) return;
        arr[i] = output[i];
        setArray([...arr]);
        bars[i].style.backgroundColor = "#f43f5e";
        await sleep(100 - speed);
        playSound(arr[i]);
        bars[i].style.backgroundColor = "#06b6d4";
      }
    };

    const max = getMax(arr);
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
      await countingSort(arr, exp);
    }

    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
    setIsSorting(false);
  };

  const bucketSort = async () => {
    const arr = [...array];
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    const n = arr.length;
    if (n <= 0) return;

    const maxVal = Math.max(...arr);
    const minVal = Math.min(...arr);
    const bucketCount = 5;
    const buckets: number[][] = Array.from({ length: bucketCount }, () => []);

    const range = (maxVal - minVal) / bucketCount;

    for (let i = 0; i < n; i++) {
      let bucketIdx = Math.floor((arr[i] - minVal) / range);
      if (bucketIdx === bucketCount) bucketIdx--;
      buckets[bucketIdx].push(arr[i]);
      bars[i].style.backgroundColor = "#6366f1";
      await sleep(100 - speed);
      playSound(arr[i]);
      bars[i].style.backgroundColor = "#06b6d4";
    }

    let currentIdx = 0;
    for (let i = 0; i < bucketCount; i++) {
      buckets[i].sort((a, b) => a - b);
      for (let j = 0; j < buckets[i].length; j++) {
        if (!isSortingRef.current) return;
        arr[currentIdx] = buckets[i][j];
        setArray([...arr]);
        bars[currentIdx].style.backgroundColor = "#f43f5e";
        await sleep(100 - speed);
        playSound(arr[currentIdx]);
        bars[currentIdx].style.backgroundColor = "#2dd4bf";
        currentIdx++;
      }
    }
    setIsSorting(false);
  };



  const handleSort = async () => {
    setIsSorting(true);
    setIsSortedState(false);
    isSortedRef.current = false;
    isSortingRef.current = true;
    if (algorithm === "bubble") await bubbleSort();
    else if (algorithm === "selection") await selectionSort();
    else if (algorithm === "insertion") await insertionSort();
    else if (algorithm === "quick") await quickSortHelper();
    else if (algorithm === "merge") await mergeSortHelper();
    else if (algorithm === "heap") await heapSortHelper();
    else if (algorithm === "radix") await radixSort();
    else if (algorithm === "bucket") await bucketSort();
    else if (algorithm === "cocktail") await cocktailSort();
    else if (algorithm === "comb") await combSort();
    else if (algorithm === "shell") await shellSort();
    else if (algorithm === "bogo") await bogoSort();

    // Only mark as sorted if the algorithm ran to completion (not stopped)
    if (isSortingRef.current) {
      setIsSortedState(true);
      isSortedRef.current = true;
    }
    setIsSorting(false);
    isSortingRef.current = false;
  };

  const handleStop = () => {
    isSortingRef.current = false;
    setIsSortedState(false); // stopped mid-way — not sorted
    isSortedRef.current = false;
    setIsSorting(false);
  };

  // Auto-shuffle when user switches algorithm after a completed sort
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isSortedRef.current) {
      isSortedRef.current = false;
      setIsSortedState(false);
      resetArray();
    }
  }, [algorithm]); // algorithm change is the only trigger

  // --- QUICK SORT ---
  const quickSortHelper = async () => {
    const arr = [...array];
    await quickSort(arr, 0, arr.length - 1);

    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
  };

  const quickSort = async (arr: number[], low: number, high: number) => {
    if (low < high) {
      const pi = await partition(arr, low, high);
      await quickSort(arr, low, pi - 1);
      await quickSort(arr, pi + 1, high);
    }
  };

  const partition = async (arr: number[], low: number, high: number) => {
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    const pivot = arr[high];
    bars[high].style.backgroundColor = "#f43f5e"; // Pivot

    let i = low - 1;
    for (let j = low; j <= high - 1; j++) {
      if (!isSortingRef.current) return i;
      bars[j].style.backgroundColor = "#6366f1"; // Scanning
      await sleep(100 - speed);
      playSound(arr[j]);

      setComparisons((prev) => prev + 1);
      if (arr[j] < pivot) {
        i++;
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
        setArray([...arr]);
      }
      bars[j].style.backgroundColor = "#06b6d4";
    }
    const temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    setArray([...arr]);

    bars[high].style.backgroundColor = "#a855f7";
    bars[i + 1].style.backgroundColor = "#2dd4bf"; // Pivot Locked
    return i + 1;
  };

  // --- MERGE SORT ---
  const mergeSortHelper = async () => {
    const arr = [...array];
    await mergeSort(arr, 0, arr.length - 1);
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    for (let i = 0; i < arr.length; i++)
      bars[i].style.backgroundColor = "#2dd4bf";
  };

  const mergeSort = async (arr: number[], l: number, r: number) => {
    if (l >= r) return;
    const m = l + Math.floor((r - l) / 2);
    await mergeSort(arr, l, m);
    await mergeSort(arr, m + 1, r);
    await merge(arr, l, m, r);
  };

  const merge = async (arr: number[], l: number, m: number, r: number) => {
    const n1 = m - l + 1;
    const n2 = r - m;
    const L = new Array(n1);
    const R = new Array(n2);

    for (let i = 0; i < n1; i++) L[i] = arr[l + i];
    for (let j = 0; j < n2; j++) R[j] = arr[m + 1 + j];

    let i = 0,
      j = 0,
      k = l;
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;

    while (i < n1 && j < n2) {
      if (!isSortingRef.current) return;

      // Visualize Comparison
      bars[l + i].style.backgroundColor = "#f43f5e";
      bars[m + 1 + j].style.backgroundColor = "#f43f5e";
      bars[m + 1 + j].style.backgroundColor = "#f43f5e";
      await sleep(100 - speed);
      playSound(L[i] <= R[j] ? L[i] : R[j]);

      setComparisons((prev) => prev + 1);
      if (L[i] <= R[j]) {
        arr[k] = L[i];
        i++;
      } else {
        arr[k] = R[j];
        j++;
      }
      // Visualize Update
      setArray([...arr]);
      bars[l + i - 1]?.setAttribute(
        "style",
        `background-color: #06b6d4; height: ${arr[l + i - 1] / 5}%`,
      ); // Restore
      bars[m + 1 + j - 1]?.setAttribute(
        "style",
        `background-color: #06b6d4; height: ${arr[m + 1 + j - 1] / 5}%`,
      ); // Restore

      bars[k].style.backgroundColor = "#2dd4bf"; // Merged part
      k++;
    }

    while (i < n1) {
      if (!isSortingRef.current) return;
      await sleep(100 - speed);
      playSound(L[i]);
      arr[k] = L[i];
      setArray([...arr]);
      bars[k].style.backgroundColor = "#2dd4bf";
      i++;
      k++;
    }
    while (j < n2) {
      if (!isSortingRef.current) return;
      await sleep(100 - speed);
      playSound(R[j]);
      arr[k] = R[j];
      setArray([...arr]);
      bars[k].style.backgroundColor = "#2dd4bf";
      j++;
      k++;
    }
  };

  // --- HEAP SORT ---
  const heapSortHelper = async () => {
    const arr = [...array];
    const n = arr.length;
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await heapify(arr, n, i);

    for (let i = n - 1; i > 0; i--) {
      if (!isSortingRef.current) return;

      // Move current root to end
      const temp = arr[0];
      arr[0] = arr[i];
      arr[i] = temp;
      setArray([...arr]);

      bars[i].style.backgroundColor = "#2dd4bf"; // Sorted
      await sleep(100 - speed);
      playSound(arr[i]);

      await heapify(arr, i, 0);
    }
    bars[0].style.backgroundColor = "#2dd4bf";
  };

  const heapify = async (arr: number[], n: number, i: number) => {
    if (!isSortingRef.current) return;
    const bars = document.getElementsByClassName(
      "array-bar",
    ) as HTMLCollectionOf<HTMLElement>;
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;

    if (l < n) {
      setComparisons((prev) => prev + 1);
      if (arr[l] > arr[largest]) largest = l;
    }

    if (r < n) {
      setComparisons((prev) => prev + 1);
      if (arr[r] > arr[largest]) largest = r;
    }

    if (largest !== i) {
      bars[i].style.backgroundColor = "#f43f5e";
      bars[largest].style.backgroundColor = "#f43f5e";
      await sleep(100 - speed);
      playSound(arr[largest]);

      const swap = arr[i];
      arr[i] = arr[largest];
      arr[largest] = swap;
      setArray([...arr]);

      bars[i].style.backgroundColor = "#06b6d4";
      bars[largest].style.backgroundColor = "#06b6d4";

      await heapify(arr, n, largest);
    }
  };

  return (
    <div
      className="flex flex-col items-center w-full max-w-7xl mx-auto p-4 animate-fade-in space-y-8"
      ref={containerRef}>
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground tracking-widest uppercase mb-2 shadow-sheet">
          Sorting Visualizer
        </h1>
        <p className="text-muted-foreground font-code tracking-wider text-sm">
          Visualize how different algorithms process data in real-time.
        </p>
      </div>
      {/* Controls */}
      <div className="sticky top-4 z-10 flex flex-wrap gap-4 items-center justify-center glass-panel p-6 rounded-md border-border w-full transition-all">
        <div className="flex items-center gap-2">
          <BarChart3 className="text-primary" />
          <select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            disabled={isSorting}
            className="p-2 rounded-lg border border-border bg-muted text-primary focus:outline-none focus:border-border font-code text-sm">
            <option value="bubble">Bubble Sort (O(n²))</option>
            <option value="selection">Selection Sort (O(n²))</option>
            <option value="insertion">Insertion Sort (O(n²))</option>
            <option value="cocktail">Cocktail Sort (O(n²))</option>
            <option value="quick">Quick Sort (O(n log n))</option>
            <option value="merge">Merge Sort (O(n log n))</option>
            <option value="heap">Heap Sort (O(n log n))</option>
            <option value="radix">Radix Sort (O(nk))</option>
            <option value="bucket">Bucket Sort (O(n+k))</option>
            <option value="comb">Comb Sort (O(n log n))</option>
            <option value="shell">Shell Sort (O(n log² n))</option>
            <option value="bogo">Bogo Sort (O(n·n!))</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Settings2 className="text-muted-foreground" size={18} />
          <input
            type="range"
            min="10"
            max="90"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            disabled={isSorting}
            className="w-24 h-1 bg-muted rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <span className="text-xs font-code uppercase tracking-wider text-muted-foreground">Speed</span>
        </div>

        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-slate-800 transition-colors">
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>

        <div className="flex gap-2">
          {isSorting ? (
            <button
              onClick={handleStop}
              className="flex items-center space-x-2 px-6 py-2 neo-button font-bold text-white bg-red-500 hover:bg-red-600 transition-all">
              <Square size={18} className="fill-white" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              onClick={handleSort}
              className="flex items-center space-x-2 px-6 py-2 neo-button font-bold text-white bg-cyan-500 hover:bg-cyan-600 transition-all">
              <Play size={18} />
              <span>Sort</span>
            </button>
          )}
          <button
            onClick={resetArray}
            disabled={isSorting}
            className="btn-ghost-cyber px-4 py-2 flex items-center space-x-2">
            <RotateCcw size={18} />
            <span>Reset</span>
          </button>
        </div>

        <div className="ml-auto px-4 py-2 bg-cyan-500/10 border border-border rounded-md text-xs font-code uppercase tracking-widest text-muted-foreground shadow-[inset_0_0_15px_rgba(6,182,212,0.1)]">
          Comparisons:{" "}
          <span className="font-black text-primary text-lg ml-2 shadow-sheet">
            {comparisons}
          </span>
        </div>
      </div>

      {/* Bars Container */}
      <div className="flex items-end justify-center w-full h-[60vh] gap-[2px] glass-panel p-8 rounded-md relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-800 [mask-image:linear-gradient(0deg,white,transparent)] pointer-events-none opacity-10"></div>
        {array.map((value, idx) => (
          <div
            key={idx}
            className="array-bar bg-cyan-500 border border-cyan-600/50 shadow-sheet transition-all duration-75 hover:opacity-80 rounded-t-sm"
            style={{
              height: `${(value / 500) * 100}%`,
              width: `${Math.min(24, 800 / array.length)}px`,
            }}></div>
        ))}
      </div>

      {/* Complexity Analysis */}
      <ComplexityChart algorithm={algorithm} />
    </div>
  );
};

export default SortingVisualizer;
