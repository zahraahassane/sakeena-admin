import { GripVertical, Plus, Trash2 } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// The structured "Course Page" fields. The public site turns these into one
// fixed layout; the course Status decides the badge, notice and button there.

const inputClass =
  "w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2.5 outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-300 transition-all font-medium text-stone-800";

let keySeq = 0;
const newKey = () => `row-${Date.now()}-${keySeq++}`;

// Match the server's per-box limits on the course page lists.
const AUDIENCE_MAX_LENGTH = 300;
const ROW_MAX_LENGTH = 600;

const CharCount = ({ text, max }) => (
  <p
    className={`text-right text-xs ${
      text.length >= max ? "text-red-500" : "text-stone-400"
    }`}
  >
    {text.length} / {max}
  </p>
);

export const CERTIFICATE_TYPES =["CPD Certificate", "Certificate of Completion"];

export const emptyCoursePage = () => ({
  headline: "",
  intro: "",
  learning_outcomes: [],
  outline: [],
  audience: [],
  highlight_title: "",
  highlight_body: "",
  certificate_type: "",
  cpd_hours: "",
});

// API course -> editor state. Rows get a local key for drag and drop.
export const coursePageFromCourse = (course) => ({
  headline: course.headline || "",
  intro: course.intro || "",
  learning_outcomes: (course.learning_outcomes || []).map((r) => ({
    _key: newKey(),
    point: r.point || "",
    detail: r.detail || "",
  })),
  outline: (course.outline || []).map((r) => ({
    _key: newKey(),
    title: r.title || "",
    description: r.description || "",
  })),
  audience: (course.audience || []).map((text) => ({ _key: newKey(), text })),
  highlight_title: course.highlight_title || "",
  highlight_body: course.highlight_body || "",
  certificate_type: course.certificate_type || "",
  cpd_hours: course.cpd_hours ? String(Number(course.cpd_hours)) : "",
});

// The first missing required Course Page field, as a message, or null.
export const coursePageError = (page) => {
  if (!page.headline.trim()) return "Please add a headline.";
  if (!page.intro.trim()) return "Please add a short introduction.";
  if (!page.learning_outcomes.some((r) => r.point.trim()))
    return "Please add at least one point to What you will learn.";
  if (!page.outline.some((r) => r.title.trim()))
    return "Please add at least one session to the Course outline.";
  return null;
};

// Editor state -> multipart fields. Always sent, so clearing a field works.
export const appendCoursePage = (payload, page) => {
  const strip = (rows, keys) =>
    rows
      .map((r) => Object.fromEntries(keys.map((k) => [k, (r[k] || "").trim()])))
      .filter((r) => keys.some((k) => r[k]));
  payload.append("headline", page.headline.trim());
  payload.append("intro", page.intro.trim());
  payload.append(
    "learning_outcomes",
    JSON.stringify(strip(page.learning_outcomes, ["point", "detail"])),
  );
  payload.append(
    "outline",
    JSON.stringify(strip(page.outline, ["title", "description"])),
  );
  payload.append(
    "audience",
    JSON.stringify(page.audience.map((r) => r.text.trim()).filter(Boolean)),
  );
  payload.append("highlight_title", page.highlight_title.trim());
  payload.append("highlight_body", page.highlight_body.trim());
  payload.append("certificate_type", page.certificate_type.trim());
  payload.append("cpd_hours", page.cpd_hours === "" ? "" : page.cpd_hours);
};

const SortableRow = ({ id, index, label, onRemove, children }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: transform ? 1 : 0,
        position: "relative",
      }}
      className="flex items-start gap-3 p-3 bg-white border border-stone-100 rounded-2xl group"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="mt-2.5 p-1 cursor-grab active:cursor-grabbing outline-none"
      >
        <GripVertical className="w-4 h-4 text-stone-300 group-hover:text-teal-500" />
      </button>
      {label && (
        <span className="mt-3 w-16 shrink-0 text-xs font-bold text-stone-400">
          {label} {index + 1}
        </span>
      )}
      <div className="flex-1 space-y-2">{children}</div>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove"
        className="mt-2 p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};

const SortableList = ({ rows, onChange, blank, addLabel, label, renderFields }) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const from = rows.findIndex((r) => r._key === active.id);
    const to = rows.findIndex((r) => r._key === over.id);
    if (from < 0 || to < 0) return;
    onChange(arrayMove(rows, from, to));
  };
  const update = (key, patch) =>
    onChange(rows.map((r) => (r._key === key ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-2">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={rows.map((r) => r._key)}
          strategy={verticalListSortingStrategy}
        >
          {rows.map((row, index) => (
            <SortableRow
              key={row._key}
              id={row._key}
              index={index}
              label={label}
              onRemove={() => onChange(rows.filter((r) => r._key !== row._key))}
            >
              {renderFields(row, (patch) => update(row._key, patch))}
            </SortableRow>
          ))}
        </SortableContext>
      </DndContext>
      <button
        type="button"
        onClick={() => onChange([...rows, { _key: newKey(), ...blank }])}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors"
      >
        <Plus className="w-4 h-4" /> {addLabel}
      </button>
    </div>
  );
};

const Field = ({ label, hint, required, optional, children }) => (
  <div className="space-y-2">
    <label className="text-sm font-bold text-stone-800 ml-1 inter-font">
      {label}
      {required && (
        <span className="ml-2 text-xs font-bold text-red-500">Required</span>
      )}
      {optional && (
        <span className="ml-2 text-xs font-medium text-stone-400">Optional</span>
      )}
    </label>
    {hint && <p className="ml-1 -mt-1 text-xs text-stone-400">{hint}</p>}
    {children}
  </div>
);

const CoursePageFields = ({ value, onChange }) => {
  const set = (patch) => onChange({ ...value, ...patch });
  const text = (name) => ({
    name,
    value: value[name],
    onChange: (e) => set({ [name]: e.target.value }),
  });

  return (
    <div className="space-y-8">
      <Field
        label="Headline"
        required
        hint="One short line at the top of the About section."
      >
        <input
          type="text"
          maxLength={200}
          placeholder="e.g. Change Your Thinking. Transform Your Life."
          className={inputClass}
          {...text("headline")}
        />
      </Field>

      <Field
        label="Short introduction"
        required
        hint="A few sentences. Leave an empty line between paragraphs."
      >
        <textarea
          rows={4}
          placeholder="Are you tired of overthinking, negative thoughts, self-doubt..."
          className={inputClass}
          {...text("intro")}
        />
      </Field>

      <Field
        label="What you will learn"
        required
        hint="The first box is shown in bold, the second continues the sentence."
      >
        <SortableList
          rows={value.learning_outcomes}
          onChange={(learning_outcomes) => set({ learning_outcomes })}
          blank={{ point: "", detail: "" }}
          addLabel="Add a point"
          renderFields={(row, update) => (
            <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-2">
              <div>
                <input
                  type="text"
                  value={row.point}
                  maxLength={ROW_MAX_LENGTH}
                  onChange={(e) => update({ point: e.target.value })}
                  placeholder="Break the overthinking cycle"
                  className={`${inputClass} font-bold`}
                />
                <CharCount text={row.point} max={ROW_MAX_LENGTH} />
              </div>
              <div>
                <input
                  type="text"
                  value={row.detail}
                  maxLength={ROW_MAX_LENGTH}
                  onChange={(e) => update({ detail: e.target.value })}
                  placeholder="and challenge negative thoughts."
                  className={inputClass}
                />
                <CharCount text={row.detail} max={ROW_MAX_LENGTH} />
              </div>
            </div>
          )}
        />
      </Field>

      <Field
        label="Course outline"
        required
        hint="One entry per session. Numbering (Week 1, Session 1) is added automatically."
      >
        <SortableList
          rows={value.outline}
          onChange={(outline) => set({ outline })}
          blank={{ title: "", description: "" }}
          addLabel="Add a session"
          label="Session"
          renderFields={(row, update) => (
            <>
              <input
                type="text"
                value={row.title}
                maxLength={ROW_MAX_LENGTH}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="Understand Your Mind: Why You Think, Feel & React"
                className={`${inputClass} font-bold`}
              />
              <CharCount text={row.title} max={ROW_MAX_LENGTH} />
              <textarea
                rows={2}
                value={row.description}
                maxLength={ROW_MAX_LENGTH}
                onChange={(e) => update({ description: e.target.value })}
                placeholder="What this session covers, and any practice."
                className={inputClass}
              />
              <CharCount text={row.description} max={ROW_MAX_LENGTH} />
            </>
          )}
        />
      </Field>

      <Field label="Who is this course for" optional>
        <SortableList
          rows={value.audience}
          onChange={(audience) => set({ audience })}
          blank={{ text: "" }}
          addLabel="Add a line"
          renderFields={(row, update) => (
            <>
              <input
                type="text"
                value={row.text}
                maxLength={AUDIENCE_MAX_LENGTH}
                onChange={(e) => update({ text: e.target.value })}
                placeholder="Anyone who feels stuck in overthinking"
                className={inputClass}
              />
              <CharCount text={row.text} max={AUDIENCE_MAX_LENGTH} />
            </>
          )}
        />
      </Field>

      <Field
        label="Special feature box"
        optional
        hint="A highlighted box for something special about this course."
      >
        <input
          type="text"
          maxLength={120}
          placeholder="Title, e.g. Includes a printable journal"
          className={`${inputClass} font-bold`}
          {...text("highlight_title")}
        />
        <textarea
          rows={2}
          placeholder="Text for the box"
          className={inputClass}
          {...text("highlight_body")}
        />
      </Field>

      <Field
        label="Certificate"
        optional
        hint="How to get it is shown automatically: attend or watch the sessions, submit the quiz (if the course has one), receive the certificate. Leave the type empty to hide the certificate section."
      >
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-3">
          <input
            type="text"
            list="certificate-types"
            maxLength={100}
            placeholder="Certificate type, e.g. CPD Certificate"
            className={inputClass}
            {...text("certificate_type")}
          />
          <datalist id="certificate-types">
            {CERTIFICATE_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
          <input
            type="number"
            min="0"
            step="0.5"
            placeholder="CPD hours"
            className={inputClass}
            {...text("cpd_hours")}
          />
        </div>
      </Field>
    </div>
  );
};

export default CoursePageFields;
