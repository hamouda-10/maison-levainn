import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  Smartphone,
  Store,
  X,
  Zap,
} from 'lucide-react';
import {
  DELIVERY_SLOTS,
  FREE_DELIVERY_THRESHOLD_EGP,
  GOVERNORATES,
  PAYMENT_METHODS,
  PROMO_CODES,
  formatEgp,
} from '../data/bakeryData';
import {
  CartItem,
  OrderRecord,
  PaymentMethodId,
  ShippingDetails,
} from '../types/bakery';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  appliedPromo: string | null;
  onClose: () => void;
  onOrderComplete: (order: OrderRecord) => void;
}

const INITIAL_SHIPPING: ShippingDetails = {
  fullName: '',
  phone: '',
  governorateId: 'cairo',
  district: '',
  address: '',
  deliverySlot: DELIVERY_SLOTS[0],
  notes: '',
};

function generateFawryCode(): string {
  const p1 = Math.floor(100 + Math.random() * 900);
  const p2 = Math.floor(100 + Math.random() * 900);
  return `784-${p1}-${p2}`;
}

function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `#ML-${num}`;
}

function detectCardBrand(num: string): string {
  const digits = num.replace(/\D/g, '');
  if (digits.startsWith('5078')) return 'ميزة (Meeza)';
  if (digits.startsWith('4')) return 'فيزا (Visa)';
  if (/^5[1-5]/.test(digits)) return 'ماستركارد (Mastercard)';
  return 'بطاقة بنكية';
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  items,
  appliedPromo,
  onClose,
  onOrderComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [shipping, setShipping] = useState<ShippingDetails>(INITIAL_SHIPPING);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');

  // Payment-specific inputs
  const [walletSenderPhone, setWalletSenderPhone] = useState('');
  const [instaPayHandle, setInstaPayHandle] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  const [fawryCode, setFawryCode] = useState(() => generateFawryCode());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (open) {
      setStep(1);
      setErrorMsg('');
      setCompletedOrder(null);
      setFawryCode(generateFawryCode());
    }
  }, [open]);

  const selectedGov = useMemo(
    () => GOVERNORATES.find((g) => g.id === shipping.governorateId) || GOVERNORATES[0],
    [shipping.governorateId]
  );

  const subtotalEgp = items.reduce(
    (sum, item) => sum + item.unitPriceEgp * item.quantity,
    0
  );
  const promoInfo = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const discountEgp = promoInfo ? Math.round(subtotalEgp * promoInfo.discountRate) : 0;
  const afterDiscount = Math.max(0, subtotalEgp - discountEgp);
  const isCairoOrGiza =
    selectedGov.id === 'cairo' || selectedGov.id === 'giza';
  const shippingEgp =
    isCairoOrGiza && afterDiscount >= FREE_DELIVERY_THRESHOLD_EGP
      ? 0
      : selectedGov.shippingEgp;
  const totalEgp = afterDiscount + shippingEgp;

  if (!open) return null;

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = shipping.phone.replace(/\s|-/g, '');
    if (shipping.fullName.trim().length < 3) {
      setErrorMsg('يرجى إدخال الاسم الكامل.');
      return;
    }
    if (!/^01[0125]\d{8}$/.test(cleanedPhone)) {
      setErrorMsg('يرجى إدخال رقم موبايل مصري صحيح (١١ رقماً يبدأ بـ 01).');
      return;
    }
    if (shipping.address.trim().length < 6) {
      setErrorMsg('يرجى كتابة العنوان التفصيلي لتوصيل المخبوزات بدقة.');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    let paymentReference: string | undefined;

    if (paymentMethod === 'vodafone_cash') {
      const cleaned = walletSenderPhone.replace(/\s|-/g, '');
      if (!/^01[0125]\d{8}$/.test(cleaned)) {
        setErrorMsg('يرجى إدخال رقم المحفظة المصرية التي تم التحويل منها.');
        return;
      }
      paymentReference = `محفظة ${cleaned}`;
    } else if (paymentMethod === 'instapay') {
      if (instaPayHandle.trim().length < 3) {
        setErrorMsg('يرجى إدخال اسم حساب إنستاباي أو رقم المرجع للتحويل.');
        return;
      }
      paymentReference = instaPayHandle.trim();
    } else if (paymentMethod === 'fawry') {
      paymentReference = `كود فوري ${fawryCode}`;
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setErrorMsg('يرجى إدخال رقم بطاقة بنكية صحيح مكوّن من ١٦ رقماً.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim()) || cardCvv.trim().length < 3) {
        setErrorMsg('يرجى التحقق من تاريخ الانتهاء ورمز الأمان CVV.');
        return;
      }
      if (cardHolder.trim().length < 3) {
        setErrorMsg('يرجى إدخال الاسم المدون على البطاقة.');
        return;
      }
      paymentReference = `${detectCardBrand(digits)} •••• ${digits.slice(-4)}`;
    } else {
      paymentReference = 'دفع نقدي عند الاستلام';
    }

    setErrorMsg('');
    const chosenMethod = PAYMENT_METHODS.find((m) => m.id === paymentMethod)!;
    const order: OrderRecord = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toLocaleString('ar-EG'),
      items: [...items],
      subtotalEgp,
      discountEgp,
      shippingEgp,
      totalEgp,
      paymentMethod,
      paymentLabel: chosenMethod.name,
      paymentReference,
      shipping: { ...shipping },
      status: 'confirmed',
    };

    setCompletedOrder(order);
    setStep(3);
    onOrderComplete(order);
  };

  const renderPaymentIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'vodafone_cash':
        return <Smartphone className="w-5 h-5 text-[#5A3418]" />;
      case 'instapay':
        return <Zap className="w-5 h-5 text-[#5A3418]" />;
      case 'fawry':
        return <Store className="w-5 h-5 text-[#5A3418]" />;
      case 'card':
        return <CreditCard className="w-5 h-5 text-[#5A3418]" />;
      case 'cod':
        return <Banknote className="w-5 h-5 text-[#5A3418]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2A1C12]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FBF4E2] text-[#2A1C12] rounded-2xl border border-[#5A3418]/25 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-[#FBF4E2] px-6 py-4 border-b border-[#5A3418]/15 flex items-center justify-between">
          <div>
            <h2 id="checkout-modal-title" className="d text-3xl text-[#5A3418]">
              {step === 1 && 'بيانات التوصيل'}
              {step === 2 && 'اختر وسيلة الدفع (ج.م)'}
              {step === 3 && 'تم تأكيد طلبك بنجاح'}
            </h2>
            {step < 3 && (
              <div className="mt-1 flex items-center gap-2 text-xs font-bold text-[#5A3418]/75">
                <span className={step === 1 ? 'text-[#5A3418] underline' : ''}>
                  ١. العنوان والموعد
                </span>
                <span>·</span>
                <span className={step === 2 ? 'text-[#5A3418] underline' : ''}>
                  ٢. الدفع بالعملة المصرية
                </span>
                <span>·</span>
                <span>٣. الإيصال الفوري</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة إتمام الطلب"
            className="w-9 h-9 rounded-full hover:bg-[#5A3418]/10 text-[#5A3418] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* STEP 1: Shipping Details */}
          {step === 1 && (
            <form onSubmit={handleNextToPayment} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                    الاسم الكامل *
                  </label>
                  <input
                    type="text"
                    required
                    value={shipping.fullName}
                    onChange={(e) =>
                      setShipping({ ...shipping, fullName: e.target.value })
                    }
                    placeholder="مثال: أحمد محمود"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 text-sm focus:outline-none focus:border-[#5A3418]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                    رقم الموبايل المصري *
                  </label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={shipping.phone}
                    onChange={(e) =>
                      setShipping({ ...shipping, phone: e.target.value })
                    }
                    placeholder="01012345678"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 text-sm text-right focus:outline-none focus:border-[#5A3418] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                    المحافظة *
                  </label>
                  <select
                    value={shipping.governorateId}
                    onChange={(e) =>
                      setShipping({ ...shipping, governorateId: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 text-sm font-semibold focus:outline-none focus:border-[#5A3418]"
                  >
                    {GOVERNORATES.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({formatEgp(g.shippingEgp)})
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-[#5A3418]/75">
                    الوقت المتوقع: {selectedGov.etaText}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                    المنطقة / الحي
                  </label>
                  <input
                    type="text"
                    value={shipping.district}
                    onChange={(e) =>
                      setShipping({ ...shipping, district: e.target.value })
                    }
                    placeholder="مثال: الزمالك / المعادي / الشيخ زايد"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 text-sm focus:outline-none focus:border-[#5A3418]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                  العنوان التفصيلي (الشارع، رقم العمارة، الدور، الشقة) *
                </label>
                <input
                  type="text"
                  required
                  value={shipping.address}
                  onChange={(e) =>
                    setShipping({ ...shipping, address: e.target.value })
                  }
                  placeholder="مثال: ١٨ شارع ٢٦ يوليو، الدور الرابع، شقة ٨"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 text-sm focus:outline-none focus:border-[#5A3418]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                    موعد التوصيل المفضّل
                  </label>
                  <select
                    value={shipping.deliverySlot}
                    onChange={(e) =>
                      setShipping({ ...shipping, deliverySlot: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 text-sm font-semibold focus:outline-none focus:border-[#5A3418]"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                    ملاحظات للفرن أو المندوب (اختياري)
                  </label>
                  <input
                    type="text"
                    value={shipping.notes}
                    onChange={(e) =>
                      setShipping({ ...shipping, notes: e.target.value })
                    }
                    placeholder="مثال: تقطيع خبز الريف شرائح"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 text-sm focus:outline-none focus:border-[#5A3418]"
                  />
                </div>
              </div>

              {/* Mini Order Summary */}
              <div className="p-4 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/15 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="space-y-0.5">
                  <div className="text-xs text-[#2A1C12]/70">
                    قيمة المنتجات: <strong className="tabular-nums">{formatEgp(afterDiscount)}</strong> · التوصيل:{' '}
                    <strong className="tabular-nums">
                      {shippingEgp === 0 ? 'مجاني' : formatEgp(shippingEgp)}
                    </strong>
                  </div>
                  <div className="font-extrabold text-base text-[#5A3418] tabular-nums">
                    الإجمالي النهائي: {formatEgp(totalEgp)}
                  </div>
                </div>
                <button
                  type="submit"
                  className="pill"
                >
                  المتابعة لاختيار الدفع
                </button>
              </div>

              {errorMsg && (
                <p className="text-sm font-bold text-red-700">{errorMsg}</p>
              )}
            </form>
          )}

          {/* STEP 2: Egyptian Payment Methods */}
          {step === 2 && (
            <form onSubmit={handleSubmitOrder} className="space-y-5">
              <div className="grid grid-cols-1 gap-2.5">
                {PAYMENT_METHODS.map((method) => {
                  const selected = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(method.id);
                        setErrorMsg('');
                      }}
                      className={`w-full p-4 rounded-xl border text-right transition-all cursor-pointer flex items-start gap-3.5 ${
                        selected
                          ? 'bg-[#F1D58A]/45 border-[#5A3418] ring-1 ring-[#5A3418]'
                          : 'bg-[#F6EEDF] border-[#5A3418]/15 hover:border-[#5A3418]/50'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {renderPaymentIcon(method.id)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-sm sm:text-base text-[#5A3418]">
                            {method.name}
                          </span>
                          <span className="text-xs font-bold text-[#8B4B1F] whitespace-nowrap">
                            {method.badgeText}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-[#2A1C12]/75">
                          {method.shortDesc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Payment Instruction Panel */}
              <div className="p-5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 space-y-4">
                {paymentMethod === 'vodafone_cash' && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#5A3418]/15">
                      <div>
                        <div className="text-xs font-bold text-[#5A3418]/75">
                          حوّل مبلغ {formatEgp(totalEgp)} إلى محفظة ميزون لوفان:
                        </div>
                        <div className="mt-1 text-lg font-extrabold text-[#5A3418] tabular-nums" dir="ltr">
                          01028459100
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText('vc', '01028459100')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5A3418] text-[#FBF4E2] text-xs font-bold cursor-pointer"
                      >
                        {copiedKey === 'vc' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'vc' ? 'تم النسخ' : 'نسخ الرقم'}</span>
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                        رقم المحفظة المحوَّل منها (فودافون / أورنج / اتصالات / WE) *
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={walletSenderPhone}
                        onChange={(e) => setWalletSenderPhone(e.target.value)}
                        placeholder="010xxxxxxxx"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FBF4E2] border border-[#5A3418]/25 text-sm text-right tabular-nums focus:outline-none focus:border-[#5A3418]"
                      />
                    </div>
                  </>
                )}

                {paymentMethod === 'instapay' && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#5A3418]/15">
                      <div>
                        <div className="text-xs font-bold text-[#5A3418]/75">
                          عنوان الدفع اللحظي عبر إنستاباي (IPA):
                        </div>
                        <div className="mt-1 text-lg font-extrabold text-[#5A3418]" dir="ltr">
                          maisonlevain@instapay
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText('ipa', 'maisonlevain@instapay')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5A3418] text-[#FBF4E2] text-xs font-bold cursor-pointer"
                      >
                        {copiedKey === 'ipa' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'ipa' ? 'تم النسخ' : 'نسخ العنوان'}</span>
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#5A3418] mb-1.5">
                        حسابك على إنستاباي أو رقم مرجع التحويل *
                      </label>
                      <input
                        type="text"
                        value={instaPayHandle}
                        onChange={(e) => setInstaPayHandle(e.target.value)}
                        placeholder="مثال: ahmed@instapay أو رقم العملية"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FBF4E2] border border-[#5A3418]/25 text-sm focus:outline-none focus:border-[#5A3418]"
                      />
                    </div>
                  </>
                )}

                {paymentMethod === 'fawry' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#5A3418]/75">
                          كود دفع فوري باي المرجعي الخاص بطلبك:
                        </div>
                        <div className="mt-1 text-2xl font-extrabold text-[#5A3418] tabular-nums" dir="ltr">
                          {fawryCode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText('fawry', fawryCode)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5A3418] text-[#FBF4E2] text-xs font-bold cursor-pointer"
                      >
                        {copiedKey === 'fawry' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'fawry' ? 'تم النسخ' : 'نسخ الكود'}</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#2A1C12]/80 leading-relaxed">
                      يمكنك سداد مبلغ <strong className="tabular-nums">{formatEgp(totalEgp)}</strong> في أي منفذ فوري أو من خلال تطبيق myFawry باستخدام الكود أعلاه خلال ٢٤ ساعة.
                    </p>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[#5A3418]">
                      <span className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        دفع مشفّر بالعملة المصرية (ج.م)
                      </span>
                      <span>{detectCardBrand(cardNumber)}</span>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#5A3418] mb-1">
                        رقم البطاقة *
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                          const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
                          setCardNumber(formatted);
                        }}
                        placeholder="5078 1234 5678 9012"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FBF4E2] border border-[#5A3418]/25 text-sm text-right tabular-nums focus:outline-none focus:border-[#5A3418]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#5A3418] mb-1">
                          تاريخ الانتهاء *
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                            const formatted =
                              digits.length > 2
                                ? `${digits.slice(0, 2)}/${digits.slice(2)}`
                                : digits;
                            setCardExpiry(formatted);
                          }}
                          placeholder="08/28"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#FBF4E2] border border-[#5A3418]/25 text-sm text-right tabular-nums focus:outline-none focus:border-[#5A3418]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#5A3418] mb-1">
                          رمز الأمان CVV *
                        </label>
                        <input
                          type="password"
                          dir="ltr"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) =>
                            setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          placeholder="123"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#FBF4E2] border border-[#5A3418]/25 text-sm text-right tabular-nums focus:outline-none focus:border-[#5A3418]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#5A3418] mb-1">
                        الاسم على البطاقة *
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="AHMED MAHMOUD"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FBF4E2] border border-[#5A3418]/25 text-sm focus:outline-none focus:border-[#5A3418]"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="space-y-1.5 text-sm text-[#2A1C12]/85">
                    <p className="font-bold text-[#5A3418]">
                      الدفع نقداً أو بالبطاقة عند استلام طلبك ساخناً
                    </p>
                    <p className="text-xs leading-relaxed">
                      المبلغ المطلوب سداده للمندوب عند التوصيل هو{' '}
                      <strong className="tabular-nums text-[#5A3418]">{formatEgp(totalEgp)}</strong> بدون أي رسوم إضافية للدفع عند الاستلام.
                    </p>
                  </div>
                )}
              </div>

              {errorMsg && (
                <p className="text-sm font-bold text-red-700">{errorMsg}</p>
              )}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setStep(1);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full border border-[#5A3418]/30 text-[#5A3418] font-bold text-sm hover:bg-[#5A3418]/10 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>العودة لبيانات التوصيل</span>
                </button>

                <button
                  type="submit"
                  className="pill"
                >
                  تأكيد الطلب الآن · {formatEgp(totalEgp)}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Order Confirmation Receipt */}
          {step === 3 && completedOrder && (
            <div className="space-y-6">
              <div className="text-center py-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#F1D58A]/70 text-[#5A3418] flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="mt-4 d text-4xl text-[#5A3418]">
                  بالهناء والشفاء، {completedOrder.shipping.fullName}
                </h3>
                <p className="mt-2 text-sm text-[#2A1C12]/80">
                  تم استلام طلبك رقم{' '}
                  <strong className="text-[#5A3418] tabular-nums">
                    {completedOrder.orderNumber}
                  </strong>{' '}
                  وهو الآن قيد التجهيز في فرن ميزون لوفان.
                </p>
              </div>

              {/* Order Status Tracker */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                <div className="p-3 rounded-xl bg-[#5A3418] text-[#FBF4E2]">
                  ١. تم تأكيد الطلب
                </div>
                <div className="p-3 rounded-xl bg-[#F1D58A]/65 text-[#5A3418]">
                  ٢. قيد التجهيز بالفرن
                </div>
                <div className="p-3 rounded-xl bg-[#F6EEDF] text-[#5A3418]/60 border border-[#5A3418]/15">
                  ٣. في الطريق إليك
                </div>
              </div>

              {/* Receipt Box */}
              <div className="p-5 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 space-y-3 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-[#5A3418]/15 text-xs">
                  <div>
                    <span className="text-[#5A3418]/70 block">وسيلة الدفع</span>
                    <strong className="text-[#5A3418]">{completedOrder.paymentLabel}</strong>
                    {completedOrder.paymentReference && (
                      <div className="text-[#2A1C12]/75 mt-0.5 tabular-nums">
                        {completedOrder.paymentReference}
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="text-[#5A3418]/70 block">التوصيل إلى</span>
                    <strong className="text-[#2A1C12]">
                      {completedOrder.shipping.district ? `${completedOrder.shipping.district}، ` : ''}
                      {completedOrder.shipping.address}
                    </strong>
                    <div className="text-[#2A1C12]/75 mt-0.5">
                      {completedOrder.shipping.deliverySlot}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {completedOrder.items.map((item) => (
                    <div key={item.key} className="flex justify-between text-xs sm:text-sm">
                      <span>
                        {item.quantity} × {item.name} ({item.variantLabel})
                      </span>
                      <span className="font-bold tabular-nums">
                        {formatEgp(item.unitPriceEgp * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#5A3418]/20 space-y-1 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{formatEgp(completedOrder.subtotalEgp)}</span>
                  </div>
                  {completedOrder.discountEgp > 0 && (
                    <div className="flex justify-between text-[#8B4B1F]">
                      <span>الخصم</span>
                      <span className="tabular-nums">- {formatEgp(completedOrder.discountEgp)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>التوصيل</span>
                    <span className="tabular-nums">
                      {completedOrder.shippingEgp === 0
                        ? 'مجاني'
                        : formatEgp(completedOrder.shippingEgp)}
                    </span>
                  </div>
                  <div className="pt-2 flex justify-between text-base font-extrabold text-[#5A3418]">
                    <span>الإجمالي النهائي</span>
                    <span className="tabular-nums">{formatEgp(completedOrder.totalEgp)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button type="button" onClick={onClose} className="pill">
                  العودة إلى ميزون لوفان
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
