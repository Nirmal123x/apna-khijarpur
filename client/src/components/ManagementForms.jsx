import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { apiFetch, assetUrl } from "../api";
import { EmptyState, ErrorState, LoadingState } from "./Common";

export const schoolFields = [
  { name: "name", label: "School name", required: true },
  { name: "photoUrl", label: "School photograph", type: "photo" },
  { name: "address", label: "School address", type: "textarea" },
  { name: "mapUrl", label: "Google Maps URL" },
  { name: "phone", label: "School phone" },
  { name: "whatsapp", label: "WhatsApp number" },
  { name: "principalName", label: "Principal name" },
  { name: "principalPhone", label: "Principal phone" },
  { name: "schoolType", label: "School type", type: "select", options: ["Government", "Private", "Other"] },
  { name: "classesAvailable", label: "Classes available", type: "numberArray", defaultValue: "1, 2, 3, 4, 5, 6, 7, 8" },
  { name: "openingTime", label: "Opening time" },
  { name: "closingTime", label: "Closing time" },
  { name: "admissionInfo", label: "Admission information", type: "textarea" },
  { name: "subjects", label: "Subjects", type: "array" },
  { name: "facilities", label: "Facilities", type: "array" },
  { name: "about", label: "About the school", type: "textarea" },
];

export const teacherFields = [
  { name: "name", label: "Teacher name", required: true },
  { name: "photoUrl", label: "Teacher photograph", type: "photo" },
  { name: "subject", label: "Subject taught", required: true },
  { name: "classesTaught", label: "Classes taught", type: "array" },
  { name: "contactNumber", label: "Contact number" },
  { name: "permissionToDisplayPhone", label: "Permission to display phone", type: "checkbox" },
  { name: "experience", label: "Teaching experience" },
  { name: "availability", label: "Availability/contact information" },
];

export const noticeFields = [
  { name: "title", label: "Notice title", required: true },
  { name: "category", label: "Category", type: "select", options: ["General", "Holiday", "Exam", "Admission", "Other"] },
  { name: "message", label: "Notice message", type: "textarea", required: true },
  { name: "date", label: "Notice date", type: "date" },
  { name: "publish", label: "Publish notice", type: "checkbox", defaultValue: true },
];

export function makeInitial(fields, item = {}) {
  const initial = {};
  fields.forEach((field) => {
    const value = item[field.name] ?? field.defaultValue ?? "";
    if (field.type === "array" || field.type === "numberArray") {
      initial[field.name] = Array.isArray(value) ? value.join(", ") : value;
    } else if (field.type === "date" && value) {
      initial[field.name] = new Date(value).toISOString().slice(0, 10);
    } else {
      initial[field.name] = value;
    }
  });
  return initial;
}

export function payloadFromForm(form, fields) {
  const payload = {};
  fields.forEach((field) => {
    const value = form[field.name];
    if (field.type === "array") {
      payload[field.name] = String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
    } else if (field.type === "numberArray") {
      payload[field.name] = String(value || "").split(",").map((item) => Number(item.trim())).filter(Number.isFinite);
    } else if (field.type === "checkbox") {
      payload[field.name] = Boolean(value);
    } else {
      payload[field.name] = value ?? "";
    }
  });
  return payload;
}

export function FormFields({ fields, form, setForm, token, uploadEndpoint = "/admin/upload" }) {
  const [uploading, setUploading] = useState("");
  const [uploadError, setUploadError] = useState("");

  async function uploadPhoto(event, fieldName) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(fieldName);
    setUploadError("");
    const body = new FormData();
    body.set("photo", file);
    try {
      const data = await apiFetch(uploadEndpoint, { method: "POST", body }, token);
      setForm((current) => ({ ...current, [fieldName]: data.url }));
    } catch (error) {
      setUploadError(error.message);
    } finally {
      setUploading("");
    }
  }

  return (
    <div className="space-y-4">
      {uploadError && <ErrorState error={uploadError} />}
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className={field.type === "textarea" ? "md:col-span-2" : ""}>
            <label className="label" htmlFor={field.name}>{field.label}</label>
            {field.type === "textarea" ? (
              <textarea
                id={field.name}
                className="field min-h-28"
                required={field.required}
                value={form[field.name] ?? ""}
                onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
              />
            ) : field.type === "select" ? (
              <select
                id={field.name}
                className="field"
                required={field.required}
                value={form[field.name] ?? ""}
                onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
              >
                <option value="">Choose</option>
                {field.options.map((option) => (
                  <option key={option.value ?? option} value={option.value ?? option}>
                    {option.label ?? option}
                  </option>
                ))}
              </select>
            ) : field.type === "checkbox" ? (
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm dark:border-luxury-gold/25">
                <input
                  type="checkbox"
                  checked={Boolean(form[field.name])}
                  onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.checked }))}
                />
                <span>{field.help || field.label}</span>
              </label>
            ) : field.type === "photo" ? (
              <div className="space-y-2">
                <input
                  id={field.name}
                  className="field"
                  value={form[field.name] ?? ""}
                  onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                  placeholder="Image URL or upload a photograph"
                />
                <label className="btn-secondary cursor-pointer">
                  <Upload size={17} /> {uploading === field.name ? "Uploading..." : "Upload photograph"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => uploadPhoto(event, field.name)}
                  />
                </label>
                {form[field.name] && (
                  <img
                    src={assetUrl(form[field.name])}
                    alt="Preview"
                    className="h-40 w-full rounded-xl object-cover"
                  />
                )}
              </div>
            ) : (
              <input
                id={field.name}
                type={
                  field.type === "date" || field.type === "time" || field.type === "number"
                    ? field.type
                    : "text"
                }
                className="field"
                required={field.required}
                value={form[field.name] ?? ""}
                onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                placeholder={field.help}
              />
            )}
            {field.type === "array" && <p className="mt-1 text-xs text-slate-500">Separate values with commas.</p>}
            {field.type === "numberArray" && <p className="mt-1 text-xs text-slate-500">Enter numbers separated by commas.</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CrudSection({
  token,
  endpoint,
  title,
  fields,
  itemName,
  itemSubtitle,
  itemImage,
  apiPrefix = "/admin",
}) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(() => makeInitial(fields));
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`${apiPrefix}/${endpoint}`, {}, token);
      setItems(data.items || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setEditingId("");
    setForm(makeInitial(fields));
    load();
  }, [endpoint, token, apiPrefix]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      const payload = payloadFromForm(form, fields);
      await apiFetch(
        `${apiPrefix}/${endpoint}${editingId ? `/${editingId}` : ""}`,
        { method: editingId ? "PUT" : "POST", body: JSON.stringify(payload) },
        token
      );
      setStatus(editingId ? "Record updated." : "Record added.");
      setEditingId("");
      setForm(makeInitial(fields));
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this record?")) return;
    try {
      await apiFetch(`${apiPrefix}/${endpoint}/${id}`, { method: "DELETE" }, token);
      setStatus("Record deleted.");
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function edit(item) {
    setEditingId(item._id);
    setForm(makeInitial(fields, item));
    setStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-village-900">{title}</h2>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId("");
              setForm(makeInitial(fields));
            }}
            className="btn-secondary"
          >
            Cancel edit
          </button>
        )}
      </div>
      {error && <div className="mb-5"><ErrorState error={error} /></div>}
      {status && (
        <p className="mb-5 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {status}
        </p>
      )}
      <form onSubmit={submit} className="card">
        <h3 className="mb-5 text-lg font-bold text-village-900">
          {editingId ? "Edit record" : "Add record"}
        </h3>
        <FormFields
          fields={fields}
          form={form}
          setForm={setForm}
          token={token}
          uploadEndpoint={`${apiPrefix}/upload`}
        />
        <button type="submit" className="btn-primary mt-5">
          <Plus size={18} /> {editingId ? "Save changes" : "Add record"}
        </button>
      </form>

      <div className="mt-8">
        {loading ? (
          <LoadingState text="Loading records..." />
        ) : items.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item) => (
              <article key={item._id} className="card">
                {itemImage && itemImage(item) && (
                  <img
                    src={assetUrl(itemImage(item))}
                    alt={itemName(item)}
                    className="mb-3 h-40 w-full rounded-xl object-cover"
                  />
                )}
                <h3 className="text-lg font-bold text-village-900">{itemName(item)}</h3>
                {itemSubtitle && <p className="mt-2 text-sm text-slate-600">{itemSubtitle(item)}</p>}
                <div className="mt-5 flex gap-3">
                  <button type="button" onClick={() => edit(item)} className="btn-secondary">
                    <Pencil size={16} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item._id)}
                    className="btn-secondary text-red-600 dark:text-red-300"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title={`No ${title.toLowerCase()} yet`}
            text="Use the form above to add the first record."
          />
        )}
      </div>
    </div>
  );
}

export function SchoolSection({ token, apiPrefix = "/admin", allowDelete = true }) {
  const [form, setForm] = useState(() => makeInitial(schoolFields));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    setLoading(true);
    apiFetch(`${apiPrefix}/school`, {}, token)
      .then((data) => setForm(makeInitial(schoolFields, data.school || {})))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [token, apiPrefix]);

  async function save(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      await apiFetch(
        `${apiPrefix}/school`,
        { method: "PUT", body: JSON.stringify(payloadFromForm(form, schoolFields)) },
        token
      );
      setStatus("School information saved.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function clear() {
    if (!window.confirm("Clear all school information?")) return;
    try {
      await apiFetch(`${apiPrefix}/school`, { method: "DELETE" }, token);
      setForm(makeInitial(schoolFields));
      setStatus("School information cleared.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <LoadingState text="Loading school information..." />;
  return (
    <div>
      <h2 className="text-2xl font-bold text-village-900">Manage School Information</h2>
      {error && <div className="mt-5"><ErrorState error={error} /></div>}
      {status && (
        <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {status}
        </p>
      )}
      <form className="card mt-6" onSubmit={save}>
        <FormFields
          fields={schoolFields}
          form={form}
          setForm={setForm}
          token={token}
          uploadEndpoint={`${apiPrefix}/upload`}
        />
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">Save school information</button>
          {allowDelete && (
            <button
              type="button"
              onClick={clear}
              className="btn-secondary text-red-600 dark:text-red-300"
            >
              <Trash2 size={17} /> Clear information
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
