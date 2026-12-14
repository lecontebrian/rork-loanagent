import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BudgetCategory, Document, LoanSimulationInput, LoanSimulationResult, Transaction } from '@/types';
import { supportReply } from '@/lib/localAdvisor';

const STORAGE_KEY = '@loanagent_product';

export interface Preferences {
  theme: 'system' | 'light' | 'dark' | 'emerald-glass' | 'obsidian-mono' | 'clean-white' | 'holo-lime';
  language: 'english' | 'spanish' | 'french';
  currency: 'usd' | 'eur' | 'gbp';
  textSize: 'small' | 'medium' | 'large';
  soundEffects: boolean;
  haptics: boolean;
}

export interface SecuritySettings {
  biometricEnabled: boolean;
  twoFactorEnabled: boolean;
  phoneNumber: string;
  loginNotifications: boolean;
  passcode: string;
}

export interface DeviceSession {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export interface PrivacySettings {
  shareAnalytics: boolean;
  personalizedOffers: boolean;
  shareWithPartners: boolean;
  showProfileInMarketplace: boolean;
}

export interface PaymentMethod {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
  holder: string;
}

export interface BureauLink {
  id: 'experian' | 'equifax' | 'transunion';
  name: string;
  connected: boolean;
  connectedAt?: string;
  score?: number;
}

export interface CreditGoal {
  id: string;
  title: string;
  current: number;
  target: number;
  status: 'completed' | 'in-progress' | 'pending';
  impact: string;
  direction: 'up' | 'down';
}

export interface SavedSimulation {
  id: string;
  createdAt: string;
  label: string;
  inputs: LoanSimulationInput;
  result: LoanSimulationResult;
}

export interface CoachReminder {
  id: string;
  title: string;
  cadence: 'daily' | 'weekly' | 'monthly';
  enabled: boolean;
}

export interface SupportMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
}

export interface LenderFilters {
  minRating: number;
  maxMiles: number;
  savedOnly: boolean;
}

export interface VaultSecurity {
  hidePreviews: boolean;
  requireConfirmDelete: boolean;
}

export interface NotificationPrefs {
  email: boolean;
  sms: boolean;
  loanUpdates: boolean;
  paymentReminders: boolean;
  newOffers: boolean;
  marketing: boolean;
  creditScoreChanges: boolean;
  applicationStatus: boolean;
}

export interface DataBackup {
  id: string;
  createdAt: string;
  snapshot: string;
}

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ProductData {
  preferences: Preferences;
  security: SecuritySettings;
  sessions: DeviceSession[];
  privacy: PrivacySettings;
  paymentMethods: PaymentMethod[];
  bureaus: BureauLink[];
  categories: BudgetCategory[];
  transactions: Transaction[];
  budgetAlert: { enabled: boolean; thresholdPercent: number };
  documents: Document[];
  goals: CreditGoal[];
  simulations: SavedSimulation[];
  savedLenderIds: string[];
  lenderFilters: LenderFilters;
  lenderCity: string;
  reminders: CoachReminder[];
  supportMessages: SupportMessage[];
  activity: ActivityEvent[];
  vault: VaultSecurity;
  notificationPrefs: NotificationPrefs;
  backups: DataBackup[];
  cacheBytes: number;
  readNotificationIds: string[];
  dismissedNotificationIds: string[];
  assistantTranscript: ChatTurn[];
}

function nid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export function defaultProductData(): ProductData {
  return {
    preferences: {
      theme: 'system',
      language: 'english',
      currency: 'usd',
      textSize: 'medium',
      soundEffects: true,
      haptics: true,
    },
    security: {
      biometricEnabled: false,
      twoFactorEnabled: false,
      phoneNumber: '',
      loginNotifications: true,
      passcode: '',
    },
    sessions: [
      {
        id: 'session-this-device',
        device: 'This device',
        location: 'Current session',
        lastActive: new Date().toISOString(),
        current: true,
      },
      {
        id: 'session-phone',
        device: 'iPhone',
        location: 'San Francisco, CA',
        lastActive: daysAgo(1),
        current: false,
      },
      {
        id: 'session-web',
        device: 'Chrome on Mac',
        location: 'San Francisco, CA',
        lastActive: daysAgo(6),
        current: false,
      },
    ],
    privacy: {
      shareAnalytics: true,
      personalizedOffers: true,
      shareWithPartners: false,
      showProfileInMarketplace: false,
    },
    paymentMethods: [],
    bureaus: [
      { id: 'experian', name: 'Experian', connected: false },
      { id: 'equifax', name: 'Equifax', connected: false },
      { id: 'transunion', name: 'TransUnion', connected: false },
    ],
    categories: [
      { id: 'housing', name: 'Housing', icon: 'home', budgeted: 1800, spent: 1800, color: '#FF375F' },
      { id: 'transport', name: 'Transportation', icon: 'car', budgeted: 500, spent: 380, color: '#0A84FF' },
      { id: 'food', name: 'Food & Dining', icon: 'coffee', budgeted: 600, spent: 520, color: '#FF9500' },
      { id: 'shopping', name: 'Shopping', icon: 'shopping', budgeted: 400, spent: 285, color: '#BF5AF2' },
      { id: 'bills', name: 'Bills & Utilities', icon: 'wallet', budgeted: 350, spent: 340, color: '#30D158' },
    ],
    transactions: [
      { id: 'tx-rent', date: new Date().toISOString(), description: 'Rent Payment', amount: 1800, category: 'housing', type: 'expense' },
      { id: 'tx-grocery', date: daysAgo(1), description: 'Grocery Store', amount: 125, category: 'food', type: 'expense' },
      { id: 'tx-gas', date: daysAgo(2), description: 'Gas Station', amount: 65, category: 'transport', type: 'expense' },
      { id: 'tx-salary', date: daysAgo(3), description: 'Salary Deposit', amount: 5000, category: 'income', type: 'income' },
      { id: 'tx-shop', date: daysAgo(4), description: 'Online Shopping', amount: 145, category: 'shopping', type: 'expense' },
    ],
    budgetAlert: { enabled: true, thresholdPercent: 90 },
    documents: [
      {
        id: 'doc-license',
        name: 'Drivers License',
        type: 'id',
        fileUrl: '',
        uploadDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        size: 2.5,
        encrypted: true,
      },
      {
        id: 'doc-paystub',
        name: 'Pay Stub - January',
        type: 'income',
        fileUrl: '',
        uploadDate: daysAgo(5),
        size: 1.2,
        encrypted: true,
      },
      {
        id: 'doc-tax',
        name: 'Tax Return 2024',
        type: 'tax',
        fileUrl: '',
        uploadDate: daysAgo(30),
        size: 5.8,
        encrypted: true,
      },
      {
        id: 'doc-loan',
        name: 'Auto Loan Agreement',
        type: 'loan',
        fileUrl: '',
        uploadDate: daysAgo(60),
        size: 3.4,
        encrypted: true,
      },
    ],
    goals: [
      { id: 'goal-util', title: 'Reduce Credit Utilization', current: 45, target: 30, status: 'in-progress', impact: '+20 points', direction: 'down' },
      { id: 'goal-inq', title: 'Remove Hard Inquiries', current: 3, target: 0, status: 'in-progress', impact: '+15 points', direction: 'down' },
      { id: 'goal-dispute', title: 'Dispute Inaccurate Items', current: 1, target: 0, status: 'pending', impact: '+25 points', direction: 'down' },
      { id: 'goal-pay', title: 'Build Payment History', current: 88, target: 100, status: 'in-progress', impact: '+30 points', direction: 'up' },
    ],
    simulations: [],
    savedLenderIds: [],
    lenderFilters: { minRating: 0, maxMiles: 50, savedOnly: false },
    lenderCity: 'San Francisco, CA',
    reminders: [],
    supportMessages: [],
    activity: [],
    vault: { hidePreviews: false, requireConfirmDelete: true },
    notificationPrefs: {
      email: true,
      sms: false,
      loanUpdates: true,
      paymentReminders: true,
      newOffers: true,
      marketing: false,
      creditScoreChanges: true,
      applicationStatus: true,
    },
    backups: [],
    cacheBytes: 2_400_000,
    readNotificationIds: [],
    dismissedNotificationIds: [],
    assistantTranscript: [],
  };
}

function goalStatus(goal: Pick<CreditGoal, 'current' | 'target' | 'direction'>): CreditGoal['status'] {
  const met = goal.direction === 'down' ? goal.current <= goal.target : goal.current >= goal.target;
  if (met) return 'completed';
  if (goal.current === 0 && goal.direction === 'up') return 'pending';
  return 'in-progress';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeProduct(stored: unknown): ProductData {
  const base = defaultProductData();
  if (!isRecord(stored)) return base;
  const next = { ...base, ...stored } as ProductData;
  next.preferences = { ...base.preferences, ...(isRecord(stored.preferences) ? stored.preferences : {}) } as Preferences;
  next.security = { ...base.security, ...(isRecord(stored.security) ? stored.security : {}) } as SecuritySettings;
  next.privacy = { ...base.privacy, ...(isRecord(stored.privacy) ? stored.privacy : {}) } as PrivacySettings;
  next.budgetAlert = { ...base.budgetAlert, ...(isRecord(stored.budgetAlert) ? stored.budgetAlert : {}) } as ProductData['budgetAlert'];
  next.lenderFilters = { ...base.lenderFilters, ...(isRecord(stored.lenderFilters) ? stored.lenderFilters : {}) } as LenderFilters;
  next.vault = { ...base.vault, ...(isRecord(stored.vault) ? stored.vault : {}) } as VaultSecurity;
  next.notificationPrefs = {
    ...base.notificationPrefs,
    ...(isRecord(stored.notificationPrefs) ? stored.notificationPrefs : {}),
  } as NotificationPrefs;
  const lists: (keyof ProductData)[] = [
    'sessions', 'paymentMethods', 'bureaus', 'categories', 'transactions', 'documents',
    'goals', 'simulations', 'savedLenderIds', 'reminders', 'supportMessages', 'activity',
    'backups', 'readNotificationIds', 'dismissedNotificationIds', 'assistantTranscript',
  ];
  for (const key of lists) {
    if (!Array.isArray(stored[key])) {
      (next as unknown as Record<string, unknown>)[key] = base[key];
    }
  }
  if (typeof next.lenderCity !== 'string') next.lenderCity = base.lenderCity;
  if (typeof next.cacheBytes !== 'number') next.cacheBytes = base.cacheBytes;
  return next;
}

export const [ProductProvider, useProduct] = createContextHook(() => {
  const [data, setData] = useState<ProductData>(defaultProductData);
  const [ready, setReady] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  const commit = useCallback((next: ProductData) => {
    dataRef.current = next;
    setData(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((error) => {
      console.error('Failed to save product state:', error);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (!raw) return;
        try {
          const merged = mergeProduct(JSON.parse(raw));
          dataRef.current = merged;
          setData(merged);
        } catch (error) {
          console.error('Failed to read product state:', error);
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const patch = useCallback((partial: Partial<ProductData>, activity?: { title: string; detail: string }) => {
    const current = dataRef.current;
    const baseActivity = partial.activity ?? current.activity;
    const nextActivity: ActivityEvent[] = activity
      ? [{ id: nid('act'), title: activity.title, detail: activity.detail, createdAt: new Date().toISOString() }, ...baseActivity].slice(0, 40)
      : baseActivity;
    commit({ ...current, ...partial, activity: nextActivity });
  }, [commit]);

  const updatePreferences = useCallback((preferences: Partial<Preferences>) => {
    patch({ preferences: { ...dataRef.current.preferences, ...preferences } });
  }, [patch]);

  const updateSecurity = useCallback((security: Partial<SecuritySettings>) => {
    patch({ security: { ...dataRef.current.security, ...security } });
  }, [patch]);

  const revokeSession = useCallback((id: string) => {
    patch({
      sessions: dataRef.current.sessions.filter((session) => session.id !== id || session.current),
    }, { title: 'Session signed out', detail: 'A device session was removed.' });
  }, [patch]);

  const updatePrivacy = useCallback((privacy: Partial<PrivacySettings>) => {
    patch({ privacy: { ...dataRef.current.privacy, ...privacy } });
  }, [patch]);

  const addPaymentMethod = useCallback((method: Omit<PaymentMethod, 'id'>) => {
    const paymentMethods = [{ ...method, id: nid('card') }, ...dataRef.current.paymentMethods];
    patch({ paymentMethods }, { title: 'Card saved', detail: `${method.brand} ••••${method.last4} saved on this device.` });
  }, [patch]);

  const removePaymentMethod = useCallback((id: string) => {
    patch({ paymentMethods: dataRef.current.paymentMethods.filter((method) => method.id !== id) });
  }, [patch]);

  const setBureau = useCallback((id: BureauLink['id'], connected: boolean, score?: number) => {
    const bureaus = dataRef.current.bureaus.map((bureau) =>
      bureau.id === id
        ? {
            ...bureau,
            connected,
            connectedAt: connected ? new Date().toISOString() : undefined,
            score: connected ? score : undefined,
          }
        : bureau
    );
    patch({ bureaus }, {
      title: connected ? 'Bureau linked' : 'Bureau removed',
      detail: `${id} ${connected ? 'linked on this device' : 'disconnected'}.`,
    });
    return bureaus.some((bureau) => bureau.connected);
  }, [patch]);

  const addTransaction = useCallback((input: Omit<Transaction, 'id' | 'date'> & { date?: string }) => {
    const transaction: Transaction = {
      ...input,
      id: nid('tx'),
      date: input.date || new Date().toISOString(),
    };
    const categories = dataRef.current.categories.map((category) => {
      if (category.id !== transaction.category || transaction.type !== 'expense') return category;
      return { ...category, spent: category.spent + transaction.amount };
    });
    patch({ transactions: [transaction, ...dataRef.current.transactions], categories }, {
      title: 'Transaction added',
      detail: `${transaction.description} · $${transaction.amount.toLocaleString()}`,
    });
    const category = categories.find((item) => item.id === transaction.category);
    const alert = dataRef.current.budgetAlert;
    if (
      transaction.type === 'expense' &&
      alert.enabled &&
      category &&
      category.budgeted > 0 &&
      category.spent / category.budgeted >= alert.thresholdPercent / 100
    ) {
      return { transaction, overBudget: category };
    }
    return { transaction, overBudget: null as BudgetCategory | null };
  }, [patch]);

  const updateCategoryBudget = useCallback((id: string, budgeted: number) => {
    patch({
      categories: dataRef.current.categories.map((category) =>
        category.id === id ? { ...category, budgeted } : category
      ),
    });
  }, [patch]);

  const setBudgetAlert = useCallback((budgetAlert: ProductData['budgetAlert']) => {
    patch({ budgetAlert });
  }, [patch]);

  const addDocument = useCallback((input: Omit<Document, 'id' | 'uploadDate' | 'encrypted'> & { encrypted?: boolean }) => {
    const document: Document = {
      ...input,
      id: nid('doc'),
      uploadDate: new Date().toISOString(),
      encrypted: input.encrypted !== false,
    };
    patch({ documents: [document, ...dataRef.current.documents] }, {
      title: 'Document saved',
      detail: document.name,
    });
    return document;
  }, [patch]);

  const removeDocument = useCallback((id: string) => {
    patch({ documents: dataRef.current.documents.filter((document) => document.id !== id) }, {
      title: 'Document deleted',
      detail: 'A vault file was removed from this device.',
    });
  }, [patch]);

  const updateVault = useCallback((vault: Partial<VaultSecurity>) => {
    patch({ vault: { ...dataRef.current.vault, ...vault } });
  }, [patch]);

  const addGoal = useCallback((input: Omit<CreditGoal, 'id' | 'status'>) => {
    const goal: CreditGoal = { ...input, id: nid('goal'), status: goalStatus(input) };
    patch({ goals: [goal, ...dataRef.current.goals] }, { title: 'Credit goal added', detail: goal.title });
  }, [patch]);

  const updateGoal = useCallback((id: string, current: number) => {
    patch({
      goals: dataRef.current.goals.map((goal) =>
        goal.id === id ? { ...goal, current, status: goalStatus({ ...goal, current }) } : goal
      ),
    });
  }, [patch]);

  const saveSimulation = useCallback((label: string, inputs: LoanSimulationInput, result: LoanSimulationResult) => {
    const saved: SavedSimulation = { id: nid('sim'), createdAt: new Date().toISOString(), label, inputs, result };
    patch({ simulations: [saved, ...dataRef.current.simulations].slice(0, 20) }, {
      title: 'Simulation saved',
      detail: label,
    });
  }, [patch]);

  const deleteSimulation = useCallback((id: string) => {
    patch({ simulations: dataRef.current.simulations.filter((simulation) => simulation.id !== id) });
  }, [patch]);

  const toggleSavedLender = useCallback((id: string) => {
    const saved = dataRef.current.savedLenderIds;
    const savedLenderIds = saved.includes(id) ? saved.filter((item) => item !== id) : [id, ...saved];
    patch({ savedLenderIds });
  }, [patch]);

  const setLenderFilters = useCallback((lenderFilters: Partial<LenderFilters>) => {
    patch({ lenderFilters: { ...dataRef.current.lenderFilters, ...lenderFilters } });
  }, [patch]);

  const setLenderCity = useCallback((lenderCity: string) => {
    patch({ lenderCity });
  }, [patch]);

  const addReminder = useCallback((title: string, cadence: CoachReminder['cadence']) => {
    const reminder: CoachReminder = { id: nid('rem'), title, cadence, enabled: true };
    patch({ reminders: [reminder, ...dataRef.current.reminders] }, { title: 'Reminder set', detail: title });
  }, [patch]);

  const toggleReminder = useCallback((id: string) => {
    patch({
      reminders: dataRef.current.reminders.map((reminder) =>
        reminder.id === id ? { ...reminder, enabled: !reminder.enabled } : reminder
      ),
    });
  }, [patch]);

  const removeReminder = useCallback((id: string) => {
    patch({ reminders: dataRef.current.reminders.filter((reminder) => reminder.id !== id) });
  }, [patch]);

  const sendSupportMessage = useCallback((text: string) => {
    const createdAt = new Date().toISOString();
    const supportMessages: SupportMessage[] = [
      ...dataRef.current.supportMessages,
      { id: nid('sup'), role: 'user', text, createdAt },
      { id: nid('sup'), role: 'agent', text: supportReply(text), createdAt },
    ];
    patch({ supportMessages });
  }, [patch]);

  const updateNotificationPrefs = useCallback((notificationPrefs: Partial<NotificationPrefs>) => {
    patch({ notificationPrefs: { ...dataRef.current.notificationPrefs, ...notificationPrefs } });
  }, [patch]);

  const markNotificationRead = useCallback((id: string) => {
    if (dataRef.current.readNotificationIds.includes(id)) return;
    patch({ readNotificationIds: [...dataRef.current.readNotificationIds, id] });
  }, [patch]);

  const markNotificationsRead = useCallback((ids: string[]) => {
    const known = new Set(dataRef.current.readNotificationIds);
    ids.forEach((id) => known.add(id));
    patch({ readNotificationIds: Array.from(known) });
  }, [patch]);

  const dismissNotification = useCallback((id: string) => {
    patch({ dismissedNotificationIds: [...dataRef.current.dismissedNotificationIds, id] });
  }, [patch]);

  const setAssistantTranscript = useCallback((assistantTranscript: ChatTurn[]) => {
    commit({ ...dataRef.current, assistantTranscript });
  }, [commit]);

  const createBackup = useCallback(() => {
    const { backups, ...rest } = dataRef.current;
    const snapshot = JSON.stringify(rest);
    const entry: DataBackup = { id: nid('bak'), createdAt: new Date().toISOString(), snapshot };
    commit({ ...dataRef.current, backups: [entry, ...backups].slice(0, 5) });
    return entry;
  }, [commit]);

  const restoreLatestBackup = useCallback(() => {
    const latest = dataRef.current.backups[0];
    if (!latest) return false;
    try {
      const restored = mergeProduct(JSON.parse(latest.snapshot));
      restored.backups = dataRef.current.backups;
      commit(restored);
      return true;
    } catch (error) {
      console.error('Failed to restore backup:', error);
      return false;
    }
  }, [commit]);

  const clearCache = useCallback(() => {
    patch({ cacheBytes: 0 }, { title: 'Cache cleared', detail: 'Temporary files were removed.' });
  }, [patch]);

  const clearHistory = useCallback(() => {
    patch({ activity: [], simulations: [], assistantTranscript: [] }, {
      title: 'History cleared',
      detail: 'Activity, simulations, and the assistant transcript were removed.',
    });
  }, [patch]);

  const resetProduct = useCallback(async () => {
    const fresh = defaultProductData();
    dataRef.current = fresh;
    setData(fresh);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const storageBytes = useMemo(() => JSON.stringify(data).length, [data]);

  return useMemo(() => ({
    ready,
    ...data,
    storageBytes,
    updatePreferences,
    updateSecurity,
    revokeSession,
    updatePrivacy,
    addPaymentMethod,
    removePaymentMethod,
    setBureau,
    addTransaction,
    updateCategoryBudget,
    setBudgetAlert,
    addDocument,
    removeDocument,
    updateVault,
    addGoal,
    updateGoal,
    saveSimulation,
    deleteSimulation,
    toggleSavedLender,
    setLenderFilters,
    setLenderCity,
    addReminder,
    toggleReminder,
    removeReminder,
    sendSupportMessage,
    updateNotificationPrefs,
    markNotificationRead,
    markNotificationsRead,
    dismissNotification,
    setAssistantTranscript,
    createBackup,
    restoreLatestBackup,
    clearCache,
    clearHistory,
    resetProduct,
  }), [
    ready, data, storageBytes, updatePreferences, updateSecurity, revokeSession, updatePrivacy,
    addPaymentMethod, removePaymentMethod, setBureau, addTransaction, updateCategoryBudget,
    setBudgetAlert, addDocument, removeDocument, updateVault, addGoal, updateGoal, saveSimulation,
    deleteSimulation, toggleSavedLender, setLenderFilters, setLenderCity, addReminder, toggleReminder,
    removeReminder, sendSupportMessage, updateNotificationPrefs, markNotificationRead,
    markNotificationsRead, dismissNotification, setAssistantTranscript, createBackup,
    restoreLatestBackup, clearCache, clearHistory, resetProduct,
  ]);
});
