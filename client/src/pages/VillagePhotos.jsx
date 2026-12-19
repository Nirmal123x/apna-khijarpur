import { useEffect, useState } from "react";
import { Camera, ImagePlus, Upload, User, X } from "lucide-react";
import { apiFetch, assetUrl } from "../api";
import { EmptyState, ErrorState, LoadingState, PageHero } from "../components/Common";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { lockBodyScroll } from "../utils/bodyScrollLock";

const CATEGORIES = [
  "All",
  "Village Life",
  "Farming & Crops",
  "Temple",
  "Chavali River",
  "School",
  "Festival",
  "Other",
];

const UPLOAD_CATEGORIES = CATEGORIES.filter((item) => item !== "All");
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;

export default function VillagePhotos() {
  const { settings } = useSiteSettings();
  const [photos, setPhotos] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [form, setForm] = useState({
    title: "",
    category: "Village Life",
    uploadedBy: "",
    caption: "",
  });
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  async function loadPhotos(category = activeCategory) {
    setLoading(true);
    setError("");
    try {
      const query =
        category && category !== "All"
          ? `?category=${encodeURIComponent(category)}`
          : "";
      const data = await apiFetch(`/village-photos${query}`);
      setPhotos(data.photos || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPhotos(activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!lightboxPhoto) return undefined;
    return lockBodyScroll();
  }, [lightboxPhoto]);

  function handleFileChange(event) {
    const picked = event.target.files?.[0];
    if (!picked) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type)) {
      setError("Choose a JPG, PNG, or WEBP photograph.");
      event.target.value = "";
      return;
    }
    if (picked.size > MAX_PHOTO_SIZE) {
      setError("The photograph is too large. Choose an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  }

  async function submitPhoto(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    if (!form.title.trim() || !file) {
      setError("Please add a title and choose a photograph.");
      return;
    }

    const body = new FormData();
    body.set("title", form.title.trim());
    body.set("category", form.category);
    body.set("uploadedBy", form.uploadedBy.trim() || "Khijarpur Villager");
    body.set("caption", form.caption.trim());
    body.set("photo", file);

    setSubmitting(true);
    try {
      const data = await apiFetch("/village-photos", { method: "POST", body });
      if (data.requiresApproval) {
        setStatus("Photo uploaded! It will appear in the gallery once approved by the admin.");
      } else {
        setStatus("Your village photo has been added to the gallery!");
        if (activeCategory === "All" || activeCategory === data.photo.category) {
          setPhotos((prev) => [data.photo, ...prev]);
        }
      }
      setForm({ title: "", category: "Village Life", uploadedBy: "", caption: "" });
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
      setShowUploadForm(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Village Gallery – गांव की तस्वीरें"
        title="Village Photos – हमारे गांव की झलक"
        subtitle="Share and explore photographs of Khijarpur, crops, festivals, temple, school, and Chavali River."
      >
        {settings.allowVillagerPhotoUploads !== false && (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowUploadForm((prev) => !prev)}
              className="btn-primary"
            >
              <ImagePlus size={19} />
              {showUploadForm ? "Close Photo Form" : "Add Village Photo / फोटो जोड़ें"}
            </button>
          </div>
        )}
      </PageHero>

      <section className="page-shell space-y-6">
        {error && <ErrorState error={error} />}
        {status && (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-100">
            {status}
          </div>
        )}

        {settings.allowVillagerPhotoUploads === false && (
          <div className="card border-amber-300/60 bg-amber-50/70 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-100">
            New villager photo uploads are currently paused by the administrator.
          </div>
        )}

        {showUploadForm && settings.allowVillagerPhotoUploads !== false && (
          <form onSubmit={submitPhoto} className="card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-village-900">
                Upload Village Photo – गांव की फोटो अपलोड करें
              </h2>
              <button
                type="button"
                onClick={() => setShowUploadForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close upload form"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="photoTitle">Photo title *</label>
                <input
                  id="photoTitle"
                  required
                  className="field"
                  placeholder="e.g. Sunset at Chavali River"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div>
                <label className="label" htmlFor="photoCategory">Category</label>
                <select
                  id="photoCategory"
                  className="field"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {UPLOAD_CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="uploadedBy">Your name (Villager)</label>
                <input
                  id="uploadedBy"
                  className="field"
                  placeholder="e.g. Ramesh Dangi"
                  value={form.uploadedBy}
                  onChange={(e) => setForm({ ...form, uploadedBy: e.target.value })}
                />
              </div>

              <div>
                <label className="label" htmlFor="villagePhotoFile">
                  Choose photograph (JPG / PNG / WEBP) *
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label
                    htmlFor="villagePhotoCamera"
                    className="btn-secondary cursor-pointer justify-center"
                  >
                    <Camera size={18} /> Open camera
                  </label>
                  <label
                    htmlFor="villagePhotoFile"
                    className="btn-secondary cursor-pointer justify-center"
                  >
                    <ImagePlus size={18} /> Choose from gallery
                  </label>
                </div>
                {file && <p className="mt-2 truncate text-xs text-slate-500">{file.name}</p>}
                <input
                  id="villagePhotoCamera"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <input
                  id="villagePhotoFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              <div className="md:col-span-2">
                <label className="label" htmlFor="photoCaption">Short description (optional)</label>
                <textarea
                  id="photoCaption"
                  className="field min-h-20"
                  placeholder="Share a short story or place details..."
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                />
              </div>
            </div>

            {previewUrl && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-luxury-gold/25">
                <img
                  src={previewUrl}
                  alt="चुनी गई गाँव की फोटो का पूर्वावलोकन"
                  loading="lazy"
                  decoding="async"
                  width="640"
                  height="288"
                  className="max-h-72 w-full object-cover"
                />
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary">
              <Upload size={18} />
              {submitting ? "Uploading..." : "Publish Photo"}
            </button>
          </form>
        )}

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                activeCategory === category
                  ? "bg-village-700 text-white dark:bg-luxury-gold dark:text-[#11100d]"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-village-50 dark:border-luxury-gold/25 dark:bg-luxury-surface dark:text-luxury-ivory"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingState text="Loading village photos..." />
        ) : photos.length === 0 ? (
          <EmptyState
            title="No village photos in this category yet"
            text="Villagers can tap 'Add Village Photo' above to share the first photograph."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <article key={photo._id} className="card overflow-hidden p-0">
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="block w-full overflow-hidden text-left focus:outline-none"
                >
                  <img
                    src={assetUrl(photo.photoUrl)}
                    alt={photo.title}
                    loading="lazy"
                    decoding="async"
                    width="400"
                    height="224"
                    className="h-56 w-full object-cover transition duration-300 hover:scale-105"
                  />
                </button>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-village-100 px-3 py-1 text-xs font-bold text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
                      {photo.category}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(photo.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-village-900">{photo.title}</h2>
                  {photo.caption && (
                    <p className="mt-1.5 text-sm text-slate-600">{photo.caption}</p>
                  )}
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <User size={14} /> {photo.uploadedBy || "Khijarpur Villager"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-[#16130e] text-white shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>
            <img
              src={assetUrl(lightboxPhoto.photoUrl)}
              alt={`${lightboxPhoto.title} – गाँव की फोटो`}
              loading="lazy"
              decoding="async"
              width="768"
              height="512"
              className="max-h-[70vh] w-full object-contain bg-black"
            />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-luxury-gold">
                {lightboxPhoto.category} • {lightboxPhoto.uploadedBy || "Khijarpur Villager"}
              </p>
              <h3 className="mt-1 text-xl font-bold">{lightboxPhoto.title}</h3>
              {lightboxPhoto.caption && (
                <p className="mt-2 text-sm text-luxury-muted">{lightboxPhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
