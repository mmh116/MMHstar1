// ====================================================================
// React Application Start (Per-Customer Monthly: payout - sales)
// ====================================================================

const PAYOUT_RATE_PER_100 = 8000;

const formatDate = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatMonthYear = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const norm2D = (n) => String(n ?? '').trim().padStart(2, '0');

const sumEntryMap = (parsedEntries) => {
  const map = {};
  if (!Array.isArray(parsedEntries)) return map;
  parsedEntries.forEach(p => {
    const n = norm2D(p?.number);
    const amt = Number(p?.amount) || 0;
    if (/^\d{2}$/.test(n) && amt > 0) map[n] = (map[n] || 0) + amt;
  });
  return map;
};

const computeEntryTotals = (entriesList, getWinResultForEntry, commissionRate, includeCommission = true) => {
  let totalSales = 0;
  let totalWinningBetAmount = 0;
  let totalPayout = 0;

  (entriesList || []).forEach((entry) => {
    const map = sumEntryMap(entry?.parsedEntries);
    const entrySales = Object.values(map).reduce((a, b) => a + b, 0);
    totalSales += entrySales;

    const rawWin = typeof getWinResultForEntry === 'function' ? getWinResultForEntry(entry) : '';
    const winClean = String(rawWin ?? '').trim();
    const winNorm = /^\d{1,2}$/.test(winClean) ? norm2D(winClean) : '';

    if (winNorm && map[winNorm]) {
      const winAmt = map[winNorm];
      totalWinningBetAmount += winAmt;
      totalPayout += (winAmt / 100) * PAYOUT_RATE_PER_100;
    }
  });

  const commission = includeCommission ? totalSales * (Number(commissionRate) || 0) : 0;
  const profitLoss = totalSales - commission - totalPayout;

  return {
    totalSales,
    totalWinningBetAmount,
    totalPayout,
    commission,
    profitLoss,
  };
};

const getMyanmarDayName = (dateStr) => {
  const days = ["တနင်္ဂနွေ", "တနင်္လာ", "အင်္ဂါ", "ဗုဒ္ဓဟူး", "ကြာသပတေး", "သောကြာ", "စနေ"];
  const d = new Date(`${dateStr}T00:00:00`);
  return days[d.getDay()];
};

const generateKwayPermutations = (digitsString) => {
  const uniqueDigits = Array.from(new Set(String(digitsString || '').split(''))).filter(d => /\d/.test(d)).sort();
  const permutations = new Set();
  if (uniqueDigits.length < 2) return [];

  for (let i = 0; i < uniqueDigits.length; i++) {
    for (let j = 0; j < uniqueDigits.length; j++) {
      if (i !== j) {
        permutations.add(`${uniqueDigits[i]}${uniqueDigits[j]}`);
      }
    }
  }
  return Array.from(permutations);
};

const generateBrakeNumbers = (brakeDigit) => {
  const targetDigit = parseInt(brakeDigit, 10);
  const brakeCombinations = {
    0: ["00", "19", "28", "37", "46", "55", "64", "73", "82", "91"],
    1: ["01", "10", "29", "38", "47", "56", "65", "74", "83", "92"],
    2: ["02", "11", "20", "39", "48", "57", "66", "75", "84", "93"],
    3: ["03", "12", "21", "30", "49", "58", "67", "76", "85", "94"],
    4: ["04", "13", "22", "31", "40", "59", "68", "77", "86", "95"],
    5: ["05", "14", "23", "32", "41", "50", "69", "78", "87", "96"],
    6: ["06", "15", "24", "33", "42", "51", "60", "79", "88", "97"],
    7: ["07", "16", "25", "34", "43", "52", "61", "70", "89", "98"],
    8: ["08", "17", "26", "35", "44", "53", "62", "71", "80", "99"],
    9: ["09", "18", "27", "36", "45", "54", "63", "72", "81", "90"]
  };
  return (targetDigit >= 0 && targetDigit <= 9) ? brakeCombinations[targetDigit] : [];
};

const playSuccessSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const audioContext = new AudioCtx();
    const now = audioContext.currentTime;

    const osc1 = audioContext.createOscillator();
    const osc2 = audioContext.createOscillator();
    const gain1 = audioContext.createGain();
    const gain2 = audioContext.createGain();

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(audioContext.destination);
    gain2.connect(audioContext.destination);

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(900, now);
    osc1.frequency.setValueAtTime(850, now + 0.1);
    osc1.frequency.setValueAtTime(950, now + 0.2);
    osc1.frequency.setValueAtTime(900, now + 0.3);

    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.linearRampToValueAtTime(0.2, now + 0.2);
    gain1.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(400, now + 0.05);
    osc2.frequency.setValueAtTime(380, now + 0.15);
    osc2.frequency.setValueAtTime(420, now + 0.25);
    osc2.frequency.setValueAtTime(400, now + 0.35);

    gain2.gain.setValueAtTime(0.2, now + 0.05);
    gain2.gain.linearRampToValueAtTime(0.1, now + 0.25);
    gain2.gain.linearRampToValueAtTime(0.01, now + 0.45);

    osc1.start(now);
    osc2.start(now + 0.05);
    osc1.stop(now + 0.4);
    osc2.stop(now + 0.45);
  } catch (error) {
    console.log("Audio error:", error);
  }
};

// Inline SVG Icons
const ChevronLeft = ({ size = 20, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m15 18-6-6 6-6"/></svg>;
const ChevronRight = ({ size = 20, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"/></svg>;
const Plus = ({ size = 28, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 5v14M5 12h14"/></svg>;
const Copy = ({ size = 16, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>;
const Edit = ({ size = 18, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>;
const Trash2 = ({ size = 18, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>;
const CalendarDays = ({ size = 16, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>;
const BarChart3 = ({ size = 18, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>;
const X = ({ size = 24, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
const User = ({ size = 18, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>;
const ArrowLeft = ({ size = 20, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>;
const Loader2 = ({ size = 48, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>;
const Users = ({ size = 18, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const Settings = ({ size = 18, className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.39a2 2 0 0 0 .73 2.73l.15.08a2 2 0 0 1 1 1.73v.5a2 2 0 0 1-1 1.73l-.15.08a2 2 0 0 0-.73 2.73l.22.39a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2-2l.43-.25a2 2 0 0 1 1-1.73v-.18a2 2 0 0 0 2-2v-.44a2 2 0 0 0-2-2v-.18a2 2 0 0 1-1-1.73l-.43-.25a2 2 0 0 1-2-2l-.15.08a2 2 0 0 0-.73-2.73l.22-.39a2 2 0 0 0 2.73-.73l.15.08a2 2 0 0 1 2-2z"/><circle cx="12" cy="12" r="3"/></svg>;

const LoadingSpinner = ({ setIsLoading, db, dataIdentifier }) => {
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 4;
      if (currentProgress > 100) currentProgress = 100;
      setProgress(currentProgress);

      if (currentProgress >= 100 && (!db || dataIdentifier)) {
        clearInterval(interval);
        setTimeout(() => setIsLoading(false), 300);
      }
    }, 90);
    return () => clearInterval(interval);
  }, [db, dataIdentifier, setIsLoading]);

  const rotation = (progress * 3.6) - 90;
  const circleStyle = {
    borderTopColor: '#3b82f6',
    borderRightColor: progress > 25 ? '#3b82f6' : 'transparent',
    borderBottomColor: progress > 50 ? '#3b82f6' : 'transparent',
    borderLeftColor: progress > 75 ? '#3b82f6' : 'transparent',
    transform: `rotate(${rotation}deg)`,
    transition: 'all 0.25s ease-out'
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center mb-8">
        <div className="relative w-44 h-44">
          <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
          <div className="absolute inset-0 rounded-full border-8 border-transparent" style={circleStyle}></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold text-blue-600">{Math.round(progress)}%</div>
            <div className="text-sm text-gray-600">ပြင်ဆင်ပြီး</div>
          </div>
        </div>
      </div>
      <div className="text-center text-sm text-gray-700 bg-amber-100 px-5 py-2 rounded-xl">
        ဒေတာများ စစ်ဆေးနေသည်...
      </div>
    </div>
  );
};

const App = () => {
  const [db, setDb] = React.useState(null);
  const [auth, setAuth] = React.useState(null);
  const [userId, setUserId] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const [dataIdentifier, setDataIdentifier] = React.useState(() => localStorage.getItem('user_data_identifier') || '');
  const [dataIdentifierInput, setDataIdentifierInput] = React.useState(dataIdentifier);
  const [idErrorMessage, setIdErrorMessage] = React.useState('');
  const [showDataIdentifierModal, setShowDataIdentifierModal] = React.useState(false);

  const [commissionRate, setCommissionRate] = React.useState(() => {
    const savedRate = localStorage.getItem('commission_rate');
    return savedRate ? parseFloat(savedRate) : 0.15;
  });
  const [commissionRateInput, setCommissionRateInput] = React.useState(commissionRate * 100);
  const [showSettingsModal, setShowSettingsModal] = React.useState(false);

  const [currentDate, setCurrentDate] = React.useState(formatDate(new Date()));
  const [morningResult, setMorningResult] = React.useState('');
  const [eveningResult, setEveningResult] = React.useState('');
  const [localMorningResultInput, setLocalMorningResultInput] = React.useState('');
  const [localEveningResultInput, setLocalEveningResultInput] = React.useState('');

  const [morningTotalSales, setMorningTotalSales] = React.useState(0);
  const [eveningTotalSales, setEveningTotalSales] = React.useState(0);
  const [morningTotalPayout, setMorningTotalPayout] = React.useState(0);
  const [eveningTotalPayout, setEveningTotalPayout] = React.useState(0);
  const [morningTotalWinningBetAmountHome, setMorningTotalWinningBetAmountHome] = React.useState(0);
  const [eveningTotalWinningBetAmountHome, setEveningTotalWinningBetAmountHome] = React.useState(0);

  const [entries, setEntries] = React.useState([]);
  const [selectedEntryType, setSelectedEntryType] = React.useState('morning');
  const [inputEntry, setInputEntry] = React.useState('');
  const [customerNameInput, setCustomerNameInput] = React.useState('');
  const [editingEntryId, setEditingEntryId] = React.useState(null);

  const [errorMessage, setErrorMessage] = React.useState('');
  const [showErrorModal, setShowErrorModal] = React.useState(false);
  const [errorDetails, setErrorDetails] = React.useState([]);
  const [showCustomerEntries, setShowCustomerEntries] = React.useState(false);
  const [selectedCustomerForDetail, setSelectedCustomerForDetail] = React.useState('');
  const [showOverallSummary, setShowOverallSummary] = React.useState(false);
  const [showDailySummaryModal, setShowDailySummaryModal] = React.useState(false);
  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = React.useState(false);
  const [entryToDeleteId, setEntryToDeleteId] = React.useState(null);
  const [showCopyConfirmation, setShowCopyConfirmation] = React.useState(false);

  const [currentMonth, setCurrentMonth] = React.useState(formatMonthYear(new Date()));
  const [monthlySummary, setMonthlySummary] = React.useState(null);
  const [showMonthlySummaryModal, setShowMonthlySummaryModal] = React.useState(false);
  const [isMonthlySummaryLoading, setIsMonthlySummaryLoading] = React.useState(false);

  const [perCustomerMonthlySummary, setPerCustomerMonthlySummary] = React.useState(null);
  const [showPerCustomerMonthlySummaryModal, setShowPerCustomerMonthlySummaryModal] = React.useState(false);
  const [isPerCustomerMonthlySummaryLoading, setIsPerCustomerMonthlySummaryLoading] = React.useState(false);

  const [showManageCustomersModal, setShowManageCustomersModal] = React.useState(false);
  const [customers, setCustomers] = React.useState([]);
  const [newCustomerName, setNewCustomerName] = React.useState('');
  const [editingCustomerId, setEditingCustomerId] = React.useState(null);
  const [confirmDeleteCustomerModal, setConfirmDeleteCustomerModal] = React.useState(false);
  const [customerToDeleteId, setCustomerToDeleteId] = React.useState(null);

  const [currentPage, setCurrentPage] = React.useState('home');
  const [showKaTheeModal, setShowKaTheeModal] = React.useState(false);
  const [selectedKaTheeNumbers, setSelectedKaTheeNumbers] = React.useState([]);

  const inputRef = React.useRef(null);
  const fixedInputAreaRef = React.useRef(null);
  const [fixedInputAreaHeight, setFixedInputAreaHeight] = React.useState(0);

  React.useEffect(() => {
    if (fixedInputAreaRef.current) setFixedInputAreaHeight(fixedInputAreaRef.current.offsetHeight);
  }, [currentPage]);

  React.useEffect(() => {
    const firebaseConfig = typeof window.__firebase_config !== 'undefined' ? window.__firebase_config : {};
    const initialAuthToken = typeof window.__initial_auth_token !== 'undefined' ? window.__initial_auth_token : '';

    if (!firebaseConfig || Object.keys(firebaseConfig).length === 0) {
      setIsLoading(false);
      return;
    }

    const app = window.firebase.initializeApp(firebaseConfig);
    const database = window.firebase.initializeFirestore
      ? window.firebase.initializeFirestore(app, { experimentalForceLongPolling: true })
      : window.firebase.getFirestore(app);
    const authInstance = window.firebase.getAuth(app);
    setDb(database);
    setAuth(authInstance);

    const unsubscribeAuth = window.firebase.onAuthStateChanged(authInstance, async (user) => {
      if (user) {
        setUserId(user.uid);
      } else {
        try {
          if (initialAuthToken) await window.firebase.signInWithCustomToken(authInstance, initialAuthToken);
          else await window.firebase.signInAnonymously(authInstance);
        } catch (error) {
          console.error("Firebase Auth Error:", error);
          setErrorMessage("Authentication failed.");
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  React.useEffect(() => {
    if (dataIdentifier) localStorage.setItem('user_data_identifier', dataIdentifier);
    else localStorage.removeItem('user_data_identifier');
  }, [dataIdentifier]);

  React.useEffect(() => {
    localStorage.setItem('commission_rate', String(commissionRate));
  }, [commissionRate]);

  React.useEffect(() => {
    if (!db || !dataIdentifier) return;
    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    const basePath = `artifacts/${appId}/data_by_identifier/${dataIdentifier}`;
    const entriesCollectionRef = window.firebase.collection(db, `${basePath}/entries`);
    const dailyResultDocRef = window.firebase.doc(db, `${basePath}/dailyResults`, currentDate);
    const customersCollectionRef = window.firebase.collection(db, `${basePath}/customers`);

    const qEntries = window.firebase.query(
      entriesCollectionRef,
      window.firebase.where('date', '==', String(currentDate).trim())
    );

    const unsubscribeEntries = window.firebase.onSnapshot(
      qEntries,
      (snapshot) => {
        setErrorMessage('');
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        fetched.sort((a, b) => {
          const aT = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt || 0).getTime();
          const bT = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt || 0).getTime();
          return aT - bT;
        });
        setEntries(fetched);
      },
      (err) => {
        console.error("Entries listener error:", err);
        setErrorMessage(`Firestore Error: ${err?.message || 'စာရင်းများ ဖတ်မရပါ'}`);
      }
    );

    const unsubscribeResults = window.firebase.onSnapshot(
      dailyResultDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          const m = d.morningResult ? norm2D(d.morningResult) : '';
          const e = d.eveningResult ? norm2D(d.eveningResult) : '';
          setMorningResult(m);
          setEveningResult(e);
          setLocalMorningResultInput(m);
          setLocalEveningResultInput(e);
        } else {
          setMorningResult('');
          setEveningResult('');
          setLocalMorningResultInput('');
          setLocalEveningResultInput('');
        }
      },
      (err) => console.error("Results listener error:", err)
    );

    const unsubscribeCustomers = window.firebase.onSnapshot(
      window.firebase.query(customersCollectionRef),
      (snapshot) => {
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setCustomers(fetched.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))));
      },
      (err) => console.error("Customers listener error:", err)
    );

    return () => {
      unsubscribeEntries();
      unsubscribeResults();
      unsubscribeCustomers();
    };
  }, [db, dataIdentifier, currentDate]);

  const calculateTotalAmount = React.useCallback((parsedEntries) => {
    if (!Array.isArray(parsedEntries)) return 0;
    return parsedEntries.reduce((sum, entry) => sum + (Number(entry?.amount) || 0), 0);
  }, []);

  React.useEffect(() => {
    const m = computeEntryTotals(
      entries.filter(e => String(e.type).trim() === 'morning'),
      () => morningResult,
      commissionRate,
      true
    );
    const e = computeEntryTotals(
      entries.filter(e => String(e.type).trim() === 'evening'),
      () => eveningResult,
      commissionRate,
      true
    );

    setMorningTotalSales(m.totalSales);
    setMorningTotalWinningBetAmountHome(m.totalWinningBetAmount);
    setMorningTotalPayout(m.totalPayout);

    setEveningTotalSales(e.totalSales);
    setEveningTotalWinningBetAmountHome(e.totalWinningBetAmount);
    setEveningTotalPayout(e.totalPayout);
  }, [entries, morningResult, eveningResult, commissionRate]);

  const calculateCustomerDailySummaries = React.useCallback((list, mRes, eRes, entryType) => {
    const grouped = {};
    const winRes = entryType === 'morning' ? mRes : eRes;

    list.forEach(entry => {
      if (String(entry.type).trim() !== entryType) return;
      const name = String(entry.customerName || '').trim() || 'Unknown';
      if (!grouped[name]) {
        grouped[name] = { totalSales: 0, totalPayout: 0, totalCommission: 0, netProfitLoss: 0, entries: [], winningNumber: null, winningBetAmount: 0 };
      }
      grouped[name].entries.push(entry);
    });

    Object.keys(grouped).forEach(name => {
      const totals = computeEntryTotals(grouped[name].entries, () => winRes, commissionRate, true);
      grouped[name].totalSales = totals.totalSales;
      grouped[name].totalPayout = totals.totalPayout;
      grouped[name].totalCommission = totals.commission;
      grouped[name].netProfitLoss = totals.profitLoss;
      grouped[name].winningBetAmount = totals.totalWinningBetAmount;
      grouped[name].winningNumber = totals.totalWinningBetAmount > 0 && winRes ? norm2D(winRes) : null;
    });
    return grouped;
  }, [commissionRate]);

  const customerDailySummaries = calculateCustomerDailySummaries(entries, morningResult, eveningResult, selectedEntryType);

  const getOverallNumbersSummary = React.useCallback(() => {
    const summaryMap = {};
    entries.filter(e => String(e.type).trim() === selectedEntryType).forEach(entry => {
      const map = sumEntryMap(entry.parsedEntries);
      Object.entries(map).forEach(([num, amt]) => {
        summaryMap[num] = (summaryMap[num] || 0) + amt;
      });
    });

    const summaryArray = [];
    for (let i = 0; i <= 99; i++) {
      const formattedNumber = String(i).padStart(2, '0');
      if (summaryMap[formattedNumber] > 0) summaryArray.push(`${formattedNumber} = ${summaryMap[formattedNumber]}`);
    }
    const totalOverallAmount = Object.values(summaryMap).reduce((a, b) => a + b, 0);
    return { summaryArray, totalOverallAmount, uniqueNumbersCount: summaryArray.length, summary: summaryMap };
  }, [entries, selectedEntryType]);

  const { summaryArray, totalOverallAmount, uniqueNumbersCount, summary } = getOverallNumbersSummary();

  const dailySummary = React.useMemo(
    () => computeEntryTotals(
      entries,
      (entry) => String(entry.type).trim() === 'morning' ? morningResult : eveningResult,
      commissionRate,
      true
    ),
    [entries, morningResult, eveningResult, commissionRate]
  );

  const parseEntryInput = (input) => {
    const parsed = [];
    const errors = [];
    const lines = input.split('\n').map(l => l.trim()).filter(Boolean);

    let currentReverseAmount = null;
    let currentEqualsMainAmount = null;
    let currentEqualsReverseAmount = null;
    let lastEqualsAmount = null;

    const pushNum = (num, amt) => {
      const n = norm2D(num);
      const val = Number(amt);
      if (/^\d{2}$/.test(n) && !isNaN(val) && val > 0) parsed.push({ number: n, amount: val });
    };

    lines.forEach((line, lineIndex) => {
      const cleanLine = line.replace(/\s+/g, '');
      let match;

      if ((match = cleanLine.match(/^(\d{2,})ထိပ်(\d+)$/))) {
        currentReverseAmount = currentEqualsMainAmount = currentEqualsReverseAmount = lastEqualsAmount = null;
        const amt = parseInt(match[2], 10);
        for (const d of match[1]) for (let j = 0; j < 10; j++) pushNum(`${d}${j}`, amt);
        return;
      }
      if ((match = cleanLine.match(/^(\d{2,})ပိတ်(\d+)$/))) {
        currentReverseAmount = currentEqualsMainAmount = currentEqualsReverseAmount = lastEqualsAmount = null;
        const amt = parseInt(match[2], 10);
        for (const d of match[1]) for (let j = 0; j < 10; j++) pushNum(`${j}${d}`, amt);
        return;
      }
      if ((match = cleanLine.match(/^(\d{2})[Rr](\d+)$/))) {
        const num = match[1];
        const amt = parseInt(match[2], 10);
        currentReverseAmount = amt;
        currentEqualsMainAmount = currentEqualsReverseAmount = lastEqualsAmount = null;
        pushNum(num, amt);
        pushNum(num[1] + num[0], amt);
        return;
      }
      if ((match = cleanLine.match(/^(\d{2})=(\d+)[Rr](\d+)$/))) {
        const num = match[1];
        const mainAmt = parseInt(match[2], 10);
        const revAmt = parseInt(match[3], 10);
        currentReverseAmount = null;
        currentEqualsMainAmount = mainAmt;
        currentEqualsReverseAmount = revAmt;
        lastEqualsAmount = mainAmt;
        pushNum(num, mainAmt);
        pushNum(num[1] + num[0], revAmt);
        return;
      }
      if ((match = cleanLine.match(/^(\d+)ကို(\d+)ကပ်[Rr](\d+)$/))) {
        currentReverseAmount = currentEqualsMainAmount = currentEqualsReverseAmount = lastEqualsAmount = null;
        const amt = parseInt(match[3], 10);
        const set = new Set();
        for (const d1 of match[1]) for (const d2 of match[2]) { set.add(`${d1}${d2}`); set.add(`${d2}${d1}`); }
        set.forEach(n => pushNum(n, amt));
        return;
      }
      if (/^\d{2}$/.test(cleanLine)) {
        if (currentReverseAmount !== null) { pushNum(cleanLine, currentReverseAmount); pushNum(cleanLine[1] + cleanLine[0], currentReverseAmount); return; }
        if (currentEqualsMainAmount !== null && currentEqualsReverseAmount !== null) { pushNum(cleanLine, currentEqualsMainAmount); pushNum(cleanLine[1] + cleanLine[0], currentEqualsReverseAmount); return; }
        if (lastEqualsAmount !== null) { pushNum(cleanLine, lastEqualsAmount); return; }
      }

      currentReverseAmount = currentEqualsMainAmount = currentEqualsReverseAmount = null;

      if ((match = cleanLine.match(/^အပူး(\d+)$/))) {
        lastEqualsAmount = null;
        const amt = parseInt(match[1], 10);
        for (let i = 0; i <= 9; i++) pushNum(`${i}${i}`, amt);
      } else if ((match = cleanLine.match(/^ညီကို(\d+)$/))) {
        lastEqualsAmount = null;
        const amt = parseInt(match[1], 10);
        const set = new Set();
        for (let i = 0; i < 10; i++) { const next = (i + 1) % 10; set.add(`${i}${next}`); set.add(`${next}${i}`); }
        set.forEach(n => pushNum(n, amt));
      } else if ((match = cleanLine.match(/^ပါဝါ(\d+)$/))) {
        lastEqualsAmount = null;
        const amt = parseInt(match[1], 10);
        ['05', '50', '16', '61', '27', '72', '38', '83', '49', '94'].forEach(n => pushNum(n, amt));
      } else if ((match = cleanLine.match(/^နက္ခတ်(\d+)$/))) {
        lastEqualsAmount = null;
        const amt = parseInt(match[1], 10);
        ['18', '81', '24', '42', '35', '53', '69', '96', '07', '70'].forEach(n => pushNum(n, amt));
      } else if ((match = cleanLine.match(/^(\d{2})=(\d+)$/))) {
        const amt = parseInt(match[2], 10);
        pushNum(match[1], amt);
        lastEqualsAmount = amt;
      } else if ((match = cleanLine.match(/^(\d{2}(?:[./#]\d{2})+)([Rr=])(\d+)$/))) {
        const sep = match[1].includes('.') ? '.' : match[1].includes('/') ? '/' : '#';
        const nums = match[1].split(sep);
        const op = match[2].toLowerCase();
        const amt = parseInt(match[3], 10);
        nums.forEach(n => { pushNum(n, amt); if (op === 'r') pushNum(n[1] + n[0], amt); });
        lastEqualsAmount = op === '=' ? amt : null;
      } else if ((match = cleanLine.match(/^(\d+)ခွေ(\d+)$/))) {
        lastEqualsAmount = null;
        const perms = generateKwayPermutations(match[1]);
        const amt = parseInt(match[2], 10);
        if (!perms.length) errors.push({ originalLine: line, message: `'${match[1]}' မှ ဂဏန်းတွဲများ ထုတ်၍ မရပါ။`, lineNumber: lineIndex + 1 });
        else perms.forEach(n => pushNum(n, amt));
      } else if ((match = cleanLine.match(/^(\d+)(ခွေပူး|ခွေအပူး)(\d+)$/))) {
        lastEqualsAmount = null;
        const amt = parseInt(match[3], 10);
        const set = new Set(generateKwayPermutations(match[1]));
        Array.from(new Set(match[1].split(''))).forEach(d => set.add(`${d}${d}`));
        set.forEach(n => pushNum(n, amt));
      } else if ((match = cleanLine.match(/^(\d)(ထိပ်|ပိတ်)(\d+)$/))) {
        lastEqualsAmount = null;
        const amt = parseInt(match[3], 10);
        for (let i = 0; i < 10; i++) pushNum(match[2] === 'ထိပ်' ? `${match[1]}${i}` : `${i}${match[1]}`, amt);
      } else if ((match = cleanLine.match(/^(\d)(ပါ|ပါတ်)(\d+)$/))) {
        lastEqualsAmount = null;
        const amt = parseInt(match[3], 10);
        for (let i = 0; i < 100; i++) { const n = String(i).padStart(2, '0'); if (n.includes(match[1])) pushNum(n, amt); }
      } else if ((match = cleanLine.match(/^(\d)ဘရိတ်(\d+)$/))) {
        lastEqualsAmount = null;
        const brakeDigit = parseInt(match[1], 10);
        const amt = parseInt(match[2], 10);
        const baseNums = generateBrakeNumbers(brakeDigit);
        const uniqueBrake = new Set(baseNums);
        baseNums.forEach(n => uniqueBrake.add(n[1] + n[0]));
        uniqueBrake.forEach(n => pushNum(n, amt));
      } else {
        lastEqualsAmount = null;
        errors.push({ originalLine: line, message: "မမှန်ကန်သော ထိုးကြေးပုံစံ။", lineNumber: lineIndex + 1 });
      }
    });

    return { parsed, errors };
  };

  const addEntry = async () => {
    if (!db || !dataIdentifier) { setErrorMessage("User ID မရှိသေးပါ။"); return; }
    setErrorMessage('');
    setErrorDetails([]);
    setShowErrorModal(false);

    if (!customerNameInput.trim()) { setErrorMessage("ထိုးသူအမည်ထည့်ရန် လိုအပ်ပါသည်။"); return; }
    if (!inputEntry.trim()) { setErrorMessage("ထိုးကြေးထည့်ရန် လိုအပ်ပါသည်။"); return; }

    const { parsed, errors } = parseEntryInput(inputEntry);
    if (errors.length > 0) { setErrorDetails(errors); setShowErrorModal(true); return; }
    if (parsed.length === 0) { setErrorMessage("မှန်ကန်သော ထိုးကြေးပုံစံကို ရှာမတွေ့ပါ။"); return; }

    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    const entriesCol = window.firebase.collection(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/entries`);

    try {
      if (editingEntryId) {
        await window.firebase.updateDoc(window.firebase.doc(entriesCol, editingEntryId), {
          customerName: customerNameInput.trim(),
          originalInput: inputEntry.trim(),
          parsedEntries: parsed,
          updatedAt: new Date()
        });
        setEditingEntryId(null);
        setErrorMessage("စာရင်းကို ပြင်ဆင်ပြီးပါပြီ။");
      } else {
        await window.firebase.addDoc(entriesCol, {
          date: currentDate,
          type: selectedEntryType,
          customerName: customerNameInput.trim(),
          originalInput: inputEntry.trim(),
          parsedEntries: parsed,
          createdAt: new Date()
        });
        setErrorMessage("စာရင်းကို အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ။");
      }
      playSuccessSound();
      setInputEntry('');
      setCustomerNameInput('');
      setTimeout(() => setErrorMessage(''), 3000);
    } catch (e) {
      console.error("Error saving entry:", e);
      setErrorMessage("စာရင်းသိမ်းဆည်းရာတွင် အမှားအယွင်းရှိခဲ့ပါသည်။");
    }
  };

  const updateResult = async (type, value) => {
    if (!db || !dataIdentifier) return;
    const clean = value.trim() ? norm2D(value) : '';
    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    const dailyResultDocRef = window.firebase.doc(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/dailyResults`, currentDate);
    await window.firebase.setDoc(dailyResultDocRef, {
      [type === 'morning' ? 'morningResult' : 'eveningResult']: clean,
      updatedAt: new Date()
    }, { merge: true });
    if (type === 'morning') { setMorningResult(clean); setLocalMorningResultInput(clean); }
    else { setEveningResult(clean); setLocalEveningResultInput(clean); }
  };

  const handleDateChange = (days) => {
    const d = new Date(`${currentDate}T00:00:00`);
    d.setDate(d.getDate() + days);
    setCurrentDate(formatDate(d));
  };

  const executeDeleteEntry = async () => {
    if (!db || !dataIdentifier || !entryToDeleteId) return;
    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    await window.firebase.deleteDoc(window.firebase.doc(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/entries`, entryToDeleteId));
    setShowConfirmDeleteModal(false);
    setEntryToDeleteId(null);
  };

  const handleEditEntry = (entry) => {
    setEditingEntryId(entry.id);
    setCustomerNameInput(entry.customerName);
    setInputEntry(entry.originalInput);
    setShowCustomerEntries(false);
    if (inputRef.current) inputRef.current.focus();
  };

  const calculateMonthlySummaryData = React.useCallback((fetchedEntries, fetchedResults) => {
    return computeEntryTotals(
      fetchedEntries,
      (entry) => {
        const dailyResult = fetchedResults?.[entry.date];
        if (!dailyResult) return '';
        return String(entry.type).trim() === 'morning' ? dailyResult.morningResult : dailyResult.eveningResult;
      },
      commissionRate,
      true
    );
  }, [commissionRate]);

  React.useEffect(() => {
    if (!db || !dataIdentifier || !showMonthlySummaryModal) { setMonthlySummary(null); return; }
    setIsMonthlySummaryLoading(true);
    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    const [year, month] = currentMonth.split('-').map(Number);
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0);

    (async () => {
      try {
        const entriesCollectionRef = window.firebase.collection(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/entries`);
        const q = window.firebase.query(entriesCollectionRef, window.firebase.where('date', '>=', formatDate(startOfMonth)), window.firebase.where('date', '<=', formatDate(endOfMonth)));
        const snap = await window.firebase.getDocs(q);
        const fetchedEntries = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const uniqueDates = [...new Set(fetchedEntries.map(e => e.date))];
        const fetchedResults = {};
        for (const d of uniqueDates) {
          const rSnap = await window.firebase.getDoc(window.firebase.doc(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/dailyResults`, d));
          if (rSnap.exists()) fetchedResults[d] = rSnap.data();
        }
        setMonthlySummary(calculateMonthlySummaryData(fetchedEntries, fetchedResults));
      } finally {
        setIsMonthlySummaryLoading(false);
      }
    })();
  }, [db, dataIdentifier, currentMonth, showMonthlySummaryModal, calculateMonthlySummaryData]);

  // Per-customer monthly summary: customer side (payout - sales), NO commission
  const calculatePerCustomerMonthlySummaryData = React.useCallback((fetchedEntries, fetchedResults) => {
    const byCustomer = {};
    (fetchedEntries || []).forEach((entry) => {
      const name = String(entry?.customerName || '').trim() || 'Unknown';
      if (!byCustomer[name]) byCustomer[name] = [];
      byCustomer[name].push(entry);
    });

    return Object.entries(byCustomer)
      .map(([customerName, customerEntries]) => {
        const totals = computeEntryTotals(
          customerEntries,
          (entry) => {
            const dailyResult = fetchedResults?.[entry.date];
            if (!dailyResult) return '';
            return String(entry.type).trim() === 'morning' ? dailyResult.morningResult : dailyResult.eveningResult;
          },
          0,
          false
        );
        const customerProfitLoss = totals.totalPayout - totals.totalSales;
        return {
          customerName,
          totalSales: totals.totalSales,
          totalWinningBetAmount: totals.totalWinningBetAmount,
          totalPayout: totals.totalPayout,
          profitLoss: customerProfitLoss,
        };
      })
      .sort((a, b) => b.totalSales - a.totalSales);
  }, []);

  React.useEffect(() => {
    if (!db || !dataIdentifier || !showPerCustomerMonthlySummaryModal) { setPerCustomerMonthlySummary(null); return; }
    setIsPerCustomerMonthlySummaryLoading(true);
    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    const [year, month] = currentMonth.split('-').map(Number);
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0);

    (async () => {
      try {
        const entriesCollectionRef = window.firebase.collection(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/entries`);
        const q = window.firebase.query(entriesCollectionRef, window.firebase.where('date', '>=', formatDate(startOfMonth)), window.firebase.where('date', '<=', formatDate(endOfMonth)));
        const snap = await window.firebase.getDocs(q);
        const fetchedEntries = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const uniqueDates = [...new Set(fetchedEntries.map(e => e.date))];
        const fetchedResults = {};
        for (const d of uniqueDates) {
          const rSnap = await window.firebase.getDoc(window.firebase.doc(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/dailyResults`, d));
          if (rSnap.exists()) fetchedResults[d] = rSnap.data();
        }
        setPerCustomerMonthlySummary(calculatePerCustomerMonthlySummaryData(fetchedEntries, fetchedResults));
      } finally {
        setIsPerCustomerMonthlySummaryLoading(false);
      }
    })();
  }, [db, dataIdentifier, currentMonth, showPerCustomerMonthlySummaryModal, calculatePerCustomerMonthlySummaryData]);

  const handleAddOrUpdateCustomer = async () => {
    if (!db || !dataIdentifier || !newCustomerName.trim()) return;
    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    const customersCollectionRef = window.firebase.collection(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/customers`);
    if (editingCustomerId) await window.firebase.updateDoc(window.firebase.doc(customersCollectionRef, editingCustomerId), { name: newCustomerName.trim() });
    else await window.firebase.addDoc(customersCollectionRef, { name: newCustomerName.trim(), createdAt: new Date() });
    setNewCustomerName('');
    setEditingCustomerId(null);
  };

  const executeDeleteCustomer = async () => {
    if (!db || !dataIdentifier || !customerToDeleteId) return;
    const appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';
    const customersCollectionRef = window.firebase.collection(db, `artifacts/${appId}/data_by_identifier/${dataIdentifier}/customers`);
    await window.firebase.deleteDoc(window.firebase.doc(customersCollectionRef, customerToDeleteId));
    setConfirmDeleteCustomerModal(false);
    setCustomerToDeleteId(null);
  };

  const handleSaveDataIdentifier = () => {
    if (!dataIdentifierInput.trim()) { setIdErrorMessage("User ID သို့မဟုတ် Nickname ထည့်သွင်းပါ။"); return; }
    setDataIdentifier(dataIdentifierInput.trim());
    setIdErrorMessage('');
    setShowDataIdentifierModal(false);
  };

  const handleSaveCommissionRate = () => {
    const newRate = parseFloat(commissionRateInput);
    if (isNaN(newRate) || newRate < 0 || newRate > 100) return;
    setCommissionRate(newRate / 100);
    setShowSettingsModal(false);
  };

  const copyToClipboard = (text) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        setShowCopyConfirmation(true);
        setTimeout(() => setShowCopyConfirmation(false), 2000);
      });
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      setShowCopyConfirmation(true);
      setTimeout(() => setShowCopyConfirmation(false), 2000);
      document.body.removeChild(textArea);
    }
  };

  const handleKaTheeToggle = (number) => {
    setSelectedKaTheeNumbers(prev => prev.includes(number) ? prev.filter(n => n !== number) : [...prev, number]);
  };

  const handleCopyKaThee = (listType) => {
    const currentResult = selectedEntryType === 'morning' ? morningResult : eveningResult;
    const winningBetAmount = currentResult ? (summary[currentResult] || 0) : 0;
    const totalPayout = currentResult ? (winningBetAmount / 100) * PAYOUT_RATE_PER_100 : 0;

    const nums = listType === 'kaThee'
      ? selectedKaTheeNumbers
      : Array.from({ length: 100 }, (_, i) => String(i).padStart(2, '0')).filter(n => !selectedKaTheeNumbers.includes(n) && (summary[n] || 0) > 0);

    const sorted = nums.map(num => ({ number: num, amount: summary[num] || 0 })).sort((a, b) => (b.amount - a.amount) || a.number.localeCompare(b.number));
    const totalAmount = sorted.reduce((t, i) => t + i.amount, 0);
    const profitLoss = totalAmount - totalPayout;
    const profitLossText = profitLoss >= 0 ? `အမြတ်=${profitLoss.toLocaleString()}` : `အရှုံး=${Math.abs(profitLoss).toLocaleString()}`;

    const textToCopy = [
      ...sorted.map(i => `${i.number} = ${i.amount}`),
      '--------------------',
      `ပေါက်=${winningBetAmount.toLocaleString()}`,
      `သင် မြတ်ပါတယ်👉${totalPayout.toLocaleString()}`,
      `Total=${totalAmount.toLocaleString()}`,
      `အမြတ်/အရှုံး=${profitLossText}`
    ].join('\n');

    copyToClipboard(textToCopy);
    setShowKaTheeModal(false);
  };

  React.useEffect(() => {
    if (showKaTheeModal) setSelectedKaTheeNumbers(Object.keys(summary).filter(num => summary[num] > 0));
  }, [showKaTheeModal, summary]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex flex-col items-center justify-center font-inter text-gray-800 px-4">
        <div className="w-full max-w-md mb-8">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-amber-800 mb-2">ဂဏန်းထိုးစာရင်း</h1>
            <p className="text-gray-600">ဒေတာများ ပြင်ဆင်နေပါသည်...</p>
          </div>
          <LoadingSpinner setIsLoading={setIsLoading} db={db} dataIdentifier={dataIdentifier} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-inter text-gray-800 pb-20">
      <div className="p-4 bg-white shadow-md rounded-b-lg mb-4">
        <div className="flex justify-between items-center mb-3">
          {currentPage === 'entries' ? (
            <button onClick={() => setCurrentPage('home')} className="p-2 bg-gray-200 text-gray-700 rounded-full shadow-md"><ArrowLeft size={20} /></button>
          ) : (<div className="w-10"></div>)}

          {currentPage === 'home' && (
            <>
              <button onClick={() => handleDateChange(-1)} className="p-2 bg-blue-500 text-white rounded-full shadow-md"><ChevronLeft size={20} /></button>
              <div className="relative">
                <button onClick={() => setShowDatePicker(!showDatePicker)} className="text-base font-semibold text-blue-700 py-1 px-3 rounded-md bg-blue-50">
                  {getMyanmarDayName(currentDate)}, {currentDate} <CalendarDays size={16} className="inline-block ml-1" />
                </button>
                {showDatePicker && (
                  <input type="date" value={currentDate} onChange={(e) => { setCurrentDate(e.target.value); setShowDatePicker(false); }} className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-2 border border-gray-300 rounded-md shadow-lg z-10" />
                )}
              </div>
              <button onClick={() => handleDateChange(1)} className="p-2 bg-blue-500 text-white rounded-full shadow-md"><ChevronRight size={20} /></button>
            </>
          )}

          {currentPage === 'entries' && (
            <div className="flex-1 flex justify-end items-center space-x-2">
              {selectedEntryType === 'morning' ? (
                <>
                  <span className="text-sm font-bold text-blue-700 mr-2">Total = {morningTotalSales.toLocaleString()}</span>
                  <label htmlFor="morningResultInput" className="text-sm font-medium text-gray-700">မနက်:</label>
                  <input id="morningResultInput" type="text" value={localMorningResultInput} onChange={(e) => setLocalMorningResultInput(e.target.value)} onBlur={(e) => updateResult('morning', e.target.value)} className="w-16 p-1 border border-gray-300 rounded-md text-center text-sm" placeholder="00" maxLength="2" />
                </>
              ) : (
                <>
                  <span className="text-sm font-bold text-green-700 mr-2">Total = {eveningTotalSales.toLocaleString()}</span>
                  <label htmlFor="eveningResultInput" className="text-sm font-medium text-gray-700">ညနေ:</label>
                  <input id="eveningResultInput" type="text" value={localEveningResultInput} onChange={(e) => setLocalEveningResultInput(e.target.value)} onBlur={(e) => updateResult('evening', e.target.value)} className="w-16 p-1 border border-gray-300 rounded-md text-center text-sm" placeholder="00" maxLength="2" />
                </>
              )}
              <button onClick={() => setShowOverallSummary(true)} className="p-2 bg-red-600 text-white rounded-full shadow-lg"><BarChart3 size={20} /></button>
            </div>
          )}
        </div>

        {currentPage === 'home' && (
          <div className="text-center my-3 flex justify-center space-x-2 flex-wrap">
            <button onClick={() => setShowDailySummaryModal(true)} className="inline-flex items-center px-4 py-2 bg-indigo-500 text-white text-sm font-medium rounded-full shadow-md mb-2"><BarChart3 size={18} className="mr-2" /> ရက်ချုပ်</button>
            <button onClick={() => setShowMonthlySummaryModal(true)} className="inline-flex items-center px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-full shadow-md mb-2"><CalendarDays size={18} className="mr-2" /> လချုပ်</button>
            <button onClick={() => setShowPerCustomerMonthlySummaryModal(true)} className="inline-flex items-center px-4 py-2 bg-teal-500 text-white text-sm font-medium rounded-full shadow-md mb-2"><User size={18} className="mr-2" /> တစ်ဦးချင်း လချုပ်</button>
            <button onClick={() => setShowManageCustomersModal(true)} className="inline-flex items-center px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-full shadow-md mb-2"><Users size={18} className="mr-2" /> ထိုးသူများ စီမံရန်</button>
            <button onClick={() => setShowSettingsModal(true)} className="inline-flex items-center px-4 py-2 bg-gray-500 text-white text-sm font-medium rounded-full shadow-md mb-2"><Settings size={18} className="mr-2" /> Setting</button>
          </div>
        )}

        {currentPage === 'home' && dataIdentifier && (
          <p className="text-xs text-gray-500 text-center mt-2">လက်ရှိ ID: <span className="font-bold text-gray-700">{dataIdentifier}</span></p>
        )}

        {currentPage === 'home' && (
          <div className="flex flex-col items-center space-y-4 mt-4">
            <div className="flex items-center w-11/12 mx-auto px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200 cursor-pointer" onClick={() => { setCurrentPage('entries'); setSelectedEntryType('morning'); }}>
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 text-gray-700 text-sm font-bold mr-3">{morningResult || '??'}</div>
              <span className="flex-1 text-base text-gray-700">မနက်</span>
              <span className="text-xl font-bold text-gray-800">{morningTotalSales.toLocaleString()}{morningResult && (morningTotalWinningBetAmountHome > 0 ? <span className="ml-2 text-green-600">P-{morningTotalWinningBetAmountHome.toLocaleString()}</span> : <span className="ml-2 text-red-600">P-No</span>)}</span>
            </div>
            <div className="flex items-center w-11/12 mx-auto px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200 cursor-pointer" onClick={() => { setCurrentPage('entries'); setSelectedEntryType('evening'); }}>
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 text-gray-700 text-sm font-bold mr-3">{eveningResult || '??'}</div>
              <span className="flex-1 text-base text-gray-700">ညနေ</span>
              <span className="text-xl font-bold text-gray-800">{eveningTotalSales.toLocaleString()}{eveningResult && (eveningTotalWinningBetAmountHome > 0 ? <span className="ml-2 text-green-600">P-{eveningTotalWinningBetAmountHome.toLocaleString()}</span> : <span className="ml-2 text-red-600">P-No</span>)}</span>
            </div>
          </div>
        )}
      </div>

      {currentPage === 'entries' && (
        <div className="flex-1 px-4 pt-2 overflow-y-auto" style={{ paddingBottom: `${fixedInputAreaHeight + 20}px` }}>
          <div className="mb-4 overflow-x-auto whitespace-nowrap">
            {customers.map(c => <button key={c.id} onClick={() => setCustomerNameInput(c.name)} className="px-4 py-2 mr-2 bg-purple-100 text-purple-800 text-sm rounded-full shadow-sm">{c.name}</button>)}
          </div>
          {Object.entries(customerDailySummaries).map(([name, data]) => (
            <div key={name} className="bg-white p-4 rounded-lg shadow-md mb-3 relative">
              <h3 className="text-base font-bold text-indigo-700 mb-1">{name}</h3>
              <button onClick={() => { setSelectedCustomerForDetail(name); setShowCustomerEntries(true); }} className="w-full text-left">
                <div className="text-base font-semibold text-teal-700">
                  {new Date(`${currentDate}T00:00:00`).getDate()}-{getMyanmarDayName(currentDate)}/{selectedEntryType === 'morning' ? 'မနက်' : 'ညနေ'}-{data.totalSales.toLocaleString()}
                </div>
                {((selectedEntryType === 'morning' ? morningResult : eveningResult).length === 2) && (
                  <p className={`text-sm mt-1 ${data.winningBetAmount > 0 ? 'text-green-600 font-bold' : 'text-red-600'}`}>
                    {data.winningBetAmount > 0 ? `(${data.winningNumber})P-${data.winningBetAmount.toLocaleString()}💥💯💯` : `(${selectedEntryType === 'morning' ? morningResult : eveningResult})P-No💥💥💥`}
                  </p>
                )}
              </button>
              <button onClick={() => {
                const dayNum = new Date(`${currentDate}T00:00:00`).getDate();
                const dayName = getMyanmarDayName(currentDate);
                const session = selectedEntryType === 'morning' ? 'မနက်' : 'ညနေ';
                const firstLine = `${dayNum}-${dayName}/${session}-${data.totalSales.toLocaleString()}`;
                const res = selectedEntryType === 'morning' ? morningResult : eveningResult;
                const secondLine = res && res.length === 2 ? (data.winningBetAmount > 0 ? `(${res})P-${data.winningBetAmount.toLocaleString()}💥💯💯` : `(${res})P-No💥💥💥`) : '';
                copyToClipboard(`${firstLine}\n\n${secondLine}`.trim());
              }} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full"><Copy size={16} /></button>
            </div>
          ))}
        </div>
      )}

      {currentPage === 'entries' && (
        <div ref={fixedInputAreaRef} className="fixed bottom-0 left-0 right-0 bg-white p-4 shadow-top rounded-t-xl z-30">
          {errorMessage && (<p className="text-red-600 text-sm mb-2 text-center">{errorMessage}</p>)}
          <div className="mb-2 w-full">
            <input type="text" className="p-3 border border-gray-300 rounded-lg w-full" placeholder="ထိုးသူအမည် ထည့်ပါ" value={customerNameInput} onChange={(e) => setCustomerNameInput(e.target.value)} />
          </div>
          <div className="flex items-end space-x-2 w-full">
            <textarea ref={inputRef} className="flex-1 p-3 border border-gray-300 rounded-lg resize-none h-24" value={inputEntry} onChange={(e) => setInputEntry(e.target.value)}></textarea>
            <button onClick={addEntry} className="p-4 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-full shadow-lg"><Plus size={28} /></button>
          </div>
          <div className="h-8"></div>
        </div>
      )}

      {currentPage === 'home' && (
        <button onClick={() => setShowDataIdentifierModal(true)} className="fixed bottom-4 right-4 p-4 bg-purple-600 text-white rounded-full shadow-lg z-40"><User size={28} /></button>
      )}

      {showDataIdentifierModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
            <div className="flex justify-between items-center p-4 border-b"><h2 className="text-lg font-bold text-blue-700">User ID သို့မဟုတ် Nickname</h2><button onClick={() => setShowDataIdentifierModal(false)}><X size={24} /></button></div>
            <div className="p-4 space-y-3">
              {idErrorMessage && <p className="text-red-600 text-sm text-center">{idErrorMessage}</p>}
              <input type="text" value={dataIdentifierInput} onChange={(e) => { setDataIdentifierInput(e.target.value); setIdErrorMessage(''); }} className="p-2 border border-blue-300 rounded-md w-full text-sm" placeholder="User ID/Nickname ကို ရိုက်ထည့်ပါ" />
              <button onClick={handleSaveDataIdentifier} className="px-4 py-2 bg-blue-600 text-white rounded-lg w-full text-sm">သိမ်းဆည်းမည်</button>
            </div>
          </div>
        </div>
      )}

      {showSettingsModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
            <div className="flex justify-between items-center p-4 border-b"><h2 className="text-lg font-bold text-gray-700">Settings</h2><button onClick={() => setShowSettingsModal(false)}><X size={24} /></button></div>
            <div className="p-4">
              <div className="flex items-center space-x-2">
                <input type="number" value={commissionRateInput} onChange={(e) => setCommissionRateInput(e.target.value)} className="flex-1 p-2 border rounded-md text-sm" />
                <span className="text-lg">%</span>
              </div>
              <button onClick={handleSaveCommissionRate} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg w-full text-sm">သိမ်းဆည်းမည်</button>
            </div>
          </div>
        </div>
      )}

      {showCustomerEntries && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b"><h2 className="text-lg font-bold text-gray-800">{selectedCustomerForDetail} ၏ စာရင်းများ</h2><button onClick={() => setShowCustomerEntries(false)}><X size={24} /></button></div>
            <div className="p-4 overflow-y-auto flex-1">
              {customerDailySummaries[selectedCustomerForDetail]?.entries.map((entry, idx) => (
                <div key={entry.id} className="bg-gray-50 p-3 rounded-md mb-2 shadow-sm relative">
                  <p className="text-sm text-gray-700 font-medium pr-8 whitespace-pre-line"><span className="font-bold text-blue-500 mr-2">{idx + 1}.</span> {entry.originalInput}</p>
                  <button onClick={() => copyToClipboard(entry.originalInput)} className="absolute top-2 right-2 p-1.5 bg-gray-200 rounded-full"><Copy size={16} /></button>
                  <p className="text-xs text-gray-500 mt-2">Total = {calculateTotalAmount(entry.parsedEntries).toLocaleString()}</p>
                  <div className="flex justify-end space-x-2 mt-2">
                    <button onClick={() => handleEditEntry(entry)} className="p-1 text-blue-500"><Edit size={18} /></button>
                    <button onClick={() => { setEntryToDeleteId(entry.id); setShowConfirmDeleteModal(true); }} className="p-1 text-red-500"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t text-right font-bold">Total= {customerDailySummaries[selectedCustomerForDetail]?.totalSales.toLocaleString()}</div>
          </div>
        </div>
      )}

      {showOverallSummary && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b"><h2 className="text-lg font-bold text-purple-700">စုစုပေါင်း ဂဏန်းစာရင်း ({uniqueNumbersCount})ကွက်</h2><button onClick={() => setShowOverallSummary(false)}><X size={24} /></button></div>
            <div className="p-4 overflow-y-auto flex-1">{summaryArray.length === 0 ? <p className="text-center text-gray-500 text-sm">စာရင်းမရှိသေးပါ။</p> : summaryArray.map((item, i) => <p key={i} className="text-base mb-1">{item}</p>)}</div>
            <div className="p-4 border-t flex justify-between items-center">
              <span className="text-lg font-bold text-blue-700">Total = {totalOverallAmount.toLocaleString()}</span>
              <button onClick={() => copyToClipboard(summaryArray.join('\n') + `\nTotal = ${totalOverallAmount.toLocaleString()}`)} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg"><Copy size={20} className="mr-2" /> Copy</button>
            </div>
          </div>
        </div>
      )}

      {showKaTheeModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b"><h2 className="text-lg font-bold text-orange-700">ကာသီးစာရင်း ({selectedKaTheeNumbers.length} ကွက်)</h2><button onClick={() => setShowKaTheeModal(false)}><X size={24} /></button></div>
            <div className="p-4 flex-1 overflow-y-auto grid grid-cols-5 gap-2">
              {Array.from({ length: 100 }, (_, i) => String(i).padStart(2, '0')).sort((a, b) => (summary[b] || 0) - (summary[a] || 0)).map(num => (
                <button key={num} onClick={() => handleKaTheeToggle(num)} className={`flex flex-col items-center p-2 rounded-md ${selectedKaTheeNumbers.includes(num) ? 'bg-orange-500 text-white' : 'bg-gray-100'}`}>
                  <span className="text-sm">{num}</span>
                  <span className="text-xs">{summary[num] ? summary[num].toLocaleString() : '0'}</span>
                </button>
              ))}
            </div>
            <div className="p-4 border-t grid grid-cols-2 gap-2">
              <button onClick={() => handleCopyKaThee('kaThee')} className="px-4 py-2 bg-blue-600 text-white rounded-lg">ကာသီးယူမည်</button>
              <button onClick={() => handleCopyKaThee('kan')} className="px-4 py-2 bg-green-600 text-white rounded-lg">ကျန်တာ ကာမည်</button>
            </div>
          </div>
        </div>
      )}

      {showDailySummaryModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold text-orange-700">အမြတ်အရှုံး စာရင်း ({currentDate})</h2>
              <button onClick={() => setShowDailySummaryModal(false)}><X size={24} /></button>
            </div>
            <div className="p-4 grid grid-cols-2 gap-2 text-base">
              <span>ရောင်းရငွေ</span><span className="text-right">{dailySummary.totalSales.toLocaleString()} ကျပ်</span>
              <span>ကော်မရှင်</span><span className="text-right">{Math.round(dailySummary.commission).toLocaleString()} ကျပ်</span>
              <span>ပေါက်</span><span className="text-right">{dailySummary.totalWinningBetAmount.toLocaleString()} ကျပ်</span>
              <span>လျော်ငွေ</span><span className="text-right">{dailySummary.totalPayout.toLocaleString()} ကျပ်</span>
              <div className="border-t pt-4 mt-4 col-span-2 flex justify-between font-bold">
                <span>{dailySummary.profitLoss >= 0 ? 'အမြတ်' : 'အရှုံး'}</span>
                <span>{Math.round(Math.abs(dailySummary.profitLoss)).toLocaleString()} ကျပ်</span>
              </div>
            </div>
            <div className="p-4 border-t text-center">
              <button
                onClick={() => {
                  const textToCopy = [
                    `ရက်ချုပ်စာရင်း (${currentDate})`,
                    '--------------------',
                    `ရောင်းရငွေ\t${dailySummary.totalSales.toLocaleString()} ကျပ်`,
                    `ကော်မရှင်\t${Math.round(dailySummary.commission).toLocaleString()} ကျပ်`,
                    `ပေါက်\t\t${dailySummary.totalWinningBetAmount.toLocaleString()} ကျပ်`,
                    `လျော်ငွေ\t${dailySummary.totalPayout.toLocaleString()} ကျပ်`,
                    '--------------------',
                    `${dailySummary.profitLoss >= 0 ? 'အမြတ်' : 'အရှုံး'}\t\t${Math.round(Math.abs(dailySummary.profitLoss)).toLocaleString()} ကျပ်`
                  ].join('\n');
                  copyToClipboard(textToCopy);
                }}
                className="flex items-center justify-center w-full px-4 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700"
              >
                <Copy size={20} className="mr-2" /> Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {showMonthlySummaryModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold text-pink-700">လချုပ်စာရင်း ({currentMonth})</h2>
              <button onClick={() => setShowMonthlySummaryModal(false)}><X size={24} /></button>
            </div>
            {isMonthlySummaryLoading ? (
              <div className="p-8 text-center"><Loader2 size={40} className="animate-spin mx-auto" /></div>
            ) : monthlySummary && (
              <>
                <div className="p-4 grid grid-cols-2 gap-2 text-base">
                  <span>ရောင်းရငွေ</span><span className="text-right">{monthlySummary.totalSales.toLocaleString()} ကျပ်</span>
                  <span>ကော်မရှင်</span><span className="text-right">{Math.round(monthlySummary.commission).toLocaleString()} ကျပ်</span>
                  <span>ပေါက်</span><span className="text-right">{monthlySummary.totalWinningBetAmount.toLocaleString()} ကျပ်</span>
                  <span>လျော်ငွေ</span><span className="text-right">{monthlySummary.totalPayout.toLocaleString()} ကျပ်</span>
                  <div className="border-t pt-4 mt-4 col-span-2 flex justify-between font-bold">
                    <span>{monthlySummary.profitLoss >= 0 ? 'အမြတ်' : 'အရှုံး'}</span>
                    <span>{Math.round(Math.abs(monthlySummary.profitLoss)).toLocaleString()} ကျပ်</span>
                  </div>
                </div>
                <div className="p-4 border-t text-center">
                  <button
                    onClick={() => {
                      const textToCopy = [
                        `လချုပ်စာရင်း (${currentMonth})`,
                        '--------------------',
                        `ရောင်းရငွေ\t${monthlySummary.totalSales.toLocaleString()} ကျပ်`,
                        `ကော်မရှင်\t${Math.round(monthlySummary.commission).toLocaleString()} ကျပ်`,
                        `ပေါက်\t\t${monthlySummary.totalWinningBetAmount.toLocaleString()} ကျပ်`,
                        `လျော်ငွေ\t${monthlySummary.totalPayout.toLocaleString()} ကျပ်`,
                        '--------------------',
                        `${monthlySummary.profitLoss >= 0 ? 'အမြတ်' : 'အရှုံး'}\t\t${Math.round(Math.abs(monthlySummary.profitLoss)).toLocaleString()} ကျပ်`
                      ].join('\n');
                      copyToClipboard(textToCopy);
                    }}
                    className="flex items-center justify-center w-full px-4 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700"
                  >
                    <Copy size={20} className="mr-2" /> Copy
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showPerCustomerMonthlySummaryModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold text-teal-700">တစ်ဦးချင်း လချုပ် ({currentMonth})</h2>
              <button onClick={() => setShowPerCustomerMonthlySummaryModal(false)}><X size={24} /></button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-3">
              {isPerCustomerMonthlySummaryLoading ? (
                <div className="p-8 text-center"><Loader2 size={40} className="animate-spin mx-auto" /></div>
              ) : (perCustomerMonthlySummary || []).map((c, i) => {
                const isCustomerProfit = c.profitLoss >= 0;
                const statusLabel = isCustomerProfit ? 'အမြတ်' : 'အရှုံး';
                const statusAmount = Math.round(Math.abs(c.profitLoss)).toLocaleString();
                const winningLine = c.totalWinningBetAmount > 0
                  ? `P-${c.totalWinningBetAmount.toLocaleString()}=${c.totalPayout.toLocaleString()}`
                  : 'P-No';
                const summaryLine = `${c.customerName} ${statusLabel}=${statusAmount}`;
                const copyText = `${c.customerName}\n\nထိုးကြေး=${c.totalSales.toLocaleString()}\n${winningLine}\n${summaryLine}`;

                return (
                  <div key={i} className="bg-gray-50 p-3 rounded-md border relative">
                    <button
                      onClick={() => copyToClipboard(copyText)}
                      className="absolute top-2 right-2 p-1.5 bg-gray-200 text-gray-600 rounded-full hover:bg-gray-300"
                      title="ဤစာရင်းကို ကူးယူပါ"
                    >
                      <Copy size={14} />
                    </button>
                    <h3 className="font-bold pr-8">{c.customerName}</h3>
                    <p className="text-sm mt-2">ထိုးကြေး={c.totalSales.toLocaleString()}</p>
                    <p className="text-sm">{winningLine}</p>
                    <p className={`text-sm font-bold ${isCustomerProfit ? 'text-green-600' : 'text-red-600'}`}>
                      {summaryLine}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showManageCustomersModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b"><h2 className="text-lg font-bold text-green-700">ထိုးသူများ စီမံရန်</h2><button onClick={() => setShowManageCustomersModal(false)}><X size={24} /></button></div>
            <div className="p-4">
              <div className="flex space-x-2 mb-4">
                <input type="text" value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)} className="flex-1 p-2 border rounded-md" placeholder="ထိုးသူအမည်" />
                <button onClick={handleAddOrUpdateCustomer} className="px-4 py-2 bg-green-600 text-white rounded-md">{editingCustomerId ? 'ပြင်ဆင်မည်' : 'ထည့်မည်'}</button>
              </div>
              {customers.map(c => (
                <div key={c.id} className="flex justify-between items-center bg-gray-50 p-2 rounded-md mb-2">
                  <span>{c.name}</span>
                  <div className="flex space-x-2">
                    <button onClick={() => { setNewCustomerName(c.name); setEditingCustomerId(c.id); }} className="text-blue-500"><Edit size={16} /></button>
                    <button onClick={() => { setCustomerToDeleteId(c.id); setConfirmDeleteCustomerModal(true); }} className="text-red-500"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showErrorModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b bg-red-100"><h2 className="text-lg font-bold text-red-700">ထိုးကြေးပုံစံ မှားယွင်းမှု</h2><button onClick={() => setShowErrorModal(false)}><X size={24} /></button></div>
            <div className="p-4">{errorDetails.map((err, i) => <div key={i} className="bg-red-50 p-2 rounded mb-2">"{err.originalLine}" - {err.message}</div>)}</div>
          </div>
        </div>
      )}

      {showConfirmDeleteModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-xs p-4 text-center">
            <p className="mb-4">ဤစာရင်းကို ဖျက်ရန် သေချာပါလား။</p>
            <div className="flex justify-around">
              <button onClick={() => setShowConfirmDeleteModal(false)} className="px-4 py-2 bg-gray-300 rounded">cancel</button>
              <button onClick={executeDeleteEntry} className="px-4 py-2 bg-red-600 text-white rounded">Delete</button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteCustomerModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-xs p-4 text-center">
            <p className="mb-4">ဤထိုးသူအမည်ကို ဖျက်ရန် သေချာပါလား။</p>
            <div className="flex justify-around">
              <button onClick={() => setConfirmDeleteCustomerModal(false)} className="px-4 py-2 bg-gray-300 rounded">cancel</button>
              <button onClick={executeDeleteCustomer} className="px-4 py-2 bg-red-600 text-white rounded">Delete</button>
            </div>
          </div>
        </div>
      )}

      {showCopyConfirmation && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50">စာရင်းကို ကူးယူပြီးပါပြီ။</div>
      )}
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
