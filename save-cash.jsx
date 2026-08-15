import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  Home, Receipt, Users, Wallet, Target, TrendingUp, ShoppingBag, Sliders,
  Fingerprint, HeartPulse, RefreshCw, Landmark, ShieldAlert, FileText,
  MessageCircle, Settings, Globe, Bell, ChevronRight, ChevronLeft, Plus,
  Check, X, ArrowUpRight, ArrowDownRight, AlertTriangle, CheckCircle2,
  Menu, LogOut, Sparkles, Send, Trash2, Edit3, PiggyBank, CreditCard,
  Calendar, Search, Play, RotateCcw, Mail, Lock, User as UserIcon
} from "lucide-react";

/* ============================================================
   SAVE CASH — Predict Before You Spend
   Design tokens
   Ink Navy   #0B1533   (text / nav)
   Paper      #F6F8FC   (background)
   Signal     #2F5FFF   (brand / primary)
   Safe       #12B76A
   Caution    #F79009
   Risk       #F04438
   Slate      #667085
   ============================================================ */

const COLORS = {
  ink: "#0B1533",
  paper: "#F6F8FC",
  card: "#FFFFFF",
  signal: "#2F5FFF",
  signalSoft: "#EAF0FF",
  safe: "#12B76A",
  safeSoft: "#E7F9F0",
  caution: "#F79009",
  cautionSoft: "#FFF4E5",
  risk: "#F04438",
  riskSoft: "#FDECEA",
  slate: "#667085",
  line: "#E6E9F2",
};

const fmt = (n) => {
  const v = Math.round(Number(n) || 0);
  const neg = v < 0;
  const s = Math.abs(v).toLocaleString("en-IN");
  return (neg ? "-₹" : "₹") + s;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const todayISO = () => new Date().toISOString().slice(0, 10);
const daysFromNow = (d) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + d);
  return dt.toISOString().slice(0, 10);
};

/* ---------------- Language ---------------- */
const LANGS = [
  { code: "en", label: "English" },
  { code: "ta", label: "தமிழ்" },
  { code: "hi", label: "हिन्दी" },
  { code: "te", label: "తెలుగు" },
  { code: "ml", label: "മലയാളം" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

const T = {
  en: {
    dashboard: "Dashboard", transactions: "Transactions", moneyOwed: "Money Owed",
    budget: "Budget", goals: "Savings Goals", predictions: "Predictions",
    afford: "Can I Afford This?", whatif: "What-If Simulator", moneydna: "MoneyDNA",
    health: "Financial Health", subs: "Subscriptions", loans: "EMI & Loans",
    scam: "Scam Checker", reports: "Monthly Reports", assistant: "AI Assistant",
    settings: "Settings", getStarted: "Get Started", tryDemo: "Try Demo",
    tagline: "Predict Before You Spend",
  },
  ta: {
    dashboard: "டாஷ்போர்டு", transactions: "பரிவர்த்தனைகள்", moneyOwed: "பணம் நிலுவை",
    budget: "பட்ஜெட்", goals: "சேமிப்பு இலக்குகள்", predictions: "முன்னறிவிப்புகள்",
    afford: "வாங்கலாமா?", whatif: "என்ன-என்றால் சிமுலேட்டர்", moneydna: "மணி டிஎன்ஏ",
    health: "நிதி ஆரோக்கியம்", subs: "சந்தாக்கள்", loans: "கடன்கள்",
    scam: "மோசடி சரிபார்ப்பு", reports: "மாதாந்திர அறிக்கை", assistant: "AI உதவியாளர்",
    settings: "அமைப்புகள்", getStarted: "தொடங்குங்கள்", tryDemo: "டெமோ முயற்சி",
    tagline: "செலவழிக்கும் முன் கணிக்கவும்",
  },
  hi: {
    dashboard: "डैशबोर्ड", transactions: "लेन-देन", moneyOwed: "बकाया पैसा",
    budget: "बजट", goals: "बचत लक्ष्य", predictions: "पूर्वानुमान",
    afford: "क्या मैं यह खरीद सकता हूँ?", whatif: "व्हाट-इफ सिम्युलेटर", moneydna: "मनी डीएनए",
    health: "वित्तीय स्वास्थ्य", subs: "सब्सक्रिप्शन", loans: "ईएमआई और ऋण",
    scam: "धोखाधड़ी जांच", reports: "मासिक रिपोर्ट", assistant: "एआई सहायक",
    settings: "सेटिंग्स", getStarted: "शुरू करें", tryDemo: "डेमो आज़माएं",
    tagline: "खर्च करने से पहले भविष्यवाणी करें",
  },
  te: { dashboard: "డాష్‌బోర్డ్", tagline: "ఖర్చు చేయడానికి ముందు అంచనా వేయండి" },
  ml: { dashboard: "ഡാഷ്ബോർഡ്", tagline: "ചെലവഴിക്കുന്നതിന് മുമ്പ് പ്രവചിക്കുക" },
  kn: { dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", tagline: "ಖರ್ಚು ಮಾಡುವ ಮೊದಲು ಊಹಿಸಿ" },
};

const useT = (lang) => (key) => (T[lang] && T[lang][key]) || T.en[key] || key;

/* ---------------- Categories ---------------- */
const CATEGORIES = ["Food", "Shopping", "Travel", "Entertainment", "Bills", "Rent", "EMI", "Education", "Medical", "Subscriptions", "Other"];
const CAT_COLORS = {
  Food: "#F79009", Shopping: "#2F5FFF", Travel: "#12B76A", Entertainment: "#A855F7",
  Bills: "#F04438", Rent: "#0B1533", EMI: "#667085", Education: "#0891B2",
  Medical: "#DB2777", Subscriptions: "#7C3AED", Other: "#94A3B8",
};

/* ---------------- Demo data (Dinesh) ---------------- */
function buildDemoState() {
  const now = todayISO();
  return {
    onboarded: true,
    demoMode: true,
    mode: "manual",
    profile: {
      name: "Dinesh", ageRange: "25-34", occupation: "Software Trainee",
      monthlyIncome: 30000, currentBalance: 500, existingSavings: 4000,
      monthlyRent: 6000, emiPayments: 3000, existingLoans: "Bike Loan",
      monthlyExpenses: 15000, monthlySubscriptions: 800, savingsTarget: 5000,
    },
    balance: 500,
    transactions: [
      { id: uid(), type: "expense", amount: 350, category: "Food", date: daysFromNow(-1), desc: "Swiggy order", method: "UPI" },
      { id: uid(), type: "expense", amount: 1200, category: "Shopping", date: daysFromNow(-3), desc: "Myntra", method: "Card" },
      { id: uid(), type: "expense", amount: 6000, category: "Rent", date: daysFromNow(-5), desc: "Monthly rent", method: "Bank Transfer" },
      { id: uid(), type: "expense", amount: 3000, category: "EMI", date: daysFromNow(-6), desc: "Bike EMI", method: "Auto-debit" },
      { id: uid(), type: "expense", amount: 649, category: "Subscriptions", date: daysFromNow(-10), desc: "Netflix", method: "Card" },
      { id: uid(), type: "expense", amount: 150, category: "Subscriptions", date: daysFromNow(-12), desc: "Spotify", method: "Card" },
      { id: uid(), type: "income", amount: 30000, category: "Salary", date: daysFromNow(-15), desc: "Monthly salary", method: "Bank Transfer" },
      { id: uid(), type: "expense", amount: 900, category: "Food", date: daysFromNow(-16), desc: "Weekend dinners", method: "UPI" },
      { id: uid(), type: "expense", amount: 2200, category: "Travel", date: daysFromNow(-18), desc: "Cab rides", method: "UPI" },
    ],
    moneyOwed: [
      { id: uid(), person: "Rahul", amount: 500, date: daysFromNow(-7), expectedDate: daysFromNow(2), status: "Pending", notes: "Lent for concert tickets" },
    ],
    bills: [
      { id: uid(), name: "Electricity Bill", amount: 1400, dueDate: daysFromNow(4) },
      { id: uid(), name: "Phone Recharge", amount: 599, dueDate: daysFromNow(9) },
      { id: uid(), name: "Broadband", amount: 799, dueDate: daysFromNow(14) },
    ],
    subscriptions: [
      { id: uid(), name: "Netflix", monthly: 649, renewal: daysFromNow(20), category: "Entertainment", status: "keep" },
      { id: uid(), name: "Spotify", monthly: 150, renewal: daysFromNow(6), category: "Entertainment", status: "keep" },
      { id: uid(), name: "Amazon Prime", monthly: 0, yearly: 1499, renewal: daysFromNow(150), category: "Shopping", status: "review" },
    ],
    loans: [
      { id: uid(), name: "Bike Loan", total: 90000, emi: 3000, remaining: 42000, dueDate: daysFromNow(6), installmentsLeft: 14 },
    ],
    goals: [
      { id: uid(), name: "New Phone", target: 40000, current: 8000, targetDate: daysFromNow(180) },
      { id: uid(), name: "Emergency Fund", target: 60000, current: 4000, targetDate: daysFromNow(365) },
    ],
    notifications: [
      { id: uid(), text: "Rahul owes you ₹500 — expected in 2 days.", severity: "info", date: now },
      { id: uid(), text: "Electricity Bill of ₹1,400 is due in 4 days.", severity: "warning", date: now },
      { id: uid(), text: "Your food spending increased 18% vs last month.", severity: "warning", date: now },
    ],
    chatHistory: [],
    settings: { language: "en", bankConnected: false },
  };
}

function buildEmptyState(profile) {
  return {
    onboarded: true,
    demoMode: false,
    mode: "manual",
    profile,
    balance: Number(profile.currentBalance) || 0,
    transactions: [],
    moneyOwed: [],
    bills: [],
    subscriptions: [],
    loans: [],
    goals: [],
    notifications: [{ id: uid(), text: "Welcome to SAVE CASH! Add a transaction to get started.", severity: "info", date: todayISO() }],
    chatHistory: [],
    settings: { language: "en", bankConnected: false },
  };
}

/* ============================================================
   FINANCIAL ENGINE — deterministic, no invented facts
   ============================================================ */

function monthlyCommitted(state) {
  const p = state.profile;
  const emi = (state.loans || []).reduce((s, l) => s + (Number(l.emi) || 0), 0) || Number(p.emiPayments) || 0;
  const subs = (state.subscriptions || []).reduce((s, sub) => s + (Number(sub.monthly) || (Number(sub.yearly) || 0) / 12), 0) || Number(p.monthlySubscriptions) || 0;
  const rent = Number(p.monthlyRent) || 0;
  const expenses = Number(p.monthlyExpenses) || 0;
  const savingsTarget = Number(p.savingsTarget) || 0;
  return { emi, subs, rent, expenses, savingsTarget, total: emi + subs + rent + expenses + savingsTarget };
}

function upcomingBillsSum(state, withinDays = 14) {
  return (state.bills || [])
    .filter((b) => {
      const d = (new Date(b.dueDate) - new Date()) / 86400000;
      return d >= -1 && d <= withinDays;
    })
    .reduce((s, b) => s + Number(b.amount || 0), 0);
}

function expectedMoneySum(state) {
  return (state.moneyOwed || [])
    .filter((m) => m.status !== "Received")
    .reduce((s, m) => s + (Number(m.amount) || 0) * (m.status === "Partially received" ? 0.5 : 1), 0);
}

function emergencyReserveTarget(state) {
  const p = state.profile;
  return (Number(p.monthlyExpenses) || 0) * 3;
}

function emergencySaved(state) {
  const goal = (state.goals || []).find((g) => /emergency/i.test(g.name));
  return goal ? Number(goal.current) || 0 : Math.min(Number(state.profile.existingSavings) || 0, emergencyReserveTarget(state));
}

// Safe-to-spend: actual balance minus a near-term reserve for bills/EMI/savings commitments.
function computeSafeToSpend(state) {
  const c = monthlyCommitted(state);
  const bills = upcomingBillsSum(state, 14);
  const dailyCommitted = c.total / 30;
  const nearTermReserve = bills + dailyCommitted * 10; // ~10 days of committed obligations
  const safe = Math.max(0, state.balance - nearTermReserve);
  return { safe, nearTermReserve, bills, dailyCommitted, committed: c };
}

function computeHealthScore(state) {
  const p = state.profile;
  const income = Number(p.monthlyIncome) || 1;
  const c = monthlyCommitted(state);
  const savingsRate = Math.max(0, Math.min(1, (c.savingsTarget) / income));
  const expenseRatio = Math.max(0, Math.min(1, (c.expenses + c.rent) / income));
  const debtRatio = Math.max(0, Math.min(1, c.emi / income));
  const reserveTarget = emergencyReserveTarget(state) || 1;
  const reserveRatio = Math.max(0, Math.min(1, emergencySaved(state) / reserveTarget));
  const consistency = state.transactions.length > 3 ? 0.8 : 0.5;

  const savingsScore = savingsRate * 100 * 1.3;
  const expenseScore = (1 - expenseRatio) * 100;
  const debtScore = (1 - debtRatio) * 100;
  const reserveScore = reserveRatio * 100;
  const consistencyScore = consistency * 100;

  const overall = Math.round(
    Math.min(100, savingsScore) * 0.25 +
    Math.max(0, expenseScore) * 0.25 +
    Math.max(0, debtScore) * 0.2 +
    reserveScore * 0.2 +
    consistencyScore * 0.1
  );

  return {
    overall: Math.max(0, Math.min(100, overall)),
    breakdown: {
      "Savings Rate": Math.round(Math.min(100, savingsScore)),
      "Expense Control": Math.round(Math.max(0, expenseScore)),
      "Debt Burden": Math.round(Math.max(0, debtScore)),
      "Emergency Reserve": Math.round(reserveScore),
      "Consistency": Math.round(consistencyScore),
    },
  };
}

function predictFutureBalance(state, daysList = [7, 15, 30, 60]) {
  const c = monthlyCommitted(state);
  const dailyBurn = (c.expenses + c.rent) / 30;
  const dailyEmi = c.emi / 30;
  const dailySavings = c.savingsTarget / 30;
  const p = state.profile;
  const dailyIncome = (Number(p.monthlyIncome) || 0) / 30;

  return daysList.map((d) => {
    const billsWithin = (state.bills || []).filter((b) => {
      const diff = (new Date(b.dueDate) - new Date()) / 86400000;
      return diff >= 0 && diff <= d;
    }).reduce((s, b) => s + Number(b.amount || 0), 0);

    const projected = state.balance
      + dailyIncome * d
      - dailyBurn * d
      - dailyEmi * d
      - billsWithin;
    return { day: d, label: `${d}d`, balance: Math.round(projected) };
  });
}

function evaluatePurchase(state, price) {
  const { safe, nearTermReserve, bills, committed } = computeSafeToSpend(state);
  const cautionCeiling = safe + nearTermReserve * 0.5;
  let level, title, message;

  if (price <= safe * 0.6) {
    level = "safe";
    title = "SAFE TO BUY";
    message = `You have ${fmt(state.balance)} available. After setting aside ${fmt(Math.round(nearTermReserve))} for upcoming bills, EMI and your savings target, this ${fmt(price)} purchase comfortably fits your safe spending range.`;
  } else if (price <= cautionCeiling) {
    level = "caution";
    title = "BUY WITH CAUTION";
    message = `This ${fmt(price)} purchase is possible, but it will eat into the buffer you'd normally keep for bills, EMI and savings. Your safe-to-spend right now is about ${fmt(Math.round(safe))}.`;
  } else {
    level = "risk";
    title = "HIGH RISK – WAIT / AVOID";
    message = `You currently have ${fmt(state.balance)} available. After ${fmt(Math.round(nearTermReserve))} in near-term bills, EMI and savings commitments, your safe-to-spend is only ${fmt(Math.round(safe))} — well below the ${fmt(price)} needed. Buying this now may affect your financial safety.`;
  }

  const afterPurchase = state.balance - price;
  const predicted = predictFutureBalance({ ...state, balance: afterPurchase }, [7, 30]);

  return {
    level, title, message,
    safe: Math.round(safe),
    nearTermReserve: Math.round(nearTermReserve),
    bills: Math.round(bills),
    committed,
    afterPurchase,
    predicted7: predicted[0].balance,
    predicted30: predicted[1].balance,
  };
}

function computeMoneyDNA(state) {
  const tx = state.transactions.filter((t) => t.type === "expense");
  const total = tx.reduce((s, t) => s + t.amount, 0) || 1;
  const byCat = {};
  tx.forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
  const weekendSpend = tx.filter((t) => [0, 6].includes(new Date(t.date).getDay())).reduce((s, t) => s + t.amount, 0);
  const smallFrequent = tx.filter((t) => t.amount < 300).length;
  const shoppingShare = (byCat.Shopping || 0) / total;
  const foodShare = (byCat.Food || 0) / total;
  const c = monthlyCommitted(state);
  const savingsRate = c.savingsTarget / (Number(state.profile.monthlyIncome) || 1);

  let type = "Smart Saver";
  let reason = "You consistently keep spending below income and stay on top of your savings target.";
  let recs = ["Keep automating transfers to your goals.", "Review subscriptions quarterly to stay lean."];

  if (savingsRate >= 0.2 && shoppingShare < 0.25) {
    type = "Goal-Oriented Saver";
    reason = "A meaningful share of your income is consistently set aside toward your savings goals.";
    recs = ["Consider increasing your goal contribution when income rises.", "Automate transfers right after payday."];
  } else if (weekendSpend / total > 0.4) {
    type = "Weekend Spender";
    reason = "A large share of your spending happens on Saturdays and Sundays.";
    recs = ["Set a soft weekend spending cap.", "Plan free or low-cost weekend activities."];
  } else if (smallFrequent > 5) {
    type = "Convenience Spender";
    reason = "Many small, frequent purchases add up quietly over the month.";
    recs = ["Track small UPI payments for one week to see the total.", "Batch errands to reduce impulse taps."];
  } else if (shoppingShare > 0.35) {
    type = "Impulse Spender";
    reason = "Shopping makes up a large share of your recent spending compared to other categories.";
    recs = ["Try a 24-hour wait rule before non-essential purchases.", "Use the What-If Simulator before big buys."];
  } else if (foodShare > 0.35) {
    type = "Convenience Spender";
    reason = "Food delivery and dining make up a large share of recent spending.";
    recs = ["Set a weekly food-delivery budget.", "Plan 2-3 home-cooked meals to balance it out."];
  }

  return { type, reason, recs, byCat };
}

function spendingInsights(state) {
  const insights = [];
  const tx = state.transactions;
  const now = new Date();
  const thisMonth = tx.filter((t) => t.type === "expense" && new Date(t.date).getMonth() === now.getMonth());
  const lastMonth = tx.filter((t) => t.type === "expense" && new Date(t.date).getMonth() === (now.getMonth() + 11) % 12);
  const catSum = (arr, cat) => arr.filter((t) => t.category === cat).reduce((s, t) => s + t.amount, 0);

  CATEGORIES.forEach((cat) => {
    const cur = catSum(thisMonth, cat);
    const prev = catSum(lastMonth, cat);
    if (prev > 0 && cur > 0) {
      const change = Math.round(((cur - prev) / prev) * 100);
      if (Math.abs(change) >= 15) {
        insights.push(`Your ${cat.toLowerCase()} spending ${change > 0 ? "increased" : "decreased"} by ${Math.abs(change)}% vs last month.`);
      }
    }
  });

  const weekend = tx.filter((t) => t.type === "expense" && [0, 6].includes(new Date(t.date).getDay())).reduce((s, t) => s + t.amount, 0);
  const weekday = tx.filter((t) => t.type === "expense" && ![0, 6].includes(new Date(t.date).getDay())).reduce((s, t) => s + t.amount, 0);
  if (weekend > weekday * 0.5) insights.push("You tend to spend more on weekends than on weekdays.");

  const subsTotal = (state.subscriptions || []).reduce((s, x) => s + (x.monthly || (x.yearly || 0) / 12), 0);
  if (subsTotal > 0) insights.push(`Your active subscriptions cost about ${fmt(subsTotal)}/month.`);

  if (insights.length === 0) insights.push("Add a few more transactions and SAVE CASH will start surfacing spending patterns here.");
  return insights;
}

function dangerAlerts(state) {
  const alerts = [];
  const pred = predictFutureBalance(state, [7, 30]);
  if (pred[0].balance < 0) alerts.push({ text: "You may run low on money before your next income arrives.", severity: "high" });
  const bills30 = upcomingBillsSum(state, 30);
  const income = Number(state.profile.monthlyIncome) || 0;
  if (bills30 > income * 0.6) alerts.push({ text: "Your upcoming bills are high relative to your expected income.", severity: "high" });
  const c = monthlyCommitted(state);
  if (pred[1].balance < c.savingsTarget) alerts.push({ text: "Your current spending pace may prevent you from reaching your savings target.", severity: "medium" });
  const last7 = state.transactions.filter((t) => t.type === "expense" && (new Date() - new Date(t.date)) / 86400000 <= 7).reduce((s, t) => s + t.amount, 0);
  if (last7 > (c.expenses / 4) * 1.4) alerts.push({ text: "Your spending is unusually high this week.", severity: "medium" });
  return alerts;
}

function checkScamText(text) {
  const t = text.toLowerCase();
  const redFlags = [
    { re: /otp|one[-\s]?time password/, label: "Asks for an OTP" },
    { re: /pin\b/, label: "Asks for a PIN" },
    { re: /urgent|immediately|act now|last chance|blocked|suspend/, label: "Creates artificial urgency" },
    { re: /refund|cashback|won|prize|lottery/, label: "Unexpected money / prize framing" },
    { re: /click.*link|http:\/\/|bit\.ly|tinyurl/, label: "Contains a suspicious link" },
    { re: /kyc|verify.*account|update.*bank/, label: "Asks to 'verify' or 'update' bank details" },
    { re: /pay.*first|advance.*fee|processing fee/, label: "Requests advance payment" },
    { re: /family|relative|emergency.*need money/, label: "Impersonates a relative in distress" },
    { re: /screen.*share|anydesk|teamviewer|quick support/, label: "Requests remote screen access" },
  ];
  const hits = redFlags.filter((f) => f.re.test(t));
  let level = "low", title = "Low Risk";
  if (hits.length >= 3) { level = "high"; title = "High Scam Risk"; }
  else if (hits.length >= 1) { level = "medium"; title = "Suspicious"; }
  return {
    level, title,
    flags: hits.map((h) => h.label),
    note: "This is an automated risk assessment based on common scam patterns — it is not a certainty. When in doubt, verify independently through official channels before sending money or sharing details.",
  };
}

/* ============================================================
   Small UI primitives
   ============================================================ */

function Card({ children, style, className = "" }) {
  return (
    <div className={className} style={{ background: COLORS.card, borderRadius: 18, boxShadow: "0 1px 2px rgba(11,21,51,0.04), 0 8px 24px rgba(11,21,51,0.06)", padding: 20, ...style }}>
      {children}
    </div>
  );
}

function Pill({ children, tone = "slate" }) {
  const map = {
    safe: { bg: COLORS.safeSoft, fg: COLORS.safe },
    caution: { bg: COLORS.cautionSoft, fg: COLORS.caution },
    risk: { bg: COLORS.riskSoft, fg: COLORS.risk },
    signal: { bg: COLORS.signalSoft, fg: COLORS.signal },
    slate: { bg: "#F1F3F8", fg: COLORS.slate },
  };
  const c = map[tone] || map.slate;
  return (
    <span style={{ background: c.bg, color: c.fg, fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 4, letterSpacing: 0.2 }}>
      {children}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, tone = "signal", sub }) {
  const map = { safe: COLORS.safe, caution: COLORS.caution, risk: COLORS.risk, signal: COLORS.signal, ink: COLORS.ink };
  return (
    <Card style={{ minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: (map[tone] || COLORS.signal) + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={17} color={map[tone] || COLORS.signal} />
        </div>
        <div style={{ fontSize: 12.5, color: COLORS.slate, fontWeight: 600 }}>{label}</div>
      </div>
      <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.ink, fontVariantNumeric: "tabular-nums" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: COLORS.slate, marginTop: 4 }}>{sub}</div>}
    </Card>
  );
}

function SectionTitle({ children, action }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, color: COLORS.ink, margin: 0 }}>{children}</h2>
      {action}
    </div>
  );
}

function Button({ children, onClick, variant = "primary", style, disabled, type = "button" }) {
  const base = { border: "none", borderRadius: 12, padding: "10px 16px", fontWeight: 700, fontSize: 13.5, cursor: disabled ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: 8, transition: "transform .12s ease, opacity .12s ease", opacity: disabled ? 0.5 : 1 };
  const variants = {
    primary: { background: COLORS.signal, color: "#fff" },
    ghost: { background: "transparent", color: COLORS.ink, border: `1px solid ${COLORS.line}` },
    danger: { background: COLORS.riskSoft, color: COLORS.risk },
    subtle: { background: "#F1F3F8", color: COLORS.ink },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} style={{ ...base, ...variants[variant], ...style }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = "scale(0.97)"; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}>
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: COLORS.slate, marginBottom: 6 }}>{label}</div>
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 10,
  border: `1px solid ${COLORS.line}`, fontSize: 14, background: "#FAFBFD", color: COLORS.ink, outline: "none",
};

function TextInput(props) { return <input {...props} style={{ ...inputStyle, ...(props.style || {}) }} />; }
function Select({ options, ...props }) {
  return (
    <select {...props} style={{ ...inputStyle, ...(props.style || {}) }}>
      {options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
    </select>
  );
}

/* ---------------- Verdict dial (signature element) ---------------- */
function VerdictDial({ level, price, safe }) {
  const angleFor = (lv) => ({ safe: -60, caution: 0, risk: 60 }[lv]);
  const angle = angleFor(level);
  const color = { safe: COLORS.safe, caution: COLORS.caution, risk: COLORS.risk }[level];
  return (
    <svg viewBox="0 0 260 160" width="100%" height="auto" style={{ maxWidth: 260 }}>
      <defs>
        <linearGradient id="dialGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={COLORS.risk} />
          <stop offset="50%" stopColor={COLORS.caution} />
          <stop offset="100%" stopColor={COLORS.safe} />
        </linearGradient>
      </defs>
      <path d="M 20 140 A 110 110 0 0 1 240 140" fill="none" stroke="url(#dialGrad)" strokeWidth="18" strokeLinecap="round" />
      <g transform={`rotate(${angle} 130 140)`}>
        <line x1="130" y1="140" x2="130" y2="42" stroke={COLORS.ink} strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="130" cy="140" r="9" fill={COLORS.ink} />
      <text x="130" y="120" textAnchor="middle" fontSize="13" fontWeight="700" fill={color} fontFamily="'Space Grotesk', sans-serif">
        {level === "safe" ? "SAFE" : level === "caution" ? "CAUTION" : "HIGH RISK"}
      </text>
    </svg>
  );
}

/* ============================================================
   Landing / Auth / Onboarding
   ============================================================ */

function Landing({ onGetStarted, onTryDemo, lang, setLang, t }) {
  return (
    <div style={{ minHeight: "100vh", background: `radial-gradient(1200px 500px at 80% -10%, ${COLORS.signalSoft}, transparent), ${COLORS.paper}` }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "24px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: COLORS.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PiggyBank size={18} color="#fff" />
            </div>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, color: COLORS.ink }}>SAVE CASH</span>
          </div>
          <LangPicker lang={lang} setLang={setLang} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 40, alignItems: "center" }} className="landing-grid">
          <div>
            <Pill tone="signal"><Sparkles size={12} /> AI-powered personal finance</Pill>
            <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 48, lineHeight: 1.05, fontWeight: 700, color: COLORS.ink, margin: "18px 0 12px" }}>
              {t("tagline")}.
            </h1>
            <p style={{ fontSize: 16.5, color: COLORS.slate, lineHeight: 1.6, maxWidth: 480 }}>
              Understand your money today. Predict your financial future. Before you spend, SAVE CASH tells you whether to buy, wait, or avoid it — using your real numbers, not guesses.
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
              <Button onClick={onGetStarted} style={{ padding: "13px 22px", fontSize: 14.5 }}>Get Started <ChevronRight size={16} /></Button>
              <Button onClick={onTryDemo} variant="ghost" style={{ padding: "13px 22px", fontSize: 14.5 }}>Try Demo</Button>
            </div>
            <div style={{ display: "flex", gap: 22, marginTop: 34 }}>
              {[["₹500", "starting balance"], ["🟢🟡🔴", "clear verdicts"], ["30-day", "predictions"]].map(([a, b]) => (
                <div key={b}>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 20, color: COLORS.ink }}>{a}</div>
                  <div style={{ fontSize: 12, color: COLORS.slate }}>{b}</div>
                </div>
              ))}
            </div>
          </div>
          <Card style={{ padding: 26 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: COLORS.slate, marginBottom: 4 }}>CAN I AFFORD THIS?</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: COLORS.ink, marginBottom: 14 }}>Headphones · ₹1,000</div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
              <VerdictDial level="risk" />
            </div>
            <div style={{ background: COLORS.riskSoft, borderRadius: 12, padding: 12, fontSize: 12.8, color: "#8A2A22", lineHeight: 1.5 }}>
              You have ₹500 available. ₹500 owed by Rahul hasn't arrived yet — buying now may affect your financial safety.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function LangPicker({ lang, setLang }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen((o) => !o)} style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: "8px 12px", cursor: "pointer", fontSize: 13, fontWeight: 600, color: COLORS.ink }}>
        <Globe size={15} /> {LANGS.find((l) => l.code === lang)?.label}
      </button>
      {open && (
        <div style={{ position: "absolute", right: 0, top: 42, background: "#fff", borderRadius: 12, boxShadow: "0 8px 30px rgba(11,21,51,0.15)", overflow: "hidden", zIndex: 20, minWidth: 140 }}>
          {LANGS.map((l) => (
            <div key={l.code} onClick={() => { setLang(l.code); setOpen(false); }} style={{ padding: "10px 14px", fontSize: 13.5, cursor: "pointer", background: l.code === lang ? COLORS.signalSoft : "transparent", color: COLORS.ink }}>
              {l.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AuthScreen({ onAuthed, onBack }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  return (
    <div style={{ minHeight: "100vh", background: COLORS.paper, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <Card style={{ width: 380, maxWidth: "100%" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: COLORS.slate, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, marginBottom: 16, padding: 0 }}>
          <ChevronLeft size={14} /> Back
        </button>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 700, color: COLORS.ink, margin: "0 0 4px" }}>
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h2>
        <p style={{ fontSize: 13, color: COLORS.slate, margin: "0 0 20px" }}>Manage your money with SAVE CASH.</p>

        <Button variant="ghost" style={{ width: "100%", justifyContent: "center", marginBottom: 14 }} onClick={() => onAuthed()}>
          <svg width="16" height="16" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.7 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.6 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.3 0 10.1-2 13.7-5.4l-6.3-5.3C29.4 35 26.8 36 24 36c-5.3 0-9.8-3.3-11.4-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1 3-3.2 5.4-6 6.9l6.3 5.3C39 37.4 44 31.2 44 24c0-1.3-.1-2.7-.4-3.5z" /></svg>
          Continue with Google
        </Button>

        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "6px 0 16px" }}>
          <div style={{ flex: 1, height: 1, background: COLORS.line }} /><span style={{ fontSize: 11.5, color: COLORS.slate }}>OR</span><div style={{ flex: 1, height: 1, background: COLORS.line }} />
        </div>

        <Field label="Email">
          <div style={{ position: "relative" }}>
            <Mail size={15} style={{ position: "absolute", left: 12, top: 12, color: COLORS.slate }} />
            <TextInput type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ paddingLeft: 34 }} />
          </div>
        </Field>
        <Field label="Password">
          <div style={{ position: "relative" }}>
            <Lock size={15} style={{ position: "absolute", left: 12, top: 12, color: COLORS.slate }} />
            <TextInput type="password" placeholder="••••••••" style={{ paddingLeft: 34 }} />
          </div>
        </Field>

        {mode === "login" && <div style={{ textAlign: "right", marginBottom: 14 }}><a style={{ fontSize: 12.5, color: COLORS.signal, cursor: "pointer" }}>Forgot password?</a></div>}

        <Button style={{ width: "100%", justifyContent: "center" }} onClick={() => onAuthed()}>
          {mode === "login" ? "Log In" : "Sign Up"}
        </Button>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: COLORS.slate }}>
          {mode === "login" ? "New to SAVE CASH? " : "Already have an account? "}
          <a onClick={() => setMode(mode === "login" ? "signup" : "login")} style={{ color: COLORS.signal, cursor: "pointer", fontWeight: 700 }}>
            {mode === "login" ? "Sign up" : "Log in"}
          </a>
        </div>
        <p style={{ fontSize: 11, color: COLORS.slate, marginTop: 18, lineHeight: 1.5 }}>
          This is a prototype. No real credentials are stored — never enter a real bank password, OTP or PIN here.
        </p>
      </Card>
    </div>
  );
}

function Onboarding({ onComplete, onSkipDemo }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "", ageRange: "25-34", occupation: "", monthlyIncome: "", currentBalance: "",
    existingSavings: "", monthlyRent: "", emiPayments: "", existingLoans: "",
    monthlyExpenses: "", monthlySubscriptions: "", savingsTarget: "",
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const steps = [
    { title: "About you", fields: ["name", "ageRange", "occupation"] },
    { title: "Income & balance", fields: ["monthlyIncome", "currentBalance", "existingSavings"] },
    { title: "Commitments", fields: ["monthlyRent", "emiPayments", "existingLoans"] },
    { title: "Spending & goals", fields: ["monthlyExpenses", "monthlySubscriptions", "savingsTarget"] },
  ];
  const labels = {
    name: "Full Name", ageRange: "Age Range", occupation: "Occupation", monthlyIncome: "Monthly Income (₹)",
    currentBalance: "Current Balance (₹)", existingSavings: "Existing Savings (₹)", monthlyRent: "Monthly Rent (₹)",
    emiPayments: "EMI Payments (₹/month)", existingLoans: "Existing Loans (describe, optional)",
    monthlyExpenses: "Regular Monthly Expenses (₹)", monthlySubscriptions: "Monthly Subscriptions (₹)",
    savingsTarget: "Monthly Savings Target (₹)",
  };
  const isLast = step === steps.length - 1;

  return (
    <div style={{ minHeight: "100vh", background: COLORS.paper, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <Card style={{ width: 460, maxWidth: "100%" }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
          {steps.map((_, i) => <div key={i} style={{ height: 4, flex: 1, borderRadius: 4, background: i <= step ? COLORS.signal : COLORS.line }} />)}
        </div>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: COLORS.ink, margin: "0 0 2px" }}>{steps[step].title}</h2>
        <p style={{ fontSize: 12.5, color: COLORS.slate, margin: "0 0 18px" }}>Step {step + 1} of {steps.length} — you can edit these anytime in Settings.</p>

        {steps[step].fields.map((k) => (
          <Field key={k} label={labels[k]}>
            {k === "ageRange" ? (
              <Select value={form[k]} onChange={set(k)} options={["18-24", "25-34", "35-44", "45-54", "55+"]} />
            ) : (
              <TextInput type={k.match(/income|balance|savings|rent|emi|expenses|subscriptions|target/i) ? "number" : "text"} value={form[k]} onChange={set(k)} placeholder={k === "existingLoans" ? "e.g. Bike loan, ₹42,000 remaining" : ""} />
            )}
          </Field>
        ))}

        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          {step > 0 && <Button variant="ghost" onClick={() => setStep((s) => s - 1)}><ChevronLeft size={14} /> Back</Button>}
          <div style={{ flex: 1 }} />
          <Button variant="subtle" onClick={onSkipDemo}>Try Demo instead</Button>
          <Button onClick={() => (isLast ? onComplete(form) : setStep((s) => s + 1))}>
            {isLast ? "Finish" : "Next"} <ChevronRight size={14} />
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ModePicker({ onPick }) {
  return (
    <div style={{ minHeight: "100vh", background: COLORS.paper, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ maxWidth: 640 }}>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 700, textAlign: "center", color: COLORS.ink, marginBottom: 6 }}>How would you like to manage your financial data?</h2>
        <p style={{ textAlign: "center", color: COLORS.slate, fontSize: 13.5, marginBottom: 24 }}>You can switch anytime from Settings.</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="mode-grid">
          <Card style={{ cursor: "pointer" }}>
            <Landmark size={22} color={COLORS.signal} />
            <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", margin: "10px 0 6px", color: COLORS.ink }}>Connect Bank Account</h3>
            <p style={{ fontSize: 12.8, color: COLORS.slate, lineHeight: 1.5 }}>Consent-based data sharing through a supported provider. We never ask for passwords, OTPs or PINs, and you can disconnect anytime.</p>
            <Button style={{ marginTop: 12 }} variant="ghost" onClick={() => onPick("bank")}>Connect (requires provider setup)</Button>
          </Card>
          <Card style={{ cursor: "pointer" }}>
            <Wallet size={22} color={COLORS.safe} />
            <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", margin: "10px 0 6px", color: COLORS.ink }}>Manual Mode</h3>
            <p style={{ fontSize: 12.8, color: COLORS.slate, lineHeight: 1.5 }}>Log balance, income, expenses, and money owed yourself. The full app works end-to-end in Manual Mode.</p>
            <Button style={{ marginTop: 12 }} onClick={() => onPick("manual")}>Use Manual Mode</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Layout: Sidebar / TopBar / Mobile nav
   ============================================================ */

const NAV = [
  { key: "dashboard", label: "dashboard", icon: Home },
  { key: "transactions", label: "transactions", icon: Receipt },
  { key: "owed", label: "moneyOwed", icon: Users },
  { key: "budget", label: "budget", icon: Wallet },
  { key: "goals", label: "goals", icon: Target },
  { key: "predictions", label: "predictions", icon: TrendingUp },
  { key: "afford", label: "afford", icon: ShoppingBag },
  { key: "whatif", label: "whatif", icon: Sliders },
  { key: "moneydna", label: "moneydna", icon: Fingerprint },
  { key: "health", label: "health", icon: HeartPulse },
  { key: "subs", label: "subs", icon: RefreshCw },
  { key: "loans", label: "loans", icon: Landmark },
  { key: "scam", label: "scam", icon: ShieldAlert },
  { key: "reports", label: "reports", icon: FileText },
  { key: "assistant", label: "assistant", icon: MessageCircle },
  { key: "settings", label: "settings", icon: Settings },
];

const MOBILE_NAV = ["dashboard", "transactions", "afford", "assistant", "settings"];

function Sidebar({ page, setPage, t, collapsed, setCollapsed }) {
  return (
    <div style={{
      width: collapsed ? 72 : 224, flexShrink: 0, background: COLORS.ink, minHeight: "100vh",
      display: "flex", flexDirection: "column", padding: "18px 12px", transition: "width .18s ease",
      position: "sticky", top: 0,
    }} className="sidebar-desktop">
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 6px", marginBottom: 22 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: COLORS.signal, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <PiggyBank size={16} color="#fff" />
        </div>
        {!collapsed && <span style={{ color: "#fff", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15 }}>SAVE CASH</span>}
        <button onClick={() => setCollapsed((c) => !c)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#8993B8", cursor: "pointer", padding: 4 }}>
          <Menu size={16} />
        </button>
      </div>
      <div style={{ overflowY: "auto", flex: 1 }}>
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = page === n.key;
          return (
            <div key={n.key} onClick={() => setPage(n.key)} title={t(n.label)}
              style={{
                display: "flex", alignItems: "center", gap: 12, padding: "10px 10px", borderRadius: 10, cursor: "pointer",
                background: active ? "rgba(47,95,255,0.18)" : "transparent", color: active ? "#fff" : "#9AA4C7",
                marginBottom: 2, fontSize: 13.2, fontWeight: active ? 700 : 500,
              }}>
              <Icon size={16} style={{ flexShrink: 0 }} />
              {!collapsed && <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t(n.label)}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TopBar({ profile, notifications, t, lang, setLang, onLogout }) {
  const [showNotif, setShowNotif] = useState(false);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, padding: "14px 20px", position: "sticky", top: 0, background: COLORS.paper + "F2", backdropFilter: "blur(6px)", zIndex: 10, borderBottom: `1px solid ${COLORS.line}` }}>
      <LangPicker lang={lang} setLang={setLang} />
      <div style={{ position: "relative" }}>
        <button onClick={() => setShowNotif((s) => !s)} style={{ position: "relative", background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 10, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Bell size={16} color={COLORS.ink} />
          {notifications.length > 0 && <span style={{ position: "absolute", top: -3, right: -3, width: 16, height: 16, borderRadius: 8, background: COLORS.risk, color: "#fff", fontSize: 9.5, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{notifications.length}</span>}
        </button>
        {showNotif && (
          <div style={{ position: "absolute", right: 0, top: 44, width: 300, background: "#fff", borderRadius: 14, boxShadow: "0 10px 40px rgba(11,21,51,0.18)", padding: 8, zIndex: 30, maxHeight: 320, overflowY: "auto" }}>
            {notifications.length === 0 && <div style={{ padding: 14, fontSize: 13, color: COLORS.slate }}>You're all caught up.</div>}
            {notifications.map((n) => (
              <div key={n.id} style={{ padding: "10px 10px", borderRadius: 10, fontSize: 12.8, color: COLORS.ink, display: "flex", gap: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, marginTop: 5, flexShrink: 0, background: n.severity === "warning" ? COLORS.caution : n.severity === "high" ? COLORS.risk : COLORS.signal }} />
                {n.text}
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#fff", border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: "6px 10px 6px 6px", cursor: "pointer" }} onClick={onLogout} title="Log out">
        <div style={{ width: 26, height: 26, borderRadius: "50%", background: COLORS.signalSoft, color: COLORS.signal, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12 }}>
          {(profile.name || "U")[0]}
        </div>
        <span style={{ fontSize: 12.8, fontWeight: 600, color: COLORS.ink }}>{profile.name || "User"}</span>
        <LogOut size={13} color={COLORS.slate} />
      </div>
    </div>
  );
}

function MobileNav({ page, setPage, t }) {
  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff", borderTop: `1px solid ${COLORS.line}`, display: "flex", justifyContent: "space-around", padding: "8px 4px", zIndex: 40 }} className="mobile-nav">
      {MOBILE_NAV.map((key) => {
        const n = NAV.find((x) => x.key === key);
        const Icon = n.icon;
        const active = page === key;
        return (
          <div key={key} onClick={() => setPage(key)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, color: active ? COLORS.signal : COLORS.slate, cursor: "pointer", fontSize: 10, fontWeight: 700, flex: 1 }}>
            <Icon size={19} />
            <span style={{ maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t(n.label)}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   Empty state
   ============================================================ */
function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <Card style={{ textAlign: "center", padding: "40px 24px" }}>
      <div style={{ width: 50, height: 50, borderRadius: 14, background: COLORS.signalSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
        <Icon size={22} color={COLORS.signal} />
      </div>
      <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", color: COLORS.ink, margin: "0 0 6px" }}>{title}</h3>
      <p style={{ fontSize: 13, color: COLORS.slate, maxWidth: 340, margin: "0 auto 14px", lineHeight: 1.5 }}>{body}</p>
      {action}
    </Card>
  );
}

/* ============================================================
   PAGES
   ============================================================ */

function DashboardPage({ state, setPage, t }) {
  const expected = expectedMoneySum(state);
  const { safe } = computeSafeToSpend(state);
  const health = computeHealthScore(state);
  const c = monthlyCommitted(state);
  const pred = predictFutureBalance(state);
  const upcoming30 = upcomingBillsSum(state, 30);
  const recent = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const catData = CATEGORIES.map((cat) => ({
    name: cat, value: state.transactions.filter((x) => x.type === "expense" && x.category === cat).reduce((s, x) => s + x.amount, 0),
  })).filter((d) => d.value > 0);

  const balTrend = useMemo(() => {
    let bal = state.balance;
    const events = [...state.transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    const points = [{ date: "start", balance: Math.max(0, bal - events.reduce((s, e) => s + (e.type === "income" ? e.amount : -e.amount), 0)) }];
    let running = points[0].balance;
    events.forEach((e) => {
      running += e.type === "income" ? e.amount : -e.amount;
      points.push({ date: new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }), balance: Math.round(running) });
    });
    return points.slice(-8);
  }, [state.transactions, state.balance]);

  const riskPie = [
    { name: "Safe to Spend", value: Math.max(0, safe), color: COLORS.safe },
    { name: "Caution", value: Math.max(0, Math.round(computeSafeToSpend(state).nearTermReserve * 0.5)), color: COLORS.caution },
    { name: "Reserved", value: Math.max(0, Math.round(computeSafeToSpend(state).nearTermReserve * 0.5)), color: COLORS.risk },
  ];

  return (
    <div>
      <SectionTitle>Welcome back, {state.profile.name || "there"} 👋</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 16 }} className="grid-4">
        <StatCard icon={Wallet} label="Current Balance" value={fmt(state.balance)} tone="ink" />
        <StatCard icon={ArrowDownRight} label="Expected Money" value={fmt(expected)} tone="caution" sub="Not yet received" />
        <StatCard icon={ArrowUpRight} label="Monthly Income" value={fmt(state.profile.monthlyIncome)} tone="safe" />
        <StatCard icon={Receipt} label="Monthly Expenses" value={fmt(c.expenses + c.rent)} tone="risk" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }} className="grid-4">
        <StatCard icon={PiggyBank} label="Monthly Savings" value={fmt(Math.max(0, state.profile.monthlyIncome - c.expenses - c.rent - c.emi - c.subs))} tone="safe" />
        <StatCard icon={Target} label="Savings Target" value={fmt(c.savingsTarget)} tone="signal" />
        <StatCard icon={HeartPulse} label="Financial Health" value={`${health.overall}/100`} tone={health.overall >= 70 ? "safe" : health.overall >= 45 ? "caution" : "risk"} />
        <StatCard icon={Calendar} label="Upcoming Bills (30d)" value={fmt(upcoming30)} tone="caution" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 16 }} className="grid-2">
        <Card>
          <SectionTitle>Balance trend & 30-day prediction</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={[...balTrend.map((b) => ({ label: b.date, balance: b.balance })), ...pred.map((p) => ({ label: p.label, balance: p.balance }))]}>
              <defs>
                <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.signal} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={COLORS.signal} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={COLORS.line} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: COLORS.slate }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.slate }} axisLine={false} tickLine={false} width={54} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Area type="monotone" dataKey="balance" stroke={COLORS.signal} strokeWidth={2.5} fill="url(#balGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SectionTitle>Safe / Medium / Risk</SectionTitle>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={riskPie} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3}>
                {riskPie.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v) => fmt(v)} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: "center", fontSize: 12.5, color: COLORS.slate }}>Safe to spend right now: <b style={{ color: COLORS.ink }}>{fmt(safe)}</b></div>
          <Button style={{ width: "100%", justifyContent: "center", marginTop: 12 }} onClick={() => setPage("afford")}>Can I Afford Something? <ChevronRight size={14} /></Button>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="grid-2">
        <Card>
          <SectionTitle>Category spending</SectionTitle>
          {catData.length === 0 ? <p style={{ fontSize: 13, color: COLORS.slate }}>No expenses logged yet.</p> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={catData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 11.5, fill: COLORS.slate }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => fmt(v)} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {catData.map((d, i) => <Cell key={i} fill={CAT_COLORS[d.name]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card>
          <SectionTitle action={<a onClick={() => setPage("transactions")} style={{ fontSize: 12.5, color: COLORS.signal, cursor: "pointer", fontWeight: 700 }}>View all</a>}>Recent transactions</SectionTitle>
          {recent.length === 0 ? <p style={{ fontSize: 13, color: COLORS.slate }}>No transactions yet.</p> : recent.map((tx) => (
            <div key={tx.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${COLORS.line}` }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.ink }}>{tx.desc || tx.category}</div>
                <div style={{ fontSize: 11.5, color: COLORS.slate }}>{tx.category} · {tx.date}</div>
              </div>
              <div style={{ fontWeight: 700, color: tx.type === "income" ? COLORS.safe : COLORS.ink }}>{tx.type === "income" ? "+" : "-"}{fmt(tx.amount)}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function TransactionsPage({ state, addTransaction, removeTransaction }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "expense", amount: "", category: "Food", date: todayISO(), desc: "", method: "UPI" });
  const [filterCat, setFilterCat] = useState("All");
  const list = [...state.transactions].filter((t) => filterCat === "All" || t.category === filterCat).sort((a, b) => new Date(b.date) - new Date(a.date));

  const submit = () => {
    if (!form.amount) return;
    addTransaction({ ...form, amount: Number(form.amount), id: uid() });
    setForm({ type: "expense", amount: "", category: "Food", date: todayISO(), desc: "", method: "UPI" });
    setOpen(false);
  };

  return (
    <div>
      <SectionTitle action={<Button onClick={() => setOpen((o) => !o)}><Plus size={14} /> Add Transaction</Button>}>Transactions</SectionTitle>

      {open && (
        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }} className="grid-3">
            <Field label="Type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} options={[{ value: "expense", label: "Expense" }, { value: "income", label: "Income" }]} />
            </Field>
            <Field label="Amount (₹)"><TextInput type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
            <Field label="Category"><Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} options={form.type === "income" ? ["Salary", "Freelance", "Refund", "Other"] : CATEGORIES} /></Field>
            <Field label="Date"><TextInput type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Merchant / description"><TextInput value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></Field>
            <Field label="Payment method"><Select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} options={["UPI", "Card", "Cash", "Bank Transfer", "Auto-debit"]} /></Field>
          </div>
          <Button onClick={submit}>Save Transaction</Button>
        </Card>
      )}

      <div style={{ marginBottom: 12 }}>
        <Select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} options={["All", ...CATEGORIES]} style={{ width: 200 }} />
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Receipt} title="No transactions" body="Add your first expense or income entry to start tracking." action={<Button onClick={() => setOpen(true)}>Add Transaction</Button>} />
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          {list.map((tx) => (
            <div key={tx.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 18px", borderBottom: `1px solid ${COLORS.line}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: (CAT_COLORS[tx.category] || COLORS.slate) + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: CAT_COLORS[tx.category] || COLORS.slate }}>
                  {tx.category?.slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{tx.desc || tx.category}</div>
                  <div style={{ fontSize: 11.5, color: COLORS.slate }}>{tx.category} · {tx.date} · {tx.method}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ fontWeight: 700, color: tx.type === "income" ? COLORS.safe : COLORS.ink }}>{tx.type === "income" ? "+" : "-"}{fmt(tx.amount)}</div>
                <Trash2 size={15} color={COLORS.slate} style={{ cursor: "pointer" }} onClick={() => removeTransaction(tx.id)} />
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

function MoneyOwedPage({ state, addOwed, markReceived }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ person: "", amount: "", date: todayISO(), expectedDate: daysFromNow(7), notes: "" });
  const submit = () => {
    if (!form.person || !form.amount) return;
    addOwed({ ...form, amount: Number(form.amount), id: uid(), status: "Pending" });
    setForm({ person: "", amount: "", date: todayISO(), expectedDate: daysFromNow(7), notes: "" });
    setOpen(false);
  };
  const total = expectedMoneySum(state);
  return (
    <div>
      <SectionTitle action={<Button onClick={() => setOpen((o) => !o)}><Plus size={14} /> Add Entry</Button>}>Money Owed to Me</SectionTitle>
      <Card style={{ marginBottom: 16, background: COLORS.signalSoft }}>
        <div style={{ fontSize: 12.5, color: COLORS.slate, fontWeight: 700 }}>Total Expected Money</div>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 28, fontWeight: 700, color: COLORS.ink }}>{fmt(total)}</div>
        <div style={{ fontSize: 12, color: COLORS.slate, marginTop: 4 }}>Not counted as actual balance until received.</div>
      </Card>

      {open && (
        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }} className="grid-2">
            <Field label="Person"><TextInput value={form.person} onChange={(e) => setForm({ ...form, person: e.target.value })} /></Field>
            <Field label="Amount (₹)"><TextInput type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
            <Field label="Date lent"><TextInput type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Expected return date"><TextInput type="date" value={form.expectedDate} onChange={(e) => setForm({ ...form, expectedDate: e.target.value })} /></Field>
          </div>
          <Field label="Notes"><TextInput value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <Button onClick={submit}>Save</Button>
        </Card>
      )}

      {state.moneyOwed.length === 0 ? (
        <EmptyState icon={Users} title="Nobody owes you money" body="When you lend money to a friend or family member, log it here to track expected returns." />
      ) : state.moneyOwed.map((m) => (
        <Card key={m.id} style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, color: COLORS.ink }}>{m.person} owes you {fmt(m.amount)}</div>
              <div style={{ fontSize: 12, color: COLORS.slate, marginTop: 2 }}>Lent {m.date} · Expected {m.expectedDate}{m.notes ? ` · ${m.notes}` : ""}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Pill tone={m.status === "Received" ? "safe" : m.status === "Partially received" ? "caution" : "slate"}>{m.status}</Pill>
              {m.status !== "Received" && <Button variant="subtle" onClick={() => markReceived(m.id)}><Check size={13} /> Mark as Received</Button>}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function BudgetPage({ state }) {
  const c = monthlyCommitted(state);
  const income = Number(state.profile.monthlyIncome) || 0;
  const flexible = Math.max(0, income - c.rent - c.emi - c.subs - c.expenses - c.savingsTarget);
  const rows = [
    { label: "Essential (rent + bills)", value: c.rent + upcomingBillsSum(state, 30), color: COLORS.ink },
    { label: "Savings", value: c.savingsTarget, color: COLORS.safe },
    { label: "EMI / Loans", value: c.emi, color: COLORS.slate },
    { label: "Subscriptions", value: c.subs, color: "#7C3AED" },
    { label: "Lifestyle & other expenses", value: c.expenses, color: COLORS.caution },
    { label: "Flexible / unallocated", value: flexible, color: COLORS.signal },
  ];
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  const unrealistic = rows.reduce((s, r) => s + r.value, 0) > income;

  return (
    <div>
      <SectionTitle>Smart Budget Planner</SectionTitle>
      {unrealistic && (
        <Card style={{ background: COLORS.riskSoft, marginBottom: 16, display: "flex", gap: 10, alignItems: "center" }}>
          <AlertTriangle size={18} color={COLORS.risk} />
          <div style={{ fontSize: 13, color: "#8A2A22" }}>Your planned commitments exceed your monthly income. Consider adjusting rent, EMI, or your savings target.</div>
        </Card>
      )}
      <Card>
        <div style={{ fontSize: 12.5, color: COLORS.slate, fontWeight: 700, marginBottom: 4 }}>Monthly Income</div>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 700, color: COLORS.ink, marginBottom: 18 }}>{fmt(income)}</div>
        <div style={{ display: "flex", height: 14, borderRadius: 8, overflow: "hidden", marginBottom: 18 }}>
          {rows.map((r, i) => <div key={i} style={{ width: `${(r.value / total) * 100}%`, background: r.color }} />)}
        </div>
        {rows.map((r, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < rows.length - 1 ? `1px solid ${COLORS.line}` : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: COLORS.ink }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: r.color }} /> {r.label}
            </div>
            <div style={{ fontWeight: 700, color: COLORS.ink }}>{fmt(r.value)}</div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function GoalsPage({ state, addGoal, updateGoal }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", target: "", current: "", targetDate: daysFromNow(180) });
  const submit = () => {
    if (!form.name || !form.target) return;
    addGoal({ ...form, target: Number(form.target), current: Number(form.current) || 0, id: uid() });
    setForm({ name: "", target: "", current: "", targetDate: daysFromNow(180) });
    setOpen(false);
  };
  return (
    <div>
      <SectionTitle action={<Button onClick={() => setOpen((o) => !o)}><Plus size={14} /> New Goal</Button>}>Smart Savings Goals</SectionTitle>
      {open && (
        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }} className="grid-2">
            <Field label="Goal name"><TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Phone, Laptop, Travel..." /></Field>
            <Field label="Target amount (₹)"><TextInput type="number" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} /></Field>
            <Field label="Already saved (₹)"><TextInput type="number" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} /></Field>
            <Field label="Target date"><TextInput type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} /></Field>
          </div>
          <Button onClick={submit}>Create Goal</Button>
        </Card>
      )}
      {state.goals.length === 0 ? (
        <EmptyState icon={Target} title="No savings goals yet" body="Create a goal like Phone, Laptop or Emergency Fund — SAVE CASH will suggest a monthly saving amount." />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }} className="grid-2">
          {state.goals.map((g) => {
            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
            const months = Math.max(1, Math.round((new Date(g.targetDate) - new Date()) / (86400000 * 30)));
            const suggested = Math.max(0, Math.ceil((g.target - g.current) / months));
            return (
              <Card key={g.id}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <h3 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", color: COLORS.ink }}>{g.name}</h3>
                  <span style={{ fontSize: 12, color: COLORS.slate }}>by {g.targetDate}</span>
                </div>
                <div style={{ fontSize: 13, color: COLORS.slate, margin: "6px 0" }}>{fmt(g.current)} of {fmt(g.target)}</div>
                <div style={{ height: 10, borderRadius: 6, background: COLORS.line, overflow: "hidden", marginBottom: 10 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: COLORS.signal }} />
                </div>
                <div style={{ fontSize: 12.5, color: COLORS.ink }}>Suggested: <b>{fmt(suggested)}/month</b> · Est. completion in {months} months</div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <Button variant="subtle" onClick={() => updateGoal(g.id, { current: g.current + 500 })}>+ ₹500 saved</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PredictionsPage({ state }) {
  const data = predictFutureBalance(state, [7, 15, 30, 60]);
  return (
    <div>
      <SectionTitle>Future Balance Prediction</SectionTitle>
      <Card style={{ marginBottom: 16 }}>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={[{ label: "Today", balance: state.balance }, ...data]}>
            <CartesianGrid stroke={COLORS.line} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: COLORS.slate }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.slate }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Line type="monotone" dataKey="balance" stroke={COLORS.signal} strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }} className="grid-4">
        {data.map((d) => (
          <StatCard key={d.day} icon={TrendingUp} label={`In ${d.day} days`} value={fmt(d.balance)} tone={d.balance < 0 ? "risk" : d.balance < state.balance * 0.3 ? "caution" : "safe"} sub="Estimate, not a guarantee" />
        ))}
      </div>
    </div>
  );
}

function AffordPage({ state, playDemo, demoStep, resetDemo }) {
  const [name, setNameV] = useState("");
  const [price, setPrice] = useState("");
  const [result, setResult] = useState(null);

  const run = () => {
    if (!price) return;
    setResult(evaluatePurchase(state, Number(price)));
  };

  const demoState = demoStep === "after" ? { ...state, balance: 1000, moneyOwed: state.moneyOwed.map((m) => ({ ...m, status: "Received" })) } : { ...state, balance: 500 };
  const demoResult = demoStep ? evaluatePurchase(demoState, 1000) : null;

  return (
    <div>
      <SectionTitle action={
        <Button variant="ghost" onClick={playDemo}><Play size={14} /> Play Headphone Demo</Button>
      }>Can I Afford This?</SectionTitle>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="grid-2">
        <Card>
          <Field label="Product name"><TextInput value={name} onChange={(e) => setNameV(e.target.value)} placeholder="e.g. Wireless Headphones" /></Field>
          <Field label="Price (₹)"><TextInput type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1000" /></Field>
          <Field label="Category (optional)"><Select value="" onChange={() => {}} options={["", ...CATEGORIES]} /></Field>
          <Button style={{ width: "100%", justifyContent: "center" }} onClick={run}>Check Affordability</Button>
        </Card>

        <Card style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          {result ? (
            <>
              <div style={{ fontSize: 12.5, color: COLORS.slate, fontWeight: 700 }}>{name || "This purchase"} · {fmt(Number(price))}</div>
              <VerdictDial level={result.level} />
              <Pill tone={result.level}>{result.title}</Pill>
              <p style={{ fontSize: 13, color: COLORS.ink, textAlign: "center", lineHeight: 1.5, marginTop: 10 }}>{result.message}</p>
              <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 12, color: COLORS.slate }}>
                <div>7d after: <b style={{ color: COLORS.ink }}>{fmt(result.predicted7)}</b></div>
                <div>30d after: <b style={{ color: COLORS.ink }}>{fmt(result.predicted30)}</b></div>
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", color: COLORS.slate, fontSize: 13 }}>
              <ShoppingBag size={28} color={COLORS.slate} style={{ marginBottom: 8 }} />
              Enter a product and price to get an instant verdict based on your real financial data.
            </div>
          )}
        </Card>
      </div>

      {demoStep && (
        <Card style={{ marginTop: 20, border: `1px solid ${COLORS.signal}` }}>
          <SectionTitle action={<Button variant="ghost" onClick={resetDemo}><RotateCcw size={13} /> Reset Demo</Button>}>
            Demo Walkthrough — {demoStep === "before" ? "Before Rahul returns ₹500" : "After Rahul returns ₹500"}
          </SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="grid-2">
            <div>
              <div style={{ fontSize: 12.5, color: COLORS.slate }}>Current balance</div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 700, color: COLORS.ink }}>{fmt(demoState.balance)}</div>
              <div style={{ fontSize: 12.5, color: COLORS.slate, marginTop: 8 }}>Rahul owes</div>
              <div style={{ fontWeight: 700, color: COLORS.ink }}>{demoStep === "after" ? "₹0 (received)" : "₹500"}</div>
              <div style={{ fontSize: 12.5, color: COLORS.slate, marginTop: 8 }}>Headphones price</div>
              <div style={{ fontWeight: 700, color: COLORS.ink }}>₹1,000</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <VerdictDial level={demoResult.level} />
              <Pill tone={demoResult.level}>{demoResult.title}</Pill>
              <p style={{ fontSize: 12.8, color: COLORS.ink, textAlign: "center", marginTop: 8 }}>{demoResult.message}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

function WhatIfPage({ state }) {
  const [scenario, setScenario] = useState("purchase");
  const [amount, setAmount] = useState(20000);
  const normal = predictFutureBalance(state, [30, 90]);

  const simulated = useMemo(() => {
    let modState = { ...state, profile: { ...state.profile } };
    if (scenario === "purchase") modState = { ...modState, balance: state.balance - amount };
    if (scenario === "rent") modState.profile.monthlyRent = Number(state.profile.monthlyRent || 0) + amount;
    if (scenario === "emi") modState.profile.emiPayments = Number(state.profile.emiPayments || 0) + amount;
    if (scenario === "weekend") modState = { ...modState, balance: state.balance - amount };
    if (scenario === "income") modState.profile.monthlyIncome = 0;
    return predictFutureBalance(modState, [30, 90]);
  }, [scenario, amount, state]);

  const scenarios = [
    { key: "purchase", label: `Buy a ${fmt(amount)} item` },
    { key: "rent", label: `Rent increases by ${fmt(amount)}` },
    { key: "emi", label: `Take a ${fmt(amount)} EMI` },
    { key: "weekend", label: `Spend ${fmt(amount)} this weekend` },
    { key: "income", label: "Lose income for 2 months" },
  ];

  const savingsImpact = normal[1].balance - simulated[1].balance;

  return (
    <div>
      <SectionTitle>What-If Simulator</SectionTitle>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {scenarios.map((s) => (
            <div key={s.key} onClick={() => setScenario(s.key)} style={{ padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontSize: 12.5, fontWeight: 700, background: scenario === s.key ? COLORS.signal : "#F1F3F8", color: scenario === s.key ? "#fff" : COLORS.ink }}>
              {s.label}
            </div>
          ))}
        </div>
        {scenario !== "income" && (
          <Field label="Amount (₹)"><TextInput type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} /></Field>
        )}
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="grid-2">
        <Card>
          <SectionTitle>Normal Future</SectionTitle>
          <div style={{ fontSize: 12.5, color: COLORS.slate }}>30-day balance</div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 700, color: COLORS.ink }}>{fmt(normal[0].balance)}</div>
          <div style={{ fontSize: 12.5, color: COLORS.slate, marginTop: 10 }}>90-day balance</div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: COLORS.ink }}>{fmt(normal[1].balance)}</div>
        </Card>
        <Card style={{ borderLeft: `4px solid ${COLORS.signal}` }}>
          <SectionTitle>Future After Decision</SectionTitle>
          <div style={{ fontSize: 12.5, color: COLORS.slate }}>30-day balance</div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 700, color: simulated[0].balance < 0 ? COLORS.risk : COLORS.ink }}>{fmt(simulated[0].balance)}</div>
          <div style={{ fontSize: 12.5, color: COLORS.slate, marginTop: 10 }}>90-day balance</div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: simulated[1].balance < 0 ? COLORS.risk : COLORS.ink }}>{fmt(simulated[1].balance)}</div>
          <div style={{ marginTop: 12 }}>
            <Pill tone={savingsImpact > 15000 ? "risk" : savingsImpact > 5000 ? "caution" : "safe"}>
              {savingsImpact > 0 ? `${fmt(savingsImpact)} lower than normal by day 90` : "No meaningful impact"}
            </Pill>
          </div>
          <p style={{ fontSize: 12.5, color: COLORS.slate, marginTop: 10, lineHeight: 1.5 }}>
            {scenario === "income" ? "Losing income for two months would draw down your balance quickly — build an emergency reserve before this becomes a real risk." : "This decision reduces your projected buffer. Check the Predictions and Emergency Fund pages before committing."}
          </p>
        </Card>
      </div>
    </div>
  );
}

function MoneyDNAPage({ state }) {
  const dna = computeMoneyDNA(state);
  const catData = Object.entries(dna.byCat).map(([name, value]) => ({ name, value }));
  return (
    <div>
      <SectionTitle>MoneyDNA — Your Financial Personality</SectionTitle>
      <Card style={{ marginBottom: 16, background: `linear-gradient(135deg, ${COLORS.ink}, #1B2A5C)`, color: "#fff" }}>
        <Pill tone="signal"><Fingerprint size={12} /> Your type</Pill>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, margin: "10px 0 6px" }}>{dna.type}</h2>
        <p style={{ fontSize: 13.5, color: "#C6CEE8", lineHeight: 1.6, maxWidth: 520 }}>{dna.reason}</p>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="grid-2">
        <Card>
          <SectionTitle>Where it shows up</SectionTitle>
          {catData.length === 0 ? <p style={{ fontSize: 13, color: COLORS.slate }}>Add more transactions to refine this.</p> : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={catData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={70} paddingAngle={2}>
                  {catData.map((d, i) => <Cell key={i} fill={CAT_COLORS[d.name] || COLORS.slate} />)}
                </Pie>
                <Tooltip formatter={(v) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
        <Card>
          <SectionTitle>Personalized recommendations</SectionTitle>
          {dna.recs.map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 8, padding: "8px 0", fontSize: 13, color: COLORS.ink, borderBottom: i < dna.recs.length - 1 ? `1px solid ${COLORS.line}` : "none" }}>
              <CheckCircle2 size={15} color={COLORS.safe} style={{ flexShrink: 0, marginTop: 1 }} /> {r}
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function HealthPage({ state }) {
  const health = computeHealthScore(state);
  const tone = health.overall >= 70 ? "safe" : health.overall >= 45 ? "caution" : "risk";
  return (
    <div>
      <SectionTitle>Financial Health Score</SectionTitle>
      <Card style={{ marginBottom: 16, textAlign: "center", padding: 30 }}>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 52, fontWeight: 700, color: { safe: COLORS.safe, caution: COLORS.caution, risk: COLORS.risk }[tone] }}>{health.overall}<span style={{ fontSize: 20, color: COLORS.slate }}>/100</span></div>
        <p style={{ fontSize: 13.5, color: COLORS.slate, maxWidth: 420, margin: "8px auto 0" }}>
          {tone === "safe" ? "Your finances are currently stable, with healthy savings and manageable commitments." : tone === "caution" ? "Your finances are workable but a few areas need attention." : "Your finances need attention — expenses or debt may be outpacing income."}
        </p>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12 }} className="grid-5">
        {Object.entries(health.breakdown).map(([k, v]) => (
          <Card key={k}>
            <div style={{ fontSize: 11.5, color: COLORS.slate, fontWeight: 700, marginBottom: 8 }}>{k}</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: COLORS.ink }}>{v}</div>
            <div style={{ height: 6, borderRadius: 4, background: COLORS.line, marginTop: 8, overflow: "hidden" }}>
              <div style={{ width: `${v}%`, height: "100%", background: v >= 70 ? COLORS.safe : v >= 45 ? COLORS.caution : COLORS.risk }} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SubscriptionsPage({ state, updateSub }) {
  const monthlyTotal = state.subscriptions.reduce((s, x) => s + (x.monthly || (x.yearly || 0) / 12), 0);
  return (
    <div>
      <SectionTitle>Subscription Ghost Hunter</SectionTitle>
      <Card style={{ marginBottom: 16, background: COLORS.cautionSoft }}>
        <div style={{ fontSize: 12.5, color: "#8A5A00", fontWeight: 700 }}>Total monthly subscription cost</div>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 700, color: COLORS.ink }}>{fmt(monthlyTotal)}/month · {fmt(monthlyTotal * 12)}/year</div>
      </Card>
      {state.subscriptions.length === 0 ? (
        <EmptyState icon={RefreshCw} title="No subscriptions tracked" body="Add recurring payments manually to see their true yearly cost." />
      ) : state.subscriptions.map((s) => (
        <Card key={s.id} style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, color: COLORS.ink }}>{s.name}</div>
              <div style={{ fontSize: 12, color: COLORS.slate }}>
                {fmt(s.monthly || (s.yearly || 0) / 12)}/month · {fmt((s.monthly || (s.yearly || 0) / 12) * 12)}/year · renews {s.renewal} · {s.category}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {s.status === "review" && <Pill tone="caution">Review — possibly unneeded</Pill>}
              <Button variant={s.status === "keep" ? "primary" : "subtle"} onClick={() => updateSub(s.id, { status: "keep" })}>Keep</Button>
              <Button variant={s.status === "unwanted" ? "danger" : "subtle"} onClick={() => updateSub(s.id, { status: "unwanted" })}>Unwanted</Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function LoansPage({ state }) {
  return (
    <div>
      <SectionTitle>EMI & Loan Tracking</SectionTitle>
      {state.loans.length === 0 ? (
        <EmptyState icon={Landmark} title="No loans tracked" body="Add loan or EMI details to factor them into your affordability checks." />
      ) : state.loans.map((l) => {
        const pct = Math.round(((l.total - l.remaining) / l.total) * 100);
        return (
          <Card key={l.id} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", color: COLORS.ink }}>{l.name}</h3>
              <Pill tone="signal">{l.installmentsLeft} installments left</Pill>
            </div>
            <div style={{ display: "flex", gap: 24, margin: "10px 0", fontSize: 13 }}>
              <div><span style={{ color: COLORS.slate }}>EMI: </span><b>{fmt(l.emi)}/mo</b></div>
              <div><span style={{ color: COLORS.slate }}>Remaining: </span><b>{fmt(l.remaining)}</b></div>
              <div><span style={{ color: COLORS.slate }}>Due: </span><b>{l.dueDate}</b></div>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: COLORS.line, overflow: "hidden" }}>
              <div style={{ width: `${pct}%`, height: "100%", background: COLORS.signal }} />
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function ScamCheckerPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  return (
    <div>
      <SectionTitle>AI Scam Transaction Risk Checker</SectionTitle>
      <Card style={{ marginBottom: 16 }}>
        <Field label="Paste the suspicious message, payment request, or transaction detail">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} style={{ ...inputStyle, resize: "vertical" }} placeholder="e.g. Your KYC will be blocked. Click this link and share the OTP to verify immediately..." />
        </Field>
        <Button onClick={() => setResult(checkScamText(text))} disabled={!text.trim()}>Check Risk</Button>
      </Card>
      {result && (
        <Card>
          <Pill tone={result.level === "high" ? "risk" : result.level === "medium" ? "caution" : "safe"}>{result.title}</Pill>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: COLORS.slate, marginBottom: 6 }}>WARNING SIGNS FOUND</div>
            {result.flags.length === 0 ? <p style={{ fontSize: 13, color: COLORS.ink }}>No common scam patterns detected in this text.</p> : result.flags.map((f, i) => (
              <div key={i} style={{ display: "flex", gap: 8, fontSize: 13, color: COLORS.ink, padding: "4px 0" }}><AlertTriangle size={14} color={COLORS.caution} /> {f}</div>
            ))}
          </div>
          <div style={{ marginTop: 14, padding: 12, background: "#F1F3F8", borderRadius: 10, fontSize: 12.5, color: COLORS.slate, lineHeight: 1.5 }}>{result.note}</div>
        </Card>
      )}
    </div>
  );
}

function ReportsPage({ state }) {
  const health = computeHealthScore(state);
  const income = (state.transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0)) || Number(state.profile.monthlyIncome);
  const spending = state.transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const savings = Math.max(0, income - spending);
  const byCat = {};
  state.transactions.filter((t) => t.type === "expense").forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
  const biggest = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const subsTotal = state.subscriptions.reduce((s, x) => s + (x.monthly || (x.yearly || 0) / 12), 0);
  const pred = predictFutureBalance(state, [30]);

  if (state.transactions.length === 0) {
    return <div><SectionTitle>Monthly Report</SectionTitle><EmptyState icon={FileText} title="Not enough data yet" body="Log a few transactions this month and your AI monthly report will appear here." /></div>;
  }

  return (
    <div>
      <SectionTitle>AI Monthly Financial Report</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 16 }} className="grid-3">
        <StatCard icon={ArrowUpRight} label="Total Income" value={fmt(income)} tone="safe" />
        <StatCard icon={ArrowDownRight} label="Total Spending" value={fmt(spending)} tone="risk" />
        <StatCard icon={PiggyBank} label="Total Savings" value={fmt(savings)} tone="signal" />
      </div>
      <Card>
        <SectionTitle>Summary</SectionTitle>
        <ul style={{ fontSize: 13.5, color: COLORS.ink, lineHeight: 2, paddingLeft: 18, margin: 0 }}>
          {biggest && <li>Your biggest spending category was <b>{biggest[0]}</b> at {fmt(biggest[1])}.</li>}
          <li>Subscriptions cost you {fmt(subsTotal)} this month.</li>
          <li>Your Financial Health Score is <b>{health.overall}/100</b>.</li>
          <li>Projected balance in 30 days: <b>{fmt(pred[0].balance)}</b> (estimate).</li>
          {state.goals[0] && <li>Goal "{state.goals[0].name}" is {Math.round((state.goals[0].current / state.goals[0].target) * 100)}% funded.</li>}
        </ul>
      </Card>
    </div>
  );
}

function AssistantPage({ state, chat, sendChat }) {
  const [input, setInput] = useState("");
  const send = () => {
    if (!input.trim()) return;
    sendChat(input.trim());
    setInput("");
  };
  const suggestions = ["Can I buy this phone for ₹15000?", "How much can I spend this week?", "Why are my expenses increasing?", "How can I save ₹10,000?", "Can I afford a ₹5000 EMI?"];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 140px)" }}>
      <SectionTitle>AI Financial Assistant</SectionTitle>
      <Card style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ flex: 1, overflowY: "auto", paddingRight: 4 }}>
          {chat.length === 0 && (
            <div style={{ textAlign: "center", padding: "30px 10px" }}>
              <MessageCircle size={26} color={COLORS.slate} style={{ marginBottom: 8 }} />
              <p style={{ fontSize: 13, color: COLORS.slate, marginBottom: 14 }}>Ask about your finances — answers use your actual app data.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {suggestions.map((s) => <div key={s} onClick={() => sendChat(s)} style={{ fontSize: 12, padding: "7px 12px", background: "#F1F3F8", borderRadius: 999, cursor: "pointer", color: COLORS.ink }}>{s}</div>)}
              </div>
            </div>
          )}
          {chat.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 10 }}>
              <div style={{ maxWidth: "78%", background: m.role === "user" ? COLORS.signal : "#F1F3F8", color: m.role === "user" ? "#fff" : COLORS.ink, padding: "10px 14px", borderRadius: 14, fontSize: 13.5, lineHeight: 1.5 }}>
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12, borderTop: `1px solid ${COLORS.line}`, paddingTop: 12 }}>
          <TextInput value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about your money..." />
          <Button onClick={send}><Send size={14} /></Button>
        </div>
      </Card>
    </div>
  );
}

function SettingsPage({ state, updateProfile, lang, setLang, toggleBank }) {
  const [form, setForm] = useState(state.profile);
  useEffect(() => setForm(state.profile), [state.profile]);
  return (
    <div>
      <SectionTitle>Settings</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="grid-2">
        <Card>
          <SectionTitle>Profile</SectionTitle>
          {Object.entries({ name: "Full Name", monthlyIncome: "Monthly Income", currentBalance: "Current Balance (tracked live on Dashboard)", monthlyRent: "Monthly Rent", emiPayments: "EMI Payments", monthlyExpenses: "Monthly Expenses", monthlySubscriptions: "Monthly Subscriptions", savingsTarget: "Savings Target" }).map(([k, label]) => (
            <Field key={k} label={label}>
              <TextInput disabled={k === "currentBalance"} value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </Field>
          ))}
          <Button onClick={() => updateProfile(form)}>Save Changes</Button>
        </Card>
        <div>
          <Card style={{ marginBottom: 16 }}>
            <SectionTitle>Language</SectionTitle>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {LANGS.map((l) => (
                <div key={l.code} onClick={() => setLang(l.code)} style={{ padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontSize: 12.5, fontWeight: 700, background: lang === l.code ? COLORS.signal : "#F1F3F8", color: lang === l.code ? "#fff" : COLORS.ink }}>
                  {l.label}
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <SectionTitle>Bank Connection</SectionTitle>
            <p style={{ fontSize: 12.8, color: COLORS.slate, lineHeight: 1.5, marginBottom: 12 }}>
              {state.settings?.bankConnected ? "A bank account is connected via consent-based data sharing." : "No bank account connected — SAVE CASH is running fully in Manual Mode."}
            </p>
            <Button variant={state.settings?.bankConnected ? "danger" : "ghost"} onClick={toggleBank}>
              {state.settings?.bankConnected ? "Disconnect Account" : "Connect Account (requires provider setup)"}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Root App
   ============================================================ */

const STORAGE_KEY = "savecash-app-state-v1";

export default function App() {
  const [screen, setScreen] = useState("landing"); // landing | auth | onboarding | modepick | app
  const [page, setPage] = useState("dashboard");
  const [lang, setLang] = useState("en");
  const [collapsed, setCollapsed] = useState(false);
  const [state, setState] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [demoStep, setDemoStep] = useState(null);
  const t = useT(lang);

  // Load persisted state once
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage?.get(STORAGE_KEY, false);
        if (res && res.value) {
          const parsed = JSON.parse(res.value);
          setState(parsed.state);
          setLang(parsed.lang || "en");
          setScreen(parsed.state ? "app" : "landing");
        }
      } catch (e) { /* no saved state yet */ }
      setLoaded(true);
    })();
  }, []);

  const persist = useCallback((nextState, nextLang) => {
    window.storage?.set(STORAGE_KEY, JSON.stringify({ state: nextState, lang: nextLang }), false).catch(() => {});
  }, []);

  useEffect(() => {
    if (loaded && state) persist(state, lang);
  }, [state, lang, loaded, persist]);

  if (!loaded) return null;

  const startDemo = () => {
    setState(buildDemoState());
    setScreen("app");
    setPage("dashboard");
  };

  const finishOnboarding = (form) => {
    const cleaned = { ...form };
    ["monthlyIncome", "currentBalance", "existingSavings", "monthlyRent", "emiPayments", "monthlyExpenses", "monthlySubscriptions", "savingsTarget"].forEach((k) => {
      cleaned[k] = Number(cleaned[k]) || 0;
    });
    setState(buildEmptyState(cleaned));
    setScreen("modepick");
  };

  const pickMode = (mode) => {
    setState((s) => ({ ...s, mode, settings: { ...s.settings, bankConnected: mode === "bank" ? false : false } }));
    setScreen("app");
  };

  const logout = () => {
    setScreen("landing");
  };

  /* ---- state mutators ---- */
  const addTransaction = (tx) => setState((s) => {
    const balance = s.balance + (tx.type === "income" ? tx.amount : -tx.amount);
    return { ...s, balance, transactions: [tx, ...s.transactions] };
  });
  const removeTransaction = (id) => setState((s) => {
    const tx = s.transactions.find((x) => x.id === id);
    const balance = tx ? s.balance - (tx.type === "income" ? tx.amount : -tx.amount) : s.balance;
    return { ...s, balance, transactions: s.transactions.filter((x) => x.id !== id) };
  });
  const addOwed = (entry) => setState((s) => ({ ...s, moneyOwed: [entry, ...s.moneyOwed] }));
  const markReceived = (id) => setState((s) => {
    const entry = s.moneyOwed.find((m) => m.id === id);
    if (!entry) return s;
    return {
      ...s,
      balance: s.balance + entry.amount,
      moneyOwed: s.moneyOwed.map((m) => (m.id === id ? { ...m, status: "Received" } : m)),
      notifications: [{ id: uid(), text: `${entry.person} returned ${fmt(entry.amount)}. Your current balance is now ${fmt(s.balance + entry.amount)}.`, severity: "info", date: todayISO() }, ...s.notifications],
    };
  });
  const addGoal = (g) => setState((s) => ({ ...s, goals: [g, ...s.goals] }));
  const updateGoal = (id, patch) => setState((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  const updateSub = (id, patch) => setState((s) => ({ ...s, subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const updateProfile = (form) => setState((s) => ({ ...s, profile: { ...s.profile, ...form } }));
  const toggleBank = () => setState((s) => ({ ...s, settings: { ...s.settings, bankConnected: !s.settings?.bankConnected } }));

  const sendChat = (text) => {
    if (!state) return;
    const reply = answerAssistant(state, text);
    setState((s) => ({ ...s, chatHistory: [...s.chatHistory, { role: "user", text }, { role: "assistant", text: reply }] }));
  };

  /* ---- screens before app ---- */
  if (screen === "landing") return <Landing onGetStarted={() => setScreen("auth")} onTryDemo={startDemo} lang={lang} setLang={setLang} t={t} />;
  if (screen === "auth") return <AuthScreen onAuthed={() => setScreen("onboarding")} onBack={() => setScreen("landing")} />;
  if (screen === "onboarding") return <Onboarding onComplete={finishOnboarding} onSkipDemo={startDemo} />;
  if (screen === "modepick") return <ModePicker onPick={pickMode} />;
  if (!state) return <Landing onGetStarted={() => setScreen("auth")} onTryDemo={startDemo} lang={lang} setLang={setLang} t={t} />;

  const alerts = dangerAlerts(state);
  const notifications = [
    ...state.notifications.slice(0, 6),
    ...alerts.map((a) => ({ id: uid(), text: a.text, severity: a.severity === "high" ? "high" : "warning" })),
  ];

  const pageMap = {
    dashboard: <DashboardPage state={state} setPage={setPage} t={t} />,
    transactions: <TransactionsPage state={state} addTransaction={addTransaction} removeTransaction={removeTransaction} />,
    owed: <MoneyOwedPage state={state} addOwed={addOwed} markReceived={markReceived} />,
    budget: <BudgetPage state={state} />,
    goals: <GoalsPage state={state} addGoal={addGoal} updateGoal={updateGoal} />,
    predictions: <PredictionsPage state={state} />,
    afford: <AffordPage state={state} demoStep={demoStep}
      playDemo={() => setDemoStep((d) => (d === "before" ? "after" : "before"))}
      resetDemo={() => setDemoStep(null)} />,
    whatif: <WhatIfPage state={state} />,
    moneydna: <MoneyDNAPage state={state} />,
    health: <HealthPage state={state} />,
    subs: <SubscriptionsPage state={state} updateSub={updateSub} />,
    loans: <LoansPage state={state} />,
    scam: <ScamCheckerPage />,
    reports: <ReportsPage state={state} />,
    assistant: <AssistantPage state={state} chat={state.chatHistory} sendChat={sendChat} />,
    settings: <SettingsPage state={state} updateProfile={updateProfile} lang={lang} setLang={setLang} toggleBank={toggleBank} />,
  };

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", background: COLORS.paper, minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: #D7DCEA; borderRadius: 8px; }
        .app-shell { display: flex; }
        .app-main { flex: 1; min-width: 0; padding: 20px; padding-bottom: 90px; }
        .mobile-nav { display: none; }
        @media (max-width: 860px) {
          .sidebar-desktop { display: none; }
          .app-main { padding: 14px; padding-bottom: 84px; }
          .mobile-nav { display: flex; }
          .grid-4 { grid-template-columns: repeat(2,1fr) !important; }
          .grid-3 { grid-template-columns: 1fr !important; }
          .grid-2 { grid-template-columns: 1fr !important; }
          .grid-5 { grid-template-columns: repeat(2,1fr) !important; }
          .landing-grid { grid-template-columns: 1fr !important; }
          .mode-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <div className="app-shell">
        <Sidebar page={page} setPage={setPage} t={t} collapsed={collapsed} setCollapsed={setCollapsed} />
        <div className="app-main">
          <TopBar profile={state.profile} notifications={notifications} t={t} lang={lang} setLang={setLang} onLogout={logout} />
          <div style={{ marginTop: 18 }}>
            {pageMap[page]}
          </div>
        </div>
      </div>
      <MobileNav page={page} setPage={setPage} t={t} />
    </div>
  );
}

/* ---------------- Rule-based AI assistant ---------------- */
function answerAssistant(state, question) {
  const q = question.toLowerCase();
  const { safe } = computeSafeToSpend(state);

  const priceMatch = q.match(/₹?\s?([\d,]+)/);
  const price = priceMatch ? Number(priceMatch[1].replace(/,/g, "")) : null;

  if (/afford|buy|purchase/.test(q) && price) {
    const r = evaluatePurchase(state, price);
    return `${r.title === "SAFE TO BUY" ? "🟢" : r.title.includes("CAUTION") ? "🟡" : "🔴"} ${r.title}. ${r.message}`;
  }
  if (/how much.*spend|safe to spend|this week/.test(q)) {
    return `Your safe-to-spend right now is about ${fmt(safe)}, after setting aside money for upcoming bills, EMI and your savings target.`;
  }
  if (/why.*expenses|expenses increasing|spending increasing/.test(q)) {
    const insights = spendingInsights(state);
    return insights.slice(0, 3).join(" ");
  }
  if (/save.*₹|save \d|how can i save/.test(q)) {
    const c = monthlyCommitted(state);
    const flexible = Math.max(0, (Number(state.profile.monthlyIncome) || 0) - c.rent - c.emi - c.subs - c.expenses);
    return `You currently have about ${fmt(flexible)} in flexible spending each month. Trimming subscriptions or discretionary categories like Shopping and Food could free up room toward that goal — check MoneyDNA for where your spending concentrates.`;
  }
  if (/emi|loan/.test(q) && price) {
    const c = monthlyCommitted(state);
    const income = Number(state.profile.monthlyIncome) || 1;
    const newRatio = (c.emi + price) / income;
    return newRatio > 0.4
      ? `Adding a ${fmt(price)}/month EMI would push your total EMI burden to about ${Math.round(newRatio * 100)}% of income — that's high. I'd suggest waiting or choosing a smaller EMI.`
      : `A ${fmt(price)}/month EMI looks manageable — your total EMI burden would be about ${Math.round(newRatio * 100)}% of income.`;
  }
  if (/wait.*friend|friend.*return|rahul/.test(q)) {
    const owed = state.moneyOwed.find((m) => m.status !== "Received");
    return owed ? `${owed.person} owes you ${fmt(owed.amount)}, expected by ${owed.expectedDate}. Until it's received, I only count it as expected money — not part of your safe-to-spend balance.` : "You don't have any pending money owed to you right now.";
  }
  return `Based on your current numbers — balance ${fmt(state.balance)}, safe-to-spend ${fmt(safe)} — things look ${safe > 2000 ? "manageable" : "tight"} right now. Try asking things like "Can I buy headphones for ₹1000?" or "How much can I spend this week?"`;
}
