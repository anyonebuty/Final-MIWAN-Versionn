import { useMemo, useRef, useState } from "react";
import { ArrowLeft, BadgeCheck, CalendarCheck, Minus, Plus, TriangleAlert } from "lucide-react";
import "./bookings.css";

export type BookingLocation = { name: string; image: string; note: string };
export type BookingCategory = {
  id: string;
  title: string;
  color: string;
  locations: BookingLocation[];
};

type BookingOption = {
  key: string;
  label: string;
  categoryTitle: string;
  image: string;
  note: string;
};

/* أسعار تقديرية مقترحة بالريال السعودي */
const PRICE_SELF_PER_PLACE = 40;
const PRICE_GUIDED_PER_PLACE = 120;
const PRICE_TRANSPORT_PER_VISITOR = 35;
const SERVICE_FEE_RATE = 0.1;

function discountRate(visitors: number) {
  if (visitors >= 10) return 0.15;
  if (visitors >= 6) return 0.1;
  if (visitors >= 3) return 0.05;
  return 0;
}

function quote(visitors: number, places: number, guided: boolean, transport: boolean) {
  const experienceUnit = guided ? PRICE_GUIDED_PER_PLACE : PRICE_SELF_PER_PLACE;
  const experienceGross = experienceUnit * visitors * places;
  const discount = Math.round(experienceGross * discountRate(visitors));
  const transportCost = transport ? PRICE_TRANSPORT_PER_VISITOR * visitors : 0;
  const subtotal = experienceGross - discount + transportCost;
  const fee = Math.round(subtotal * SERVICE_FEE_RATE);
  return { experienceUnit, experienceGross, discount, transportCost, fee, total: subtotal + fee };
}

const money = (value: number) => `${Math.round(value).toLocaleString("en-US")} ر.س`;
const TIME_SLOTS = ["08:00 صباحًا", "10:00 صباحًا", "04:00 عصرًا", "06:00 مساءً"];

type Errors = Partial<Record<"experience" | "name" | "phone" | "date" | "time", string>>;

type SubmittedBooking = {
  places: string[];
  date: string;
  time: string;
  visitors: number;
  guided: boolean;
  transport: boolean;
  total: number;
};

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function prettyDate(iso: string) {
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString("ar-u-ca-gregory-nu-latn", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function BookingsPage({ categories }: { categories: BookingCategory[] }) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [selectedPlaces, setSelectedPlaces] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [visitors, setVisitors] = useState(2);
  const [notes, setNotes] = useState("");
  const [guided, setGuided] = useState(false);
  const [transport, setTransport] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState<SubmittedBooking | null>(null);
  const formRef = useRef<HTMLElement>(null);

  const category = categories.find((item) => item.id === categoryId) ?? categories[0];
  const options = useMemo<BookingOption[]>(
    () =>
      categories.flatMap((item) =>
        item.locations.map((location) => ({
          key: `${item.id}|${location.name}`,
          label: location.name,
          categoryTitle: item.title,
          image: location.image,
          note: location.note,
        })),
      ),
    [categories],
  );
  const selectedOptions = selectedPlaces
    .map((key) => options.find((option) => option.key === key))
    .filter((option): option is BookingOption => Boolean(option));
  const selectedNames = selectedOptions.map((option) => option.label);
  const price = quote(visitors, selectedOptions.length, guided, transport);

  const togglePlace = (key: string) => {
    setSelectedPlaces((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
    setSubmitted(null);
    setErrors((old) => ({ ...old, experience: undefined }));
  };

  const choose = (key: string) => {
    togglePlace(key);
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (selectedPlaces.length === 0) next.experience = "أضف موقعًا واحدًا على الأقل إلى رحلتك.";
    if (name.trim().length < 2) next.name = "اكتب اسم الزائر.";
    if (!/^\+?\d{9,15}$/.test(phone.replace(/[\s-]/g, ""))) next.phone = "أدخل رقم جوال صحيحًا (9 إلى 15 رقمًا).";
    if (!date) next.date = "اختر التاريخ المفضل.";
    else if (date < todayIso()) next.date = "اختر تاريخًا لم يمضِ.";
    if (!time) next.time = "اختر الوقت المفضل.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitted({
      places: selectedNames,
      date,
      time,
      visitors,
      guided,
      transport,
      total: price.total,
    });
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const reset = () => {
    setSubmitted(null);
    setSelectedPlaces([]);
    setName("");
    setPhone("");
    setDate("");
    setTime("");
    setVisitors(2);
    setNotes("");
    setGuided(false);
    setTransport(false);
    setErrors({});
  };

  if (!category) {
    return <main className="page bookings-page"><div className="content-width">لا توجد مواقع متاحة للحجز حاليًا.</div></main>;
  }

  return (
    <main className="page bookings-page">
      <header className="simple-header content-width">
        <div>
          <span className="eyebrow">خطّط لرحلتك</span>
          <h1>الحجوزات</h1>
          <p>اختر موقعًا أو أكثر من الفئات الأربع،<br />واجمعها في رحلة واحدة.</p>
        </div>
      </header>

      <nav className="map-location-picker content-width" aria-label="فئات التجارب">
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            className={categoryId === item.id ? "active" : ""}
            style={{ "--pin": item.color } as React.CSSProperties}
            aria-pressed={categoryId === item.id}
            onClick={() => setCategoryId(item.id)}
          >
            {item.title}
          </button>
        ))}
      </nav>

      <section className="locations-section content-width">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">{category.title}</span>
            <h2>أضف محطات إلى رحلتك</h2>
            <p className="bk-selection-hint">يمكنك اختيار أكثر من موقع، حتى من فئات مختلفة.</p>
          </div>
          <span className="count">{category.locations.length.toString().padStart(2, "0")}</span>
        </div>
        <div className="location-grid">
          {category.locations.map((location, index) => {
            const key = `${category.id}|${location.name}`;
            const isSelected = selectedPlaces.includes(key);
            return (
              <button
                type="button"
                className={`location-card ${isSelected ? "bk-selected" : ""}`}
                key={location.name}
                aria-pressed={isSelected}
                onClick={() => choose(key)}
              >
                <span className="location-image">
                  <img src={location.image} alt="" />
                  <i>0{index + 1}</i>
                </span>
                <span className="location-copy">
                  <small>{category.title}</small>
                  <strong>{location.name}</strong>
                  <p>{location.note}</p>
                  <b>{isSelected ? "إزالة من الرحلة" : "إضافة إلى الرحلة"} <ArrowLeft size={16} /></b>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bk-itinerary content-width" aria-label="محطات الرحلة المختارة">
        <div className="bk-itinerary-head">
          <div>
            <span className="eyebrow">مسار الزيارة</span>
            <h2>محطات رحلتك</h2>
          </div>
          <span className="count">{selectedOptions.length.toString().padStart(2, "0")}</span>
        </div>
        {selectedOptions.length > 0 ? (
          <ol className="bk-route-list">
            {selectedOptions.map((option, index) => (
              <li key={option.key}>
                <span className="bk-route-number">{index + 1}</span>
                <div className="bk-route-name">
                  <small>{option.categoryTitle}</small>
                  <strong>{option.label}</strong>
                </div>
                <button type="button" onClick={() => togglePlace(option.key)} aria-label={`إزالة ${option.label} من الرحلة`}>إزالة</button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="bk-empty">لم تضف أي موقع بعد. اختر موقعًا من البطاقات أعلاه لبدء تكوين رحلتك.</p>
        )}
      </section>

      <section className="bk-section content-width" ref={formRef} id="booking-form">
        {submitted ? (
          <div className="bk-confirm" role="status">
            <BadgeCheck size={30} />
            <span className="eyebrow">عرض توضيحي</span>
            <h2>جُهّز طلب الرحلة</h2>
            <p>
              هذه نسخة تجريبية بلا خادم حجوزات: لم يُرسل الطلب إلى أي جهة، ولم يُحفظ، ولم يُؤكَّد أي حجز.
              هكذا سيظهر الطلب عند ربط الخدمة بنظام حقيقي.
            </p>
            <dl>
              <div><dt>محطات الرحلة</dt><dd>{submitted.places.join("، ")}</dd></div>
              <div><dt>الموعد</dt><dd>{prettyDate(submitted.date)} — {submitted.time}</dd></div>
              <div><dt>عدد الزوار</dt><dd>{submitted.visitors}</dd></div>
              <div><dt>المرشد السياحي</dt><dd>{submitted.guided ? "مطلوب" : "غير مطلوب"}</dd></div>
              <div><dt>المواصلات</dt><dd>{submitted.transport ? "مطلوبة" : "غير مطلوبة"}</dd></div>
              <div><dt>التقدير الإجمالي</dt><dd>{money(submitted.total)}</dd></div>
            </dl>
            <button type="button" onClick={reset}>طلب رحلة جديدة</button>
          </div>
        ) : (
          <form className="bk-form" onSubmit={submit} noValidate>
            <div className="bk-form-head">
              <CalendarCheck size={22} />
              <div>
                <span className="eyebrow">طلب رحلة</span>
                <h2>بيانات الحجز</h2>
              </div>
            </div>

            <div className="bk-field">
              <span>محطات الرحلة المختارة</span>
              <p className="bk-selected-summary">
                {selectedNames.length > 0 ? selectedNames.join("، ") : "أضف موقعًا أو أكثر من البطاقات أعلاه."}
              </p>
              {errors.experience && <em>{errors.experience}</em>}
            </div>

            <label className="bk-field">
              <span>اسم الزائر</span>
              <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" aria-invalid={!!errors.name} />
              {errors.name && <em>{errors.name}</em>}
            </label>

            <label className="bk-field">
              <span>رقم الجوال</span>
              <input
                type="tel"
                inputMode="tel"
                dir="ltr"
                className="bk-ltr"
                placeholder="05xxxxxxxx"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                aria-invalid={!!errors.phone}
              />
              {errors.phone && <em>{errors.phone}</em>}
            </label>

            <div className="bk-row">
              <label className="bk-field">
                <span>التاريخ المفضل</span>
                <input type="date" min={todayIso()} value={date} onChange={(event) => setDate(event.target.value)} aria-invalid={!!errors.date} />
                {errors.date && <em>{errors.date}</em>}
              </label>
              <label className="bk-field">
                <span>الوقت المفضل</span>
                <select value={time} onChange={(event) => setTime(event.target.value)} aria-invalid={!!errors.time}>
                  <option value="">اختر</option>
                  {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                </select>
                {errors.time && <em>{errors.time}</em>}
              </label>
            </div>

            <div className="bk-field">
              <span>عدد الزوار</span>
              <div className="bk-stepper">
                <button type="button" aria-label="إنقاص عدد الزوار" onClick={() => setVisitors((old) => Math.max(1, old - 1))} disabled={visitors <= 1}><Minus size={18} /></button>
                <strong aria-live="polite">{visitors}</strong>
                <button type="button" aria-label="زيادة عدد الزوار" onClick={() => setVisitors((old) => Math.min(20, old + 1))} disabled={visitors >= 20}><Plus size={18} /></button>
              </div>
            </div>

            <label className="bk-field">
              <span>ملاحظات (اختياري)</span>
              <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>

            <div className="bk-services">
              <label className="bk-check">
                <input type="checkbox" checked={guided} onChange={(event) => setGuided(event.target.checked)} />
                <span>أرغب بحجز الرحلة مع مرشد سياحي</span>
              </label>
              <label className="bk-check">
                <input type="checkbox" checked={transport} onChange={(event) => setTransport(event.target.checked)} />
                <span>أرغب بإضافة خدمة المواصلات</span>
              </label>
            </div>

            <aside className="bk-summary" aria-label="ملخص الحجز">
              <span className="eyebrow">ملخص الرحلة</span>
              <dl>
                <div><dt>عدد المحطات</dt><dd>{selectedOptions.length}</dd></div>
                <div><dt>المواقع</dt><dd>{selectedNames.length ? selectedNames.join("، ") : "لم تُحدد بعد"}</dd></div>
                <div><dt>الموعد</dt><dd>{date && time ? `${prettyDate(date)} — ${time}` : "لم يُحدد بعد"}</dd></div>
                <div><dt>عدد الزوار</dt><dd>{visitors}</dd></div>
                <div><dt>المرشد السياحي</dt><dd>{guided ? "مطلوب" : "غير مطلوب"}</dd></div>
                <div><dt>المواصلات</dt><dd>{transport ? "مطلوبة" : "غير مطلوبة"}</dd></div>
                <div><dt>تكلفة التجارب</dt><dd>{money(price.experienceGross)}</dd></div>
                {price.discount > 0 && <div><dt>خصم المجموعة</dt><dd>− {money(price.discount)}</dd></div>}
                <div><dt>خدمة المواصلات</dt><dd>{transport ? money(price.transportCost) : "بدون"}</dd></div>
                <div><dt>رسوم خدمة الحجز (10%)</dt><dd>{money(price.fee)}</dd></div>
                <div className="bk-total"><dt>الإجمالي التقديري</dt><dd>{money(price.total)}</dd></div>
              </dl>
              <p>أسعار تقديرية مقترحة للعرض فقط، ولا يوجد دفع إلكتروني أو تأكيد حجز في هذه النسخة.</p>
            </aside>

            {Object.keys(errors).length > 0 && (
              <div className="bk-alert" role="alert"><TriangleAlert size={17} /> راجع الحقول المظلّلة ثم أعد المحاولة.</div>
            )}
            <button type="submit" className="bk-submit">إرسال طلب الرحلة</button>
          </form>
        )}
      </section>

      <section className="bk-section content-width">
        <div className="bk-model">
          <span className="eyebrow">تفاصيل الأسعار</span>
          <h2>التجارب والخدمات</h2>
          <p>
            الأسعار التالية تقديرية للعرض في النموذج. تُحتسب التجربة لكل زائر ولكل موقع مختار،
            بينما تُحتسب المواصلات مرة واحدة لكل زائر في الرحلة.
          </p>
          <ul>
            <li><span>تجربة ذاتية</span><b>{money(PRICE_SELF_PER_PLACE)} للفرد لكل موقع</b></li>
            <li><span>تجربة مع مرشد سياحي</span><b>{money(PRICE_GUIDED_PER_PLACE)} للفرد لكل موقع</b></li>
            <li><span>خدمة المواصلات</span><b>{money(PRICE_TRANSPORT_PER_VISITOR)} للفرد للرحلة</b></li>
            <li><span>خصم المجموعات</span><b>5% من 3 · 10% من 6 · 15% من 10</b></li>
            <li><span>رسوم خدمة الحجز</span><b>10% من المجموع</b></li>
          </ul>
        </div>
      </section>
    </main>
  );
}
