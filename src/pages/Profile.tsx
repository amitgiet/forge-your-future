import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { User, Flame, Target, BookOpen, Award, Globe, Crown, Zap, LogOut, Edit2, Save, ChevronLeft, Shield, X, Loader2, Copy, Check, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '@/components/BottomNav';
import { apiService } from '@/lib/apiService';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const BILLING_ENABLED = false;

const normalizePreferredLanguage = (value: unknown): 'en' | 'hi' => (
  value === 'hi' ? 'hi' : 'en'
);

const TARGET_YEARS = ['2027', '2028', 'Dropper'];

// NEET is held in May, so after May the next exam is next year's.
const nextNeetYear = (now = new Date()) => (now.getMonth() >= 5 ? now.getFullYear() + 1 : now.getFullYear());
const isPastTargetYear = (value?: string) => /^\d{4}$/.test(String(value || '')) && Number(value) < nextNeetYear();
const STUDY_HOURS = ['2-3', '4-6', '6+'];
const hoursLabel = (n: number): string => (n <= 3 ? '2-3' : n <= 5 ? '4-6' : '6+');

const Profile = () => {
  const { t, language, setLanguage } = useLanguage();
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    targetYear: '',
    studyHours: '',
    boardPercentage: '',
    mockScore: '',
    weakSubjects: [] as string[]
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [pricing, setPricing] = useState({
    baseAmountPaise: 14900,
    discountAmountPaise: 0,
    finalAmountPaise: 14900,
    couponApplied: null as string | null
  });
  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [upgradeError, setUpgradeError] = useState('');
  const [upgradeMessage, setUpgradeMessage] = useState('');
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    try {
      const response = await apiService.auth.getProfile();
      if (response.data.success) {
        const data = response.data.data;
        const preferredLanguage = normalizePreferredLanguage(data.profile?.preferredLanguage);
        setProfileData(data);
        setLanguage(preferredLanguage);
        updateUser((prev) => prev ? ({
          ...prev,
          profile: {
            ...(prev.profile || {}),
            preferredLanguage,
          },
        }) : data);
        setFormData({
          name: data.name || '',
          targetYear: data.profile?.targetYear || '2027',
          studyHours: data.profile?.studyHoursPerDay ? hoursLabel(Number(data.profile.studyHoursPerDay)) : '4-6',
          boardPercentage: data.profile?.boardPercentage || '75-90',
          mockScore: data.profile?.mockScore || '',
          weakSubjects: data.profile?.weakSubjects || []
        });
      }
    } catch (error) {
      console.error('Load profile error:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await apiService.auth.updateProfile({
        name: formData.name,
        profile: {
          targetYear: formData.targetYear,
          studyHoursPerDay: parseInt(formData.studyHours.split('-')[0]),
          boardPercentage: formData.boardPercentage,
          mockScore: formData.mockScore,
          weakSubjects: formData.weakSubjects
        }
      });
      await loadProfile();
      setEditing(false);
    } catch (error) {
      console.error('Update profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item) ? array.filter(i => i !== item) : [...array, item];
  };

  const handleLanguageChange = async (lang: 'en' | 'hi') => {
    const nextLanguage = normalizePreferredLanguage(lang);
    const previousLanguage = normalizePreferredLanguage(profileData?.profile?.preferredLanguage);
    setLanguage(nextLanguage);
    try {
      const payload = { preferredLanguage: nextLanguage };
      await apiService.auth.updateProfile(payload);
      setProfileData((prev: any) => ({ ...prev, profile: { ...(prev?.profile || {}), preferredLanguage: nextLanguage } }));
      updateUser((prev) => prev ? ({
        ...prev,
        profile: {
          ...(prev.profile || {}),
          preferredLanguage: nextLanguage,
        },
      }) : prev);
    } catch (error) {
      console.error('Update preferred language error:', error);
      setLanguage(previousLanguage);
    }
  };

  const handleDeleteAccount = async () => {
    if (deletingAccount) return;
    setDeletingAccount(true);
    setDeleteError('');
    try {
      await apiService.auth.deleteAccount();
      setDeleteDialogOpen(false);
      await logout();
    } catch (error: any) {
      setDeleteError(error?.response?.data?.error || error?.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeletingAccount(false);
    }
  };

  const xpProgress = ((profileData?.gamification?.totalXP || 0) % 1000) / 10;

  const formatRupees = (paise: number) => `₹${(paise / 100).toFixed(0)}`;

  const copyReferralCode = async () => {
    const code = profileData?.referralCode;
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopiedReferral(true);
      setTimeout(() => setCopiedReferral(false), 1500);
    } catch (error) {
      console.error('Failed to copy referral code:', error);
    }
  };

  const loadRazorpayScript = async () => {
    if (window.Razorpay) return true;

    return new Promise<boolean>((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const pollSubscriptionActivation = async () => {
    const start = Date.now();
    const timeoutMs = 60000;
    const intervalMs = 3000;

    while (Date.now() - start < timeoutMs) {
      const res = await apiService.billing.getSubscriptionStatus();
      const active = Boolean(res?.data?.data?.isActive);
      if (active) {
        return true;
      }
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }

    return false;
  };

  const applyCoupon = async () => {
    setUpgradeError('');
    setUpgradeMessage('');
    if (!couponCode.trim()) {
      setPricing({
        baseAmountPaise: 14900,
        discountAmountPaise: 0,
        finalAmountPaise: 14900,
        couponApplied: null
      });
      return;
    }

    setCouponLoading(true);
    try {
      const response = await apiService.billing.validateCoupon({
        code: couponCode.trim().toUpperCase(),
        planCode: 'PRO_MONTHLY'
      });

      if (response.data?.success) {
        setPricing(response.data.pricing);
        setUpgradeMessage(`Coupon applied: ${response.data.pricing?.couponApplied}`);
      }
    } catch (error: any) {
      setUpgradeError(error?.response?.data?.message || 'Invalid coupon');
      setPricing({
        baseAmountPaise: 14900,
        discountAmountPaise: 0,
        finalAmountPaise: 14900,
        couponApplied: null
      });
    } finally {
      setCouponLoading(false);
    }
  };

  const startPremiumCheckout = async () => {
    setUpgradeError('');
    setUpgradeMessage('');
    setUpgradeLoading(true);

    try {
      const razorpayLoaded = await loadRazorpayScript();
      if (!razorpayLoaded) {
        throw new Error('Razorpay SDK failed to load');
      }

      const initResponse = await apiService.billing.initiateCheckout({
        planCode: 'PRO_MONTHLY',
        couponCode: couponCode.trim() || undefined,
        referralCode: referralCode.trim() || undefined
      });

      const checkout = initResponse?.data?.checkout;
      const serverPricing = initResponse?.data?.pricing;
      if (!checkout?.orderId) {
        throw new Error('Failed to initialize checkout');
      }

      if (serverPricing) {
        setPricing(serverPricing);
      }

      const options = {
        key: checkout.keyId,
        amount: checkout.amountPaise,
        currency: checkout.currency,
        name: 'NEETForge',
        description: 'Pro Monthly Subscription',
        order_id: checkout.orderId,
        prefill: {
          name: profileData?.name || user?.name || '',
          email: user?.email || ''
        },
        theme: { color: '#1D4ED8' },
        handler: async (response: any) => {
          try {
            await apiService.billing.verifyCheckout(response);
            setUpgradeMessage('Payment received. Activating premium...');
            const activated = await pollSubscriptionActivation();
            if (activated) {
              await loadProfile();
              setShowUpgradeModal(false);
              setCouponCode('');
              setReferralCode('');
              setUpgradeMessage('');
            } else {
              setUpgradeMessage('Payment is processing. Premium will reflect shortly.');
            }
          } catch (err: any) {
            setUpgradeError(err?.response?.data?.message || 'Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => {
            setUpgradeMessage('');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      setUpgradeError(error?.response?.data?.message || error?.message || 'Checkout failed');
    } finally {
      setUpgradeLoading(false);
    }
  };

  const analytics = profileData?.analytics || {};
  const gam = profileData?.gamification || {};
  const displayName = profileData?.name || user?.name || 'NEET Aspirant';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'N';
  const level = gam.level || 1;
  const achievements = [
    { icon: '🔥', label: '7 Day Streak', unlocked: (gam.currentStreak || 0) >= 7 || (gam.longestStreak || 0) >= 7 },
    { icon: '📚', label: 'First Quiz', unlocked: (analytics.overallAccuracy || 0) > 0 },
    { icon: '📝', label: 'First Mock', unlocked: (analytics.totalMocksAttempted || 0) > 0 },
    { icon: '⚡', label: 'Level 2', unlocked: level >= 2 },
  ];
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const stats = [
    { icon: Flame, label: t('dashboard.streak'), value: `${gam.currentStreak || 0}d`, tone: 'text-orange-500 bg-orange-500/10' },
    { icon: BookOpen, label: 'Mocks', value: analytics.totalMocksAttempted || 0, tone: 'text-blue-600 bg-blue-600/10' },
    { icon: Target, label: t('profile.accuracy'), value: `${analytics.overallAccuracy || 0}%`, tone: 'text-emerald-600 bg-emerald-600/10' },
    { icon: Award, label: 'Coins', value: gam.coins || 0, tone: 'text-amber-500 bg-amber-500/10' },
  ];

  const cardCls = 'bg-white dark:bg-card rounded-[20px] border border-[#E2E8F0] dark:border-border shadow-sm';
  const sectionLabel = 'text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground';
  const chipCls = (active: boolean) =>
    `py-2 rounded-xl border text-sm font-semibold transition-all ${
      active ? 'bg-[#2563EB]/10 border-[#2563EB] text-[#2563EB]' : 'bg-muted/60 border-border text-foreground'
    }`;

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white px-4 md:px-6 lg:px-8 pt-3.5 pb-20 shadow-sm">
        <div className="flex items-center justify-between max-w-md md:max-w-[var(--content-wide)] mx-auto">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} aria-label="Back" className="w-9 h-9 flex items-center justify-center rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white hover:bg-white/25 transition-colors md:hidden">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-white lg:text-xl">Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            {editing && (
              <button
                onClick={() => { setEditing(false); void loadProfile(); }}
                disabled={loading}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/15 border border-white/25 text-white hover:bg-white/25"
              >
                Cancel
              </button>
            )}
            <button
              onClick={() => editing ? handleSave() : setEditing(true)}
              disabled={loading}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border ${
                editing
                  ? 'bg-white text-[#1E3A8A] border-white shadow-sm'
                  : 'bg-white/15 backdrop-blur-sm border-white/25 text-white hover:bg-white/25'
              }`}
            >
              {editing ? (
                <>{loading ? 'Saving...' : <><Save className="w-3.5 h-3.5" /> Save</>}</>
              ) : (
                <><Edit2 className="w-3.5 h-3.5" /> Edit</>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 max-w-md mx-auto space-y-4 -mt-14 relative z-10 md:max-w-[var(--content-wide)] md:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0 lg:items-start">
        <div className="space-y-4 lg:space-y-0 lg:contents">
        {/* Identity + level */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`${cardCls} p-5 shadow-md lg:col-span-5 lg:col-start-1 lg:row-start-1`}>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white flex items-center justify-center text-2xl font-extrabold shadow-sm">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              {editing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full px-3 py-1.5 rounded-xl bg-muted border border-border text-base font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <h2 className="text-lg font-extrabold text-foreground truncate">{displayName}</h2>
              )}
              <p className="text-xs text-muted-foreground truncate mt-0.5">{user?.email}</p>
              <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[11px] font-bold capitalize">
                <Shield className="w-3 h-3" /> {profileData?.subscription?.plan || 'Free'} Plan
              </div>
            </div>
          </div>
          {profileData?.subscription?.currentPeriodEnd && (
            <p className="mt-2 text-xs text-muted-foreground">
              Valid till {new Date(profileData.subscription.currentPeriodEnd).toLocaleDateString()}
            </p>
          )}
          <div className="mt-4 pt-4 border-t border-border/60">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground">
                <Zap className="w-4 h-4 text-amber-500" /> {gam.totalXP || 0} XP
              </span>
              <span className="text-[11px] font-semibold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">Level {level}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-sky-400"
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5">{Math.round(xpProgress * 10)} / 1000 XP to Level {level + 1}</p>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 lg:grid-cols-2 lg:gap-3 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:row-span-2">
          {stats.map((stat) => (
            <div key={stat.label} className={`${cardCls} rounded-2xl p-2.5 text-center`}>
              <div className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center ${stat.tone}`}>
                <stat.icon className="w-4 h-4" />
              </div>
              <p className="text-base font-extrabold text-foreground leading-tight mt-1.5">{stat.value}</p>
              <p className="text-[10px] text-muted-foreground font-medium truncate">{stat.label}</p>
            </div>
          ))}
        </div>
        </div>

        <div className="space-y-4 lg:space-y-0 lg:contents">
        {/* Academic info */}
        <div className={`${cardCls} p-4 lg:col-span-7 lg:col-start-6 lg:row-start-1`}>
          <h3 className="font-bold text-foreground mb-3 text-sm">{editing ? 'Edit Academic Info' : 'Academic Info'}</h3>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className={`block ${sectionLabel} mb-2`}>Target Year</label>
                <div className="grid grid-cols-3 gap-2">
                  {TARGET_YEARS.map((year) => (
                    <button key={year} onClick={() => setFormData({ ...formData, targetYear: year })} className={chipCls(formData.targetYear === year)}>{year}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className={`block ${sectionLabel} mb-2`}>Study Hours / Day</label>
                <div className="grid grid-cols-3 gap-2">
                  {STUDY_HOURS.map((hours) => (
                    <button key={hours} onClick={() => setFormData({ ...formData, studyHours: hours })} className={chipCls(formData.studyHours === hours)}>{hours} hr</button>
                  ))}
                </div>
              </div>
              <div>
                <label className={`block ${sectionLabel} mb-2`}>Board %</label>
                <div className="grid grid-cols-4 gap-2 lg:grid-cols-4 lg:gap-3">
                  {['<60%', '60-75%', '75-90%', '90+%'].map((range) => (
                    <button key={range} onClick={() => setFormData({ ...formData, boardPercentage: range })} className={`${chipCls(formData.boardPercentage === range)} text-xs`}>{range}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className={`block ${sectionLabel} mb-2`}>Mock Score</label>
                <input type="text" value={formData.mockScore} onChange={(e) => setFormData({ ...formData, mockScore: e.target.value })}
                  placeholder="e.g. 450/720"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className={`block ${sectionLabel} mb-2`}>Weak Subjects</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Physics', 'Chemistry', 'Biology'].map((subject) => {
                    const on = formData.weakSubjects.includes(subject);
                    return (
                      <button key={subject}
                        onClick={() => setFormData({ ...formData, weakSubjects: toggleArrayItem(formData.weakSubjects, subject) })}
                        className={`py-2 rounded-xl border text-xs font-semibold transition-all ${
                          on ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-muted/60 border-border text-foreground'
                        }`}>
                        {on && '✓ '}{subject}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div>
              {[
                { label: 'Target Year', value: profileData?.profile?.targetYear || 'Not set' },
                { label: 'Study Hours', value: profileData?.profile?.studyHoursPerDay ? `${hoursLabel(profileData.profile.studyHoursPerDay)} hr/day` : 'Not set' },
                { label: 'Board %', value: profileData?.profile?.boardPercentage || 'Not set' },
                { label: 'Mock Score', value: profileData?.profile?.mockScore || 'Not added' },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center py-2.5 border-b border-border/50 last:border-0">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  {item.label === 'Target Year' && isPastTargetYear(String(item.value)) ? (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="text-sm font-semibold text-amber-600 dark:text-amber-400"
                    >
                      {item.value} · exam over, update
                    </button>
                  ) : (
                    <span className="text-sm font-semibold text-foreground">{item.value}</span>
                  )}
                </div>
              ))}
              {profileData?.profile?.weakSubjects?.length > 0 && (
                <div className="flex justify-between items-center pt-2.5">
                  <span className="text-sm text-muted-foreground">Weak Subjects</span>
                  <div className="flex gap-1 flex-wrap justify-end">
                    {profileData.profile.weakSubjects.map((s: string) => (
                      <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-semibold">{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className={`${cardCls} p-4 lg:col-span-5 lg:col-start-1 lg:row-start-4`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-foreground text-sm">Achievements</h3>
            <span className="text-[11px] font-semibold text-muted-foreground">{unlockedCount}/{achievements.length} unlocked</span>
          </div>
          <div className="grid grid-cols-4 gap-2 lg:grid-cols-2 xl:grid-cols-4 lg:gap-3">
            {achievements.map((a) => (
              <div key={a.label}
                className={`text-center py-3 rounded-xl border ${a.unlocked ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50' : 'bg-muted/30 border-border opacity-50 grayscale'}`}>
                <div className="text-2xl mb-1">{a.icon}</div>
                <p className="text-[10px] text-foreground font-medium leading-tight px-0.5">{a.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Upgrade CTA */}
        {BILLING_ENABLED && profileData?.subscription?.plan === 'free' && (
          <div className="rounded-2xl p-4 border-2 border-primary/20 lg:col-span-7 lg:col-start-6" style={{ background: 'var(--gradient-glass)', boxShadow: 'var(--shadow-glow-primary)' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
                <Crown className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Go Pro</h3>
                <p className="text-xs text-muted-foreground">Unlimited revisions & features</p>
              </div>
            </div>
            <button
              onClick={() => {
                setUpgradeError('');
                setUpgradeMessage('');
                setShowUpgradeModal(true);
              }}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-primary-foreground"
              style={{ background: 'var(--gradient-primary)' }}
            >
              <Crown className="w-4 h-4 inline mr-1.5" /> Upgrade - Rs 149/mo
            </button>
          </div>
        )}

        {/* Settings: language + referral */}
        <div className={`${cardCls} divide-y divide-border/60 md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 lg:grid-cols-1 lg:gap-0 lg:divide-y xl:grid-cols-2 xl:gap-4 xl:divide-y-0 lg:col-span-7 lg:col-start-6 lg:row-start-2`}>
          <div className="p-4 flex items-center justify-between md:gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-sky-500/10 flex items-center justify-center">
                <Globe className="w-4 h-4 text-sky-600" />
              </div>
              <span className="font-semibold text-foreground text-sm">{t('profile.language')}</span>
            </div>
            <div className="flex items-center gap-1 p-1 bg-muted rounded-xl">
              {(['en', 'hi'] as const).map((buttonLang) => (
                <button key={buttonLang} onClick={() => handleLanguageChange(buttonLang)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    language === buttonLang ? 'bg-[#2563EB] text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}>
                  {buttonLang === 'en' ? 'EN' : 'हिं'}
                </button>
              ))}
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-foreground text-sm">Referral Code</h3>
              {BILLING_ENABLED && (
                <span className="text-[11px] text-muted-foreground">Invite friends, earn premium days</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 px-3 py-2.5 rounded-xl bg-muted border border-border text-sm font-mono font-semibold text-foreground md:min-w-0 md:truncate">
                {profileData?.referralCode || 'Loading...'}
              </div>
              <button
                onClick={copyReferralCode}
                disabled={!profileData?.referralCode}
                className="px-3 py-2.5 rounded-xl border border-[#2563EB]/20 bg-[#2563EB]/10 text-[#2563EB] text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 md:shrink-0"
              >
                {copiedReferral ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedReferral ? 'Copied' : 'Copy'}
              </button>
            </div>
            {BILLING_ENABLED && (
              <div className="mt-3 rounded-xl bg-muted/40 border border-border px-3 py-2 text-[11px] text-muted-foreground leading-relaxed">
                Share this code with friends. They can enter it while upgrading to Pro.
                You get referral premium reward after their first successful paid activation.
              </div>
            )}
          </div>
        </div>

        {/* Account actions */}
        <div className="space-y-2 pt-1 lg:col-span-7 lg:col-start-6 lg:row-start-3">
          <button onClick={logout}
            className={`w-full ${cardCls} rounded-2xl p-3.5 flex items-center justify-center gap-2 text-foreground font-semibold text-sm hover:border-destructive/40 transition-colors`}>
            <LogOut className="w-4 h-4" /> Logout
          </button>
          <button
            onClick={() => {
              setDeleteError('');
              setDeleteDialogOpen(true);
            }}
            disabled={deletingAccount}
            className="w-full py-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-destructive/80 hover:text-destructive transition-colors disabled:opacity-60"
          >
            {deletingAccount ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            {deletingAccount ? 'Deleting Account...' : 'Delete Account'}
          </button>
        </div>
        </div>
      </div>

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!deletingAccount) {
            setDeleteDialogOpen(open);
            if (!open) setDeleteError('');
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete your account and all associated data? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl px-3 py-2">
              {deleteError}
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingAccount}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleDeleteAccount();
              }}
              disabled={deletingAccount}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletingAccount ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {BILLING_ENABLED && showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md rounded-2xl bg-card border border-border p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">Upgrade to Pro</h3>
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center"
              >
                <X className="w-4 h-4 text-foreground" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Coupon Code</label>
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon"
                  className="flex-1 px-3 py-2 rounded-xl bg-muted border border-border text-sm text-foreground"
                />
                <button
                  onClick={applyCoupon}
                  disabled={couponLoading}
                  className="px-3 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Referral Code (Optional)</label>
              <input
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="Enter referral"
                className="w-full px-3 py-2 rounded-xl bg-muted border border-border text-sm text-foreground"
              />
              <p className="text-[11px] text-muted-foreground">
                Use a friend&apos;s code before payment. Referral is locked to your account once applied.
              </p>
            </div>

            <div className="rounded-xl bg-muted/50 border border-border p-3 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Base price</span>
                <span className="text-foreground font-semibold">{formatRupees(pricing.baseAmountPaise)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-success font-semibold">- {formatRupees(pricing.discountAmountPaise)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-1 border-t border-border">
                <span className="text-foreground">Payable</span>
                <span className="text-foreground">{formatRupees(pricing.finalAmountPaise)}</span>
              </div>
            </div>

            {upgradeError && (
              <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl px-3 py-2">
                {upgradeError}
              </div>
            )}
            {upgradeMessage && (
              <div className="text-sm text-primary bg-primary/10 border border-primary/20 rounded-xl px-3 py-2">
                {upgradeMessage}
              </div>
            )}

            <button
              onClick={startPremiumCheckout}
              disabled={upgradeLoading}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-primary-foreground flex items-center justify-center gap-2"
              style={{ background: 'var(--gradient-primary)' }}
            >
              {upgradeLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Crown className="w-4 h-4" />
                  Pay {formatRupees(pricing.finalAmountPaise)}
                </>
              )}
            </button>
          </motion.div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default Profile;

