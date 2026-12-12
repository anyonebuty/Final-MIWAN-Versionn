import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Map } from "lucide-react";

type Coordinates = { lat: number; lng: number };

export type GoogleMapPoint = {
  id: string;
  name: string;
  categoryId: string;
  categoryTitle: string;
  image: string;
  note: string;
  color: string;
  coordinates: Coordinates;
};

type GoogleMapInstance = {
  fitBounds: (bounds: GoogleBounds, padding?: number) => void;
};

type GoogleBounds = { extend: (position: Coordinates) => void };
type GoogleMarkerInstance = {
  map: GoogleMapInstance | null;
  zIndex: number;
  addListener: (event: string, callback: () => void) => void;
};
type GooglePinElement = { element: HTMLElement; scale: number };
type GoogleInfoWindow = {
  setContent: (content: HTMLElement) => void;
  open: (options: { map: GoogleMapInstance; anchor: GoogleMarkerInstance }) => void;
  close: () => void;
};

type GoogleMapsApi = {
  importLibrary: (name: "maps" | "marker") => Promise<Record<string, any>>;
  LatLngBounds: new () => GoogleBounds;
};

declare global {
  interface Window {
    google?: { maps?: GoogleMapsApi };
  }
}

let mapsScriptPromise: Promise<void> | null = null;

function loadGoogleMaps(apiKey: string) {
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (mapsScriptPromise) return mapsScriptPromise;

  mapsScriptPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>("script[data-google-maps-api]");
    const script = existingScript ?? document.createElement("script");
    const onLoad = () => resolve();
    const onError = () => reject(new Error("تعذر تحميل خريطة Google Maps."));

    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });

    if (!existingScript) {
      script.dataset.googleMapsApi = "true";
      script.async = true;
      script.defer = true;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&loading=async`;
      document.head.appendChild(script);
    }
  }).catch((error: unknown) => {
    mapsScriptPromise = null;
    throw error;
  });

  return mapsScriptPromise;
}

function makeInfoWindowContent(point: GoogleMapPoint) {
  const wrapper = document.createElement("div");
  wrapper.className = "google-map-info";
  const category = document.createElement("small");
  category.textContent = point.categoryTitle;
  const title = document.createElement("strong");
  title.textContent = point.name;
  const note = document.createElement("p");
  note.textContent = point.note;
  wrapper.append(category, title, note);
  return wrapper;
}

export function GoogleMapView({
  points,
  selectedId,
  onSelect,
}: {
  points: GoogleMapPoint[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<{ id: string; marker: GoogleMarkerInstance; pin: GooglePinElement }[]>([]);
  const onSelectRef = useRef(onSelect);
  const selectedIdRef = useRef(selectedId);
  const [status, setStatus] = useState<"missing-key" | "loading" | "ready" | "error">("loading");
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? "";
  const selectedPoint = points.find((point) => point.id === selectedId) ?? points[0];
  const embedUrl = `https://maps.google.com/maps?q=${selectedPoint.coordinates.lat},${selectedPoint.coordinates.lng}&output=embed`;

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    if (!apiKey) {
      setStatus("missing-key");
      return;
    }

    let cancelled = false;
    setStatus("loading");

    void (async () => {
      try {
        await loadGoogleMaps(apiKey);
        const mapsApi = window.google?.maps;
        if (!mapsApi || !containerRef.current) throw new Error("تعذر تهيئة خريطة Google Maps.");

        const [{ Map: GoogleMap, InfoWindow }, { AdvancedMarkerElement, PinElement }] = await Promise.all([
          mapsApi.importLibrary("maps"),
          mapsApi.importLibrary("marker"),
        ]);
        if (cancelled || !containerRef.current) return;

        const map = new GoogleMap(containerRef.current, {
          center: { lat: 24.4672, lng: 39.6111 },
          zoom: 12,
          minZoom: 10,
          maxZoom: 18,
          mapId: "DEMO_MAP_ID",
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          gestureHandling: "greedy",
          clickableIcons: false,
        }) as GoogleMapInstance;
        const infoWindow = new InfoWindow({ maxWidth: 260 }) as GoogleInfoWindow;
        const bounds = new mapsApi.LatLngBounds();
        const markers = points.map((point) => {
          bounds.extend(point.coordinates);
          const pin = new PinElement({
            background: point.color,
            borderColor: "#fffaf3",
            glyphColor: "#fffaf3",
            scale: point.id === selectedIdRef.current ? 1.3 : 1.05,
          }) as GooglePinElement;
          const marker = new AdvancedMarkerElement({
            map,
            position: point.coordinates,
            title: point.name,
            content: pin.element,
            zIndex: point.id === selectedIdRef.current ? 2 : 1,
          }) as GoogleMarkerInstance;

          marker.addListener("click", () => {
            onSelectRef.current(point.id);
            infoWindow.setContent(makeInfoWindowContent(point));
            infoWindow.open({ map, anchor: marker });
          });
          return { id: point.id, marker, pin };
        });

        if (points.length > 1) map.fitBounds(bounds, 48);
        markersRef.current = markers;
        if (cancelled) {
          markers.forEach(({ marker }) => { marker.map = null; });
          return;
        }
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      markersRef.current.forEach(({ marker }) => { marker.map = null; });
      markersRef.current = [];
    };
  }, [apiKey, points]);

  useEffect(() => {
    markersRef.current.forEach(({ id, marker, pin }) => {
      const active = id === selectedId;
      pin.scale = active ? 1.3 : 1.05;
      marker.zIndex = active ? 2 : 1;
    });
  }, [selectedId]);

  const statusCopy = {
    "missing-key": ["الخريطة بانتظار مفتاح Google Maps", "أضف مفتاح الخرائط إلى إعدادات المشروع لعرض المواقع والتفاعل معها."],
    loading: ["جارٍ تحميل الخريطة", "لحظات وتظهر مواقع المدينة على الخريطة."],
    ready: ["الخريطة جاهزة", ""],
    error: ["ما قدرنا نحمّل الخريطة", "تحقق من المفتاح واتصال الإنترنت ثم أعد تشغيل المعاينة."],
  }[status];

  return (
    <div className={`google-map-view ${status === "ready" ? "is-ready" : ""}`}>
      {status === "missing-key" ? (
        <iframe
          className="google-map-embed"
          title={`خريطة ${selectedPoint.name} في المدينة المنورة`}
          src={embedUrl}
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div className="google-map-canvas" ref={containerRef} aria-label="خريطة تفاعلية للمدينة المنورة" />
      )}
      {status !== "ready" && status !== "missing-key" && (
        <div className={`google-map-status ${status}`} role="status">
          {status === "loading" ? <LoaderCircle size={28} className="map-loader" /> : <Map size={28} />}
          <strong>{statusCopy[0]}</strong>
          <p>{statusCopy[1]}</p>
        </div>
      )}
    </div>
  );
}
