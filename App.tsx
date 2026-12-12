import { useMemo, useState } from "react";
import { GoogleMapView, type GoogleMapPoint } from "./GoogleMapView";
import { BookingsPage } from "./Bookings";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Bot,
  CalendarCheck,
  Compass,
  Home,
  Map,
  MapPin,
  MessageCircle,
  Mountain,
  Send,
  Sparkles,
  Waves,
} from "lucide-react";

type Page =
  | { kind: "home" }
  | { kind: "map" }
  | { kind: "chat"; context?: string }
  | { kind: "bookings" }
  | { kind: "category"; category: string }
  | { kind: "detail"; location: string; category: string };

type Category = {
  id: string;
  title: string;
  eyebrow: string;
  image: string;
  color: string;
  icon: typeof Mountain;
  verified: boolean;
  locations: {
    name: string;
    image: string;
    note: string;
    coordinates?: { lat: number; lng: number };
    detail?: {
      intro: string;
      title: string;
      story: string;
      facts: { label: string; value: string }[];
      source: string;
      sourceUrl: string;
      additionalSource?: { label: string; url: string };
    };
  }[];
};

const categories: Category[] = [
  {
    id: "mosques",
    title: "المساجد",
    eyebrow: "عمارة وحكايات",
    image: "/photos/nabawi.jpg",
    color: "#087C72",
    icon: Sparkles,
    verified: true,
    locations: [
      {
        name: "المسجد النبوي",
        image: "/photos/nabawi.jpg",
        note: "من نواة المدينة الأولى؛ تعاقبت على عمارته توسعات عبر العصور.",
        coordinates: { lat: 24.4672, lng: 39.6111 },
        detail: {
          intro: "يا رفيق الرحلة، هنا بدأت حكاية مسجدٍ صار قلب المدينة وموضع اجتماع أهلها، ثم اتسعت عمارته جيلًا بعد جيل.",
          title: "مسجدٌ نمت حوله المدينة",
          story: "بناه النبي ﷺ بعد الهجرة، ثم شهد توسعة في عهده بعد خيبر. ومن بعده تعاقب الخلفاء والملوك على عمارته، فحفظ المسجد أثر بنائه الأول وهو يستقبل أعدادًا متزايدة من المصلين والزوار. اقرأ المكان طبقةً بعد طبقة؛ فكل توسعة فصلٌ من تاريخ المدينة.",
          facts: [
            { label: "بداية البناء", value: "في عهد النبي ﷺ بعد الهجرة" },
            { label: "أول توسعة موثقة", value: "في السنة السابعة للهجرة" },
            { label: "ملمح الحكاية", value: "توسعات متتابعة عبر العصور" },
          ],
          source: "سعوديبيديا — المسجد النبوي، تاريخ التوسعات",
          sourceUrl: "https://saudipedia.com/المسجد-النبوي",
        },
      },
      {
        name: "مسجد قباء",
        image: "/photos/nabawi.jpg",
        note: "محطة من محطات الهجرة النبوية، وحكاية مسجد تعاقبت عليه العمارة عبر العصور.",
        coordinates: { lat: 24.43917, lng: 39.61722 },
        detail: {
          intro: "ابدأ من قباء، حيث يأخذك راوي إلى محطة من حكاية الهجرة النبوية، ثم يعرّفك بمسجد تعاقبت على عمارته عصور مختلفة.",
          title: "قباء.. بداية الرحلة",
          story: "يا رفيق الرحلة، في قباء نزل النبي ﷺ عند قدومه مهاجرًا، وهنا أسّس مع أصحابه أول مسجد في الإسلام. لم تبقَ عمارته على صورة واحدة؛ فقد تعاقبت عليها مراحل من التجديد والتوسعة منذ عهد الخلفاء، حتى صار المسجد الذي نراه اليوم شاهدًا على امتداد حكاية المكان. وتختلف الروايات في مدة الإقامة بقباء، لذلك لا نجزم برقم واحد.",
          facts: [
            { label: "السياق التاريخي", value: "الهجرة النبوية إلى المدينة" },
            { label: "محور الحكاية", value: "مسجد قباء وعماراته عبر العصور" },
            { label: "ملاحظة توثيقية", value: "مدة الإقامة محل اختلاف بحسب الحلقة" },
          ],
          source: "سعوديبيديا — مسجد قباء، النشأة والعمارة عبر العصور",
          sourceUrl: "https://saudipedia.com/مسجد-قباء",
        },
      },
      {
        name: "مسجد القبلتين",
        image: "/photos/nabawi.jpg",
        note: "مسجد ارتبط بتحويل القبلة من بيت المقدس إلى الكعبة المشرفة.",
        coordinates: { lat: 24.4841, lng: 39.5789 },
        detail: {
          intro: "هنا، في بني سلمة، تحفظ جدران المسجد ذكرى تحوّلٍ عظيم في تاريخ المسلمين.",
          title: "حين اتجهت القبلة إلى الكعبة",
          story: "تروي كتب التاريخ أن النبي ﷺ كان يصلي الظهر في موضع المسجد، فلما نزل الوحي بتحويل القبلة من بيت المقدس إلى الكعبة المشرفة استدار في صلاته نحو المسجد الحرام. ومن تلك الحادثة أخذ المسجد اسمه، وبقي المكان يذكّر الزائر بأن القبلة الجديدة جُمعت عليها قلوب المسلمين في المدينة.",
          facts: [
            { label: "الموقع", value: "حي بني سلمة في المدينة" },
            { label: "الحدث المرتبط", value: "تحويل القبلة إلى الكعبة" },
            { label: "السنة", value: "الثانية للهجرة" },
          ],
          source: "سعوديبيديا — مسجد القبلتين، قصة تحويل القبلة",
          sourceUrl: "https://saudipedia.com/مسجد-القبلتين",
        },
      },
    ],
  },
  {
    id: "mountains",
    title: "الجبال",
    eyebrow: "تضاريس وذاكرة",
    image: "/photos/uhud.jpg",
    color: "#55A8D1",
    icon: Mountain,
    verified: false,
    locations: [
      {
        name: "جبل أحد",
        image: "/photos/uhud.jpg",
        note: "جبل شمالي شهد غزوة أُحد، وبجواره مقبرة شهدائها.",
        coordinates: { lat: 24.51028, lng: 39.61389 },
        detail: {
          intro: "ارفع بصرك إلى أُحد؛ جبلٌ حاضر في جغرافيا المدينة، وفي ذاكرة واحدة من أشهر وقائع السيرة.",
          title: "أُحد.. ذاكرة الصمود",
          story: "عند هذا الجبل وقعت غزوة أُحد، وعلى أرضه استُشهد حمزة بن عبدالمطلب رضي الله عنه ونفرٌ من الصحابة. وبالقرب منه جبل الرماة، الذي اتخذه الرماة موقعًا لهم في المعركة. تأمل التضاريس وأنت تسمع الحكاية؛ فالمكان يشرح كيف ارتبطت تفاصيل الأرض بأحداث ذلك اليوم.",
          facts: [
            { label: "الموقع", value: "شمال المسجد النبوي" },
            { label: "الحدث", value: "غزوة أُحد" },
            { label: "معلم مجاور", value: "جبل الرماة ومقبرة الشهداء" },
          ],
          source: "سعوديبيديا — جبل أُحد ومعالمه التاريخية",
          sourceUrl: "https://saudipedia.com/جبل-أُحُد",
        },
      },
      {
        name: "جبل عير",
        image: "/photos/uhud.jpg",
        note: "معلم جنوب المدينة قرب ذي الحليفة، ويُذكر حدًا جنوبيًا لحرمها.",
        coordinates: { lat: 24.37362, lng: 39.58166 },
        detail: {
          intro: "في جنوب المدينة، قرب ذي الحليفة، يقف جبل عير علامةً جغرافيةً ترد في وصف حدود حرم المدينة.",
          title: "عير.. علامة الجنوب",
          story: "يا رفيق الرحلة، لا تحمل كل معالم المدينة حكاية معركة أو بناء؛ فبعضها يعرّفك بالمكان وحدوده. يقع جبل عير جنوب المدينة قرب ذي الحليفة، وتذكره المصادر ضمن حدّ الحرم من الجهة الجنوبية. شاهده من مسافة وتأمل كيف ترسم الجبال إطار المدينة الطبيعي.",
          facts: [
            { label: "الاتجاه", value: "جنوب المدينة المنورة" },
            { label: "القرب", value: "منطقة ذي الحليفة" },
            { label: "الدلالة", value: "حد جنوبي لحرم المدينة" },
          ],
          source: "رسالة الحرمين — عير، وصف المكان وحدوده",
          sourceUrl: "https://risala.prh.gov.sa/ar/amaken/63",
        },
      },
      {
        name: "جبل الرماة (عينين)",
        image: "/photos/uhud.jpg",
        note: "موضع الرماة في غزوة أُحد، بجوار جبل أُحد.",
        coordinates: { lat: 24.50207, lng: 39.62971 },
        detail: {
          intro: "قرب أُحد يبرز جبلٌ صغيرٌ ارتبط اسمه بمهمة الرماة وموقعهم في المعركة.",
          title: "عينين.. موضع الرماة",
          story: "يسمّى جبل الرماة أيضًا جبل عينين. وفي غزوة أُحد اعتلاه الرماة لحماية ظهور المسلمين، فصار موضعه جزءًا من فهم أحداث المعركة. لا تنفصل حكايته عن الجبل الأكبر المجاور؛ فالمسافة بينهما تشرح للزائر كيف كان اختيار الموقع عنصرًا من عناصر القصة.",
          facts: [
            { label: "اسم آخر", value: "جبل عينين" },
            { label: "الموقع", value: "بجوار جبل أُحد" },
            { label: "الارتباط التاريخي", value: "موقع الرماة في غزوة أُحد" },
          ],
          source: "سعوديبيديا — جغرافيا المدينة المنورة، جبل الرماة",
          sourceUrl: "https://saudipedia.com/جغرافيا-المدينة-المنورة",
        },
      },
    ],
  },
  {
    id: "valleys",
    title: "الأودية",
    eyebrow: "ممرات ومشاهد",
    image: "/photos/valley.jpg",
    color: "#D98BA0",
    icon: Waves,
    verified: false,
    locations: [
      {
        name: "وادي العقيق",
        image: "/photos/valley.jpg",
        note: "مجرى موسمي غربي المدينة، عُرف في المصادر بالوادي المبارك.",
        detail: {
          intro: "يمتد العقيق في مشهد المدينة من طبيعتها إلى تاريخها؛ ماؤه موسمي، وعلى ضفافه شواهد من عصور متتابعة.",
          title: "العقيق.. الوادي المبارك",
          story: "يبدأ مجرى وادي العقيق من جنوب المدينة، ويمر بذي الحليفة، ثم يلتقي ببطحان قرب منطقة القبلتين، ويتصل لاحقًا بوادي قناة. وعلى ضفافه قامت قصور تاريخية، من أشهرها قصر عروة بن الزبير. تعال إليه بعينين: عين ترى مجرى الماء، وأخرى تتخيل حياة المزارع والقصور التي جاورت الوادي.",
          facts: [
            { label: "الطبيعة", value: "مجرى مائي موسمي" },
            { label: "اسم متداول", value: "الوادي المبارك" },
            { label: "معلم قريب", value: "قصر عروة بن الزبير" },
          ],
          source: "سعوديبيديا — وادي العقيق في المدينة المنورة",
          sourceUrl: "https://saudipedia.com/وادي-العقيق-في-المدينة-المنورة",
        },
      },
      {
        name: "وادي بطحان",
        image: "/photos/valley.jpg",
        note: "أحد أودية المدينة التي ارتبطت بها المزارع ومسارات الحياة قديمًا.",
        detail: {
          intro: "من جنوب المدينة إلى غربها، يرسم بطحان مجرىً عرفه أهلها واستقرت على ضفافه مزارع وبيوت.",
          title: "بطحان.. مجرى وحياة",
          story: "تصف وكالة الأنباء السعودية بطحان بأنه من أودية المدينة البارزة؛ مرّ بأحيائها من جهتها الجنوبية نحو الغرب، وقامت على ضفافه مزارع واستوطن الناس حوله. وتربط به بعض المصادر أخبارًا من السيرة، فننقلها منسوبةً إلى مصادرها، ونترك للزائر مساحةً ليميز بين الخبر التاريخي وما يحتاج إلى مزيد من التحقيق.",
          facts: [
            { label: "الموقع العام", value: "يمر بأحياء جنوب المدينة وغربها" },
            { label: "ملمح تاريخي", value: "مزارع واستيطان على ضفافه" },
            { label: "المصدر", value: "وكالة الأنباء السعودية" },
          ],
          source: "وكالة الأنباء السعودية — أودية المدينة المنورة، وادي بطحان",
          sourceUrl: "https://www.spa.gov.sa/680460",
        },
      },
      {
        name: "وادي الرانوناء",
        image: "/photos/valley.jpg",
        note: "في بطنه يقع موضع مسجد الجمعة التاريخي شمال قباء.",
        detail: {
          intro: "قرب قباء يمر وادي الرانوناء، وفي بطنه موضع مسجدٍ حفظت كتب المدينة حكايته.",
          title: "الرانوناء.. جمعة في طريق الهجرة",
          story: "عند خروج النبي ﷺ من قباء إلى المدينة أدركته الجمعة، فصلى في موضع بني فيه مسجد الجمعة لاحقًا، في بطن وادي الرانوناء. هنا تلتقي حكاية الطريق بحياة الأنصار في ديار بني سالم؛ فالوادي ليس مجرى ماء فحسب، بل جزء من مشهد المدينة الأولى.",
          facts: [
            { label: "الموقع", value: "شمال مسجد قباء" },
            { label: "المعلم المرتبط", value: "مسجد الجمعة" },
            { label: "السياق", value: "طريق الهجرة إلى المدينة" },
          ],
          source: "سعوديبيديا — مسجد الجمعة ووادي الرانوناء",
          sourceUrl: "https://saudipedia.com/مسجد-الجمعة",
        },
      },
    ],
  },
  {
    id: "wells",
    title: "الآبار",
    eyebrow: "ماء وأثر",
    image: "/photos/well.jpg",
    color: "#79563F",
    icon: Compass,
    verified: false,
    locations: [
      {
        name: "بئر غرس",
        image: "/photos/well.jpg",
        note: "بئر تاريخية في حي العوالي ارتبطت بروايات من تاريخ المدينة؛ تحقق من حالة الزيارة قبل التوجه.",
        detail: {
          intro: "في قباء، وبين أحياء العوالي، تقف حكاية بئرٍ قديمة تروي صلة الماء بحياة المدينة الأولى.",
          title: "غرس.. ماءٌ في ذاكرة الهجرة",
          story: "تذكر المصادر التاريخية أن مالك بن النحاط، جدّ سعد بن خيثمة، حفر بئر غرس؛ وقد نزل النبي ﷺ بدار سعد عند قدومه مهاجرًا. وتورد كتب تاريخ المدينة روايات عن شربه من ماء البئر والوصية بأن يُغسّل منها؛ نسوق هذه الأخبار بصفتها روايات تاريخية منقولة، مع الرجوع إلى توثيقها قبل الجزم بتفاصيلها. تقع البئر في حي العوالي، إلى الشمال الشرقي من مسجد قباء.",
          facts: [
            { label: "الموقع", value: "حي العوالي في قباء" },
            { label: "القرب", value: "نحو 1.5 كم شمال شرق مسجد قباء" },
            { label: "حالة الزيارة", value: "مغلقة للصيانة حاليًا بحسب دليل روح المدينة؛ تحقق قبل الذهاب" },
          ],
          source: "سعوديبيديا — بئر غرس، الحفر والروايات التاريخية",
          sourceUrl: "https://saudipedia.com/بئر-غرس",
          additionalSource: {
            label: "روح المدينة — حالة الزيارة",
            url: "https://visitmadinahsa.com/en/destinations/ghars-well",
          },
        },
      },
      {
        name: "بئر رومة (بئر عثمان)",
        image: "/photos/well.jpg",
        note: "وقفٌ عام اشتراه عثمان بن عفان رضي الله عنه ليشرب الناس من مائه.",
        detail: {
          intro: "يا رفيق الرحلة، هنا تتحول حاجة الناس إلى الماء إلى قصة بَذلٍ بقي أثرها في المدينة.",
          title: "رومة.. بئرٌ صارت وقفًا",
          story: "كانت بئر رومة من أعذب مياه المدينة، وكان طالب الماء يحتاج إلى شرائه. فاشتراها عثمان بن عفان رضي الله عنه وجعلها وقفًا عامًا، ليشرب منها الناس. ومنذ ذلك الحين حملت البئر معنى يتجاوز الماء: موردٌ ينتفع به الجميع، وصدقةٌ جارية ارتبطت باسم صاحبها.",
          facts: [
            { label: "اسم آخر", value: "بئر عثمان" },
            { label: "الموقع العام", value: "شمال غرب المدينة قرب وادي العقيق" },
            { label: "الأثر", value: "وقف عام لسقيا الناس" },
          ],
          source: "سعوديبيديا — بئر رومة وقصة وقفها",
          sourceUrl: "https://saudipedia.com/بئر-رومة",
        },
      },
      {
        name: "بئر أريس (بئر الخاتم)",
        image: "/photos/well.jpg",
        note: "ارتبطت بقصة الخاتم النبوي؛ وتشير المصادر إلى أن البئر أزيلت بتوسعة قباء.",
        detail: {
          intro: "قرب مسجد قباء كانت بئرٌ عُرفت بأريس، ثم غلب عليها اسمٌ يروي حادثة خاتمٍ ضاع في مائها.",
          title: "أريس.. حكاية الخاتم",
          story: "تروي المصادر أن عثمان بن عفان رضي الله عنه كان عند بئر أريس حين سقط فيها خاتم النبي ﷺ، فبحثوا عنه ولم يعثروا عليه. ومن تلك الحادثة اشتهرت باسم بئر الخاتم. أما البئر نفسها، فتذكر رسالة الحرمين أنها أزيلت بسبب توسعة مسجد قباء؛ بقيت الحكاية في الذاكرة وإن غاب معلمها عن المشهد.",
          facts: [
            { label: "اسمها الآخر", value: "بئر الخاتم" },
            { label: "الموقع القديم", value: "قرب مسجد قباء" },
            { label: "مآل البئر", value: "أزيلت مع توسعة مسجد قباء" },
          ],
          source: "رسالة الحرمين — بئر أريس، موقعها وقصة الخاتم",
          sourceUrl: "https://risala.prh.gov.sa/ar/amaken/45",
        },
      },
      {
        name: "بئر السقيا",
        image: "/photos/well.jpg",
        note: "بئر تاريخية ارتبط موضعها باستعداد جيش المسلمين للخروج إلى بدر.",
        detail: {
          intro: "على طريق الخروج إلى بدر، تجتمع في السقيا حكاية الماء والاستعداد لرحلةٍ مفصلية.",
          title: "السقيا.. عند طريق بدر",
          story: "تذكر وكالة الأنباء السعودية أن بئر السقيا تقع في الجهة الجنوبية الغربية من المسجد النبوي، في أرض الفلجان. وعندها عُرض الجيش المتجه إلى بدر، كما تورد المصادر أن النبي ﷺ استطيب ماءها وتوضأ منه. بهذا المشهد يدخل الزائر إلى لحظة استعداد، قبل أن تبدأ رحلة بدر.",
          facts: [
            { label: "الموقع العام", value: "جنوب غرب المسجد النبوي" },
            { label: "اسم الموضع", value: "الفلجان" },
            { label: "الحدث المرتبط", value: "عرض جيش بدر" },
          ],
          source: "وكالة الأنباء السعودية — الآبار الأثرية القديمة في المدينة",
          sourceUrl: "https://www.spa.gov.sa/c1b4fc4fbc",
        },
      },
    ],
  },
];

const mapPins: GoogleMapPoint[] = categories.flatMap((category) =>
  category.locations.flatMap((location) =>
    location.coordinates
      ? [{
          id: category.id + "-" + location.name,
          name: location.name,
          categoryId: category.id,
          categoryTitle: category.title,
          image: location.image,
          note: location.note,
          color: category.color,
          coordinates: location.coordinates,
        }]
      : [],
  ),
);

const suggestions = [
  "أعطني تفاصيل أكثر.",
  "هل توجد قصص أخرى عن هذا المكان؟",
  "ما أهمية هذا الموقع تاريخيًا؟",
  "اعرض لي مصادر المعلومة.",
  "اقترح عليّ مكانًا آخر لاكتشافه.",
];

function App() {
  const [page, setPage] = useState<Page>({ kind: "home" });
  const [history, setHistory] = useState<Page[]>([]);

  const navigate = (next: Page) => {
    setHistory((old) => [...old, page]);
    setPage(next);
    document.querySelector<HTMLElement>(".app-viewport")?.scrollTo({ top: 0, behavior: "auto" });
  };

  const back = () => {
    const previous = history[history.length - 1] ?? { kind: "home" as const };
    setHistory((old) => old.slice(0, -1));
    setPage(previous);
    document.querySelector<HTMLElement>(".app-viewport")?.scrollTo({ top: 0, behavior: "auto" });
  };

  const content = (() => {
    if (page.kind === "home") return <HomePage navigate={navigate} />;
    if (page.kind === "category") {
      const category = categories.find((item) => item.id === page.category)!;
      return <CategoryPage category={category} navigate={navigate} back={back} />;
    }
    if (page.kind === "detail") {
      const category = categories.find((item) => item.id === page.category)!;
      const location = category.locations.find((item) => item.name === page.location) ?? category.locations[0];
      return <DetailPage category={category} location={location} navigate={navigate} back={back} />;
    }
    if (page.kind === "map") return <MapPage navigate={navigate} />;
    if (page.kind === "bookings") return <BookingsPage categories={categories} />;
    return <ChatPage context={page.context} />;
  })();

  const active = page.kind === "map" ? "map" : page.kind === "chat" ? "chat" : page.kind === "bookings" ? "bookings" : "home";

  return (
    <div className="app-stage">
      <section className="device-frame" aria-label="نموذج تطبيق جوال">
        <div className="app-viewport">
          {content}
        </div>
        {page.kind !== "chat" && (
          <button
            className="floating-narrator"
            aria-label="افتح راوي"
            onClick={() => navigate({ kind: "chat" })}
          >
            <span className="assistant-pulse" />
            <Bot size={22} strokeWidth={1.8} />
          </button>
        )}
        <BottomNav active={active} navigate={navigate} />
        <span className="home-indicator" />
      </section>
    </div>
  );
}

function HomePage({ navigate }: { navigate: (page: Page) => void }) {
  return (
    <main className="page home-page">
      <header className="hero">
        <img className="hero-zigzag" src="/assets/zigzag.svg" alt="" />
        <img className="hero-ring" src="/assets/ring-blue.svg" alt="" />
        <div className="hero-copy">
          <span className="kicker">دليلك إلى حكاياتٍ لم تُروَ بعد</span>
          <h1>ما لا تعرفه<br /><em>عن المدينة</em></h1>
          <p>اكتشف حكايات المدينة<br />وتفاصيلها</p>
          <div className="hero-meta"><span><MapPin size={14} /> المدينة المنورة</span></div>
        </div>
        <img className="hero-palm" src="/assets/palm-rock.svg" alt="" />
      </header>

      <section className="discover-section content-width">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ابدأ من هنا</span>
            <h2>ماذا تودّ أن تكتشف؟</h2>
          </div>
          <img src="/assets/palm-badge.svg" alt="" />
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <button
              key={category.id}
              className="category-card"
              style={{ "--accent": category.color } as React.CSSProperties}
              onClick={() => navigate({ kind: "category", category: category.id })}
            >
              <img src={category.image} alt="" />
              <span className="category-shade" />
              <span className="category-number">0{index + 1}</span>
              <span className="category-copy">
                <small>{category.eyebrow}</small>
                <strong>{category.title}</strong>
                {!category.verified && <i>صورة استكشافية</i>}
              </span>
              <span className="category-arrow"><ArrowLeft size={20} /></span>
            </button>
          ))}
        </div>
      </section>
      <section className="quote-card content-width">
        <img src="/assets/brown-chain.svg" alt="" />
        <div>
          <BookOpenText size={22} />
          <p>لكل مكانٍ في المدينة طبقةٌ أخرى من الحكاية.</p>
          <span>نموذج بصري أولي — المحتوى التاريخي قيد التوثيق</span>
        </div>
      </section>
    </main>
  );
}

function CategoryPage({
  category,
  navigate,
  back,
}: {
  category: Category;
  navigate: (page: Page) => void;
  back: () => void;
}) {
  return (
    <main className="page inner-page">
      <section className="category-hero" style={{ "--accent": category.color } as React.CSSProperties}>
        <img src={category.image} alt="" className="category-hero-image" />
        <span className="category-hero-overlay" />
        <TopBack back={back} />
        <div className="category-hero-copy">
          <span>{category.eyebrow}</span>
          <h1>{category.title}</h1>
          <p>مجموعة أولية من المواقع، صُمّمت لتتوسع عند إضافة المحتوى الموثّق.</p>
        </div>
        <img src="/assets/ring-soft.svg" className="category-ornament" alt="" />
      </section>
      <section className="locations-section content-width">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">أماكن مختارة</span>
            <h2>اكتشف الحكاية من موقعها</h2>
          </div>
          <span className="count">{category.locations.length.toString().padStart(2, "0")}</span>
        </div>
        <div className="location-grid">
          {category.locations.map((location, index) => (
            <button
              className="location-card"
              key={location.name}
              onClick={() => navigate({ kind: "detail", location: location.name, category: category.id })}
            >
              <span className="location-image">
                <img src={location.image} alt="" />
                <i>0{index + 1}</i>
              </span>
              <span className="location-copy">
                <small>{category.title}</small>
                <strong>{location.name}</strong>
                <p>{location.note}</p>
                <b>اكتشف المكان <ArrowLeft size={16} /></b>
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function DetailPage({
  category,
  location,
  navigate,
  back,
}: {
  category: Category;
  location: Category["locations"][number];
  navigate: (page: Page) => void;
  back: () => void;
}) {
  const detail = location.detail;

  return (
    <main className="page detail-page">
      <section className="detail-cover">
        <img src={location.image} alt="" />
        <span />
        <TopBack back={back} light />
        <div className="detail-title">
          <small>{category.title}</small>
          <h1>{location.name}</h1>
          <p>{detail?.intro ?? "مقدمة قصيرة عن المكان ستُراجع وتُستبدل بمحتوى موثّق."}</p>
        </div>
      </section>
      <div className="detail-body content-width">
        <article className="story-panel">
          <div className="story-index">01</div>
          <div>
            <span className="eyebrow">الحكاية الرئيسية</span>
            <h2>{detail?.title ?? "هنا تبدأ قصة المكان"}</h2>
            <p>{detail?.story ?? "هذا نص تجريبي يوضّح شكل القراءة داخل التطبيق. سيتم إدراج السرد التاريخي بعد مراجعته، من دون اختلاق تفاصيل أو نسب معلومات غير موثّقة إلى الموقع."}</p>
            <div className="source-note"><BookOpenText size={18} /> {detail ? "مصدر الحكاية موضح أسفل الصفحة" : "المحتوى التاريخي قيد التوثيق والمراجعة"}</div>
          </div>
        </article>
        <section className="facts-layout">
          <div className="fact-intro">
            <img src="/assets/ring.svg" alt="" />
            <span className="eyebrow">تفاصيل إضافية</span>
            <h2>حقائق سريعة</h2>
          </div>
          <div className="facts">
            {(detail?.facts ?? ["الفترة التاريخية", "السياق الجغرافي", "حالة المصدر"].map((label) => ({ label, value: "بيانات قيد الإضافة" }))).map((fact, index) => (
              <div key={fact.label}>
                <span>0{index + 1}</span>
                <p>{fact.label}</p>
                <strong>{fact.value}</strong>
              </div>
            ))}
          </div>
        </section>
        <section className="sources-panel">
          <span className="eyebrow">المصادر والمراجع</span>
          <h2>مساحة شفافة للمعلومة</h2>
          <p>{detail ? (
            <>
              <a href={detail.sourceUrl} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>
                {detail.source}
              </a>
              {detail.additionalSource && (
                <>
                  {" · "}
                  <a href={detail.additionalSource.url} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>
                    {detail.additionalSource.label}
                  </a>
                </>
              )}
            </>
          ) : "ستظهر هنا المراجع المعتمدة وروابطها بعد اكتمال مراجعة المحتوى."}</p>
          <button onClick={() => navigate({ kind: "chat", context: location.name })}>
            <Bot size={20} /> اسأل راوي عن هذا المكان <ArrowLeft size={18} />
          </button>
        </section>
        <section className="nearby">
          <span className="eyebrow">قريب منك</span>
          <h2>أكمل رحلة الاكتشاف</h2>
          <div className="nearby-row">
            {category.locations
              .filter((item) => item.name !== location.name)
              .slice(0, 2)
              .map((item) => (
                <button key={item.name} onClick={() => navigate({ kind: "detail", location: item.name, category: category.id })}>
                  <img src={item.image} alt="" />
                  <span><small>{category.title}</small><strong>{item.name}</strong></span>
                </button>
              ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function MapPage({ navigate }: { navigate: (page: Page) => void }) {
  const [selectedId, setSelectedId] = useState(mapPins[0].id);
  const selected = mapPins.find((pin) => pin.id === selectedId) ?? mapPins[0];
  return (
    <main className="page map-page">
      <header className="simple-header content-width">
        <div>
          <span className="eyebrow">استكشف بصريًا</span>
          <h1>خريطة المدينة</h1>
          <p>اختر موقعًا لعرضه على الخريطة.<br />تظهر المواقع المحددة بإحداثياتها.</p>
        </div>
      </header>
      <nav className="map-location-picker content-width" aria-label="اختر موقعًا على الخريطة">
        {mapPins.map((pin) => (
          <button
            key={pin.id}
            type="button"
            className={selectedId === pin.id ? "active" : ""}
            style={{ "--pin": pin.color } as React.CSSProperties}
            aria-pressed={selectedId === pin.id}
            onClick={() => setSelectedId(pin.id)}
          >
            {pin.name}
          </button>
        ))}
      </nav>
      <section className="map-stage content-width">
        <GoogleMapView points={mapPins} selectedId={selectedId} onSelect={setSelectedId} />
        <div className="map-preview">
          <img src={selected.image} alt="" />
          <div>
            <small>{selected.categoryTitle}</small>
            <h2>{selected.name}</h2>
            <p>{selected.note}</p>
            <button onClick={() => navigate({ kind: "detail", category: selected.categoryId, location: selected.name })}>
              اكتشف القصة <ArrowLeft size={17} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

function ChatPage({ context }: { context?: string }) {
  const [messages, setMessages] = useState<{ from: "bot" | "user"; text: string }[]>([
    {
      from: "bot",
      text: context
        ? `مرحبًا، أنا راوي. هل تعلم أن لـ «${context}» قصة تستحق الاكتشاف؟`
        : "مرحبًا، أنا راوي. هل تعلم أن لهذا المكان قصة تستحق الاكتشاف؟",
    },
  ]);
  const response = useMemo(
    () =>
      context
        ? `سأضع «${context}» في سياق الحكاية، لكن هذه النسخة التجريبية لا تعرض معلومات تاريخية قبل توثيقها.`
        : "هذه إجابة نموذجية للعرض. سيُضاف المحتوى الموثّق والمصادر في النسخة التالية.",
    [context],
  );
  const ask = (question: string) =>
    setMessages((old) => [...old, { from: "user", text: question }, { from: "bot", text: response }]);

  return (
    <main className="page chat-page">
      <header className="chat-header">
        <img src="/assets/palm-badge.svg" alt="" />
        <div><small>مرافقك في الاكتشاف</small><h1>راوي</h1></div>
        <span className="online"><i /> متصل</span>
      </header>
      <section className="chat-window content-width">
        <div className="conversation">
          <div className="context-chip"><Compass size={16} /> {context ?? "استكشاف عام"}</div>
          {messages.map((message, index) => (
            <div className={`message ${message.from}`} key={`${message.text}-${index}`}>
              {message.from === "bot" && <span className="bot-mark"><Bot size={17} /></span>}
              <p>{message.text}</p>
            </div>
          ))}
        </div>
        <div className="suggestions">
          <span>أسئلة مقترحة</span>
          <div>
            {suggestions.map((question) => (
              <button key={question} onClick={() => ask(question)}>{question}</button>
            ))}
          </div>
        </div>
        <div className="chat-input">
          <input aria-label="اكتب سؤالك" placeholder="اختر سؤالًا مقترحًا..." disabled />
          <button aria-label="إرسال" disabled><Send size={18} /></button>
        </div>
        <p className="prototype-note">راوي في هذه النسخة يستخدم محادثات محددة مسبقًا.</p>
      </section>
    </main>
  );
}

function TopBack({ back, light = false }: { back: () => void; light?: boolean }) {
  return (
    <button className={`back-button ${light ? "light" : ""}`} onClick={back}>
      <ArrowRight size={19} /> رجوع
    </button>
  );
}

function BottomNav({ active, navigate }: { active: string; navigate: (page: Page) => void }) {
  const items = [
    { id: "home", label: "الرئيسية", icon: Home, page: { kind: "home" as const } },
    { id: "map", label: "خريطة المدينة", icon: Map, page: { kind: "map" as const } },
    { id: "chat", label: "راوي", icon: MessageCircle, page: { kind: "chat" as const } },
    { id: "bookings", label: "الحجوزات", icon: CalendarCheck, page: { kind: "bookings" as const } },
  ];
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {items.map((item) => (
        <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => navigate(item.page)}>
          <item.icon size={21} strokeWidth={1.8} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export default App;
