import {
  ChevronLeft,
  Image as ImageIcon,
  Play,
  Save,
  Loader2,
  Trash2,
  Plus,
  ChevronDown,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import TextEditor from "../../components/Editor";
import CourseCurriculum from "./CourseCurriculum";
import CoursePageFields, {
  appendCoursePage,
  coursePageError,
  coursePageFromCourse,
  emptyCoursePage,
} from "./CoursePageFields";
import { getCourseTeachers } from "../../utils/courseTeachers";
import { UTC_LABEL } from "../../utils/utcTime";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useGetCourseDetailsQuery,
  useGetCourseCategoriesQuery,
  useAddCourseCategoryMutation,
  useDeleteCourseCategoryMutation,
  useGetAllTeacherProfilesUnpaginatedQuery,
} from "../../Api/adminApi";

let classKeySeq = 0;
const newClassKey = () => `class-${Date.now()}-${classKeySeq++}`;

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const extractYoutubeId = (urlOrId) => {
  if (!urlOrId) return "";
  if (urlOrId.length === 11 && !urlOrId.includes("/") && !urlOrId.includes(".")) {
    return urlOrId;
  }
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = urlOrId.match(regExp);
  return (match && match[2].length === 11) ? match[2] : urlOrId;
};

const AddEditCourse = ({ onSave }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Course Overview");
  const [courseId, setCourseId] = useState(id || null);
  const tabs = ["Course Overview", "Course Curriculum"];

  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    teachers: [],
    category: "",
    status: "upcoming",
    price: "",
    duration_in_weeks: "",
    level: "beginner",
    total_hours: "",
    hours_per_session: "",
    thumbnail: null,
    thumbnailPreview: null,
    preview_video: "",
    learningObjectives: [],
    requirements: [],
    curriculum: [
      {
        id: 1,
        title: "Getting Started",
        lessons: [
          {
            id: 101,
            title: "Course Overview & Welcome",
            type: "video",
            duration: "05:45",
          },
        ],
      },
    ],
    start_date: "",
    class_schedule: [],
    page: emptyCoursePage(),
    is_active: true,
  });

  const [newObjective, setNewObjective] = useState("");
  const [newRequirement, setNewRequirement] = useState("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  // API hooks
  const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
  const [updateCourse, { isLoading: isUpdating }] = useUpdateCourseMutation();
  const { data: categoriesResponse } = useGetCourseCategoriesQuery();
  const [addCourseCategory] = useAddCourseCategoryMutation();
  const [deleteCourseCategory] = useDeleteCourseCategoryMutation();
  const { data: teachersResponse } = useGetAllTeacherProfilesUnpaginatedQuery();
  const { data: courseDetails, isLoading: isLoadingDetails } =
    useGetCourseDetailsQuery(id, {
      skip: !id,
    });

  const categories = categoriesResponse || [];
  const hasOldDescription = Boolean(courseDetails?.description?.trim());
  const teachers = Array.isArray(teachersResponse)
    ? teachersResponse
    : teachersResponse?.results || [];

  // The details query refetches after any course change, including a failed
  // save or adding a category. Only fill the form when a course is first
  // opened or right after our own save succeeded, so unsaved edits survive.
  const loadedCourseIdRef = useRef(null);
  const syncAfterSaveRef = useRef(false);

  useEffect(() => {
    if (!courseDetails) return;
    const isNewCourse = loadedCourseIdRef.current !== courseDetails.id;
    if (!isNewCourse && !syncAfterSaveRef.current) return;
    loadedCourseIdRef.current = courseDetails.id;
    syncAfterSaveRef.current = false;

    const cleanHtml = (html) => {
      if (!html) return "";

      // 1. Unescape common entities that might have been escaped
      let cleaned = html
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");

      // 2. Fix nested double quotes in style attributes
      cleaned = cleaned.replace(/style="([^"]*)"/g, (match, styleContent) => {
        return `style="${styleContent.replace(/"/g, "'")}"`;
      });

      // 3. Remove Microsoft Office tags (o:p) - handle potential spaces
      cleaned = cleaned.replace(/<\s*\/?\s*o:p[^>]*>/g, "");

      // 4. Remove <hr> tags with data attributes (unprofessional markers)
      // but keep normal <hr> tags if they exist
      cleaned = cleaned.replace(/<hr\s+data-[^>]*>/g, "");

      return cleaned;
    };

    if (courseDetails) {
      setCourseId(courseDetails.id);
      setFormData((prev) => ({
        ...prev,
        title: courseDetails.title || "",
        subtitle: courseDetails.subtitle || "",
        description: cleanHtml(courseDetails.description || ""),
        teachers: getCourseTeachers(courseDetails)
          .map((t) => t.id)
          .filter((tid) => tid !== undefined && tid !== null),
        category: courseDetails.category?.id || "",
        status: courseDetails.status || "upcoming",
        price: courseDetails.price || "",
        duration_in_weeks: courseDetails.duration_in_weeks || "",
        level: courseDetails.level || "beginner",
        total_hours: courseDetails.total_hours || "",
        hours_per_session: courseDetails.hours_per_session || "",
        thumbnail: null,
        thumbnailPreview: courseDetails.thumbnail || null,
        preview_video: extractYoutubeId(courseDetails.preview_video || ""),
        learningObjectives: courseDetails.learningObjectives || [],
        requirements: courseDetails.requirements || [],
        curriculum: courseDetails.curriculum || [],
        start_date: courseDetails.start_date || "",
        class_schedule: (courseDetails.class_schedule || []).map((c) => ({
          _key: newClassKey(),
          weekday: String(c.weekday),
          time: (c.time || "").slice(0, 5),
        })),
        page: coursePageFromCourse(courseDetails),
        is_active:
          courseDetails.is_active !== undefined
            ? courseDetails.is_active
            : true,
      }));
    }
  }, [courseDetails]);

  const setClassSchedule = (update) =>
    setFormData((prev) => ({
      ...prev,
      class_schedule: update(prev.class_schedule),
    }));
  const addClassRow = () =>
    setClassSchedule((rows) => [
      ...rows,
      { _key: newClassKey(), weekday: "", time: "" },
    ]);
  const updateClassRow = (key, patch) =>
    setClassSchedule((rows) =>
      rows.map((r) => (r._key === key ? { ...r, ...patch } : r)),
    );
  const removeClassRow = (key) =>
    setClassSchedule((rows) => rows.filter((r) => r._key !== key));

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "preview_video") {
      setFormData((prev) => ({ ...prev, [name]: extractYoutubeId(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const addTeacher = (value) => {
    if (!value) return;
    const match = teachers.find((t) => String(t.id) === String(value));
    if (!match) return;
    setFormData((prev) =>
      prev.teachers.some((tid) => String(tid) === String(match.id))
        ? prev
        : { ...prev, teachers: [...prev.teachers, match.id] },
    );
  };

  const removeTeacher = (teacherId) => {
    setFormData((prev) => ({
      ...prev,
      teachers: prev.teachers.filter(
        (tid) => String(tid) !== String(teacherId),
      ),
    }));
  };

  const makeLeadTeacher = (teacherId) => {
    setFormData((prev) => ({
      ...prev,
      teachers: [
        ...prev.teachers.filter((tid) => String(tid) === String(teacherId)),
        ...prev.teachers.filter((tid) => String(tid) !== String(teacherId)),
      ],
    }));
  };

  const handleCurriculumChange = (newCurriculum) => {
    setFormData((prev) => ({ ...prev, curriculum: newCurriculum }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          thumbnail: file,
          thumbnailPreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addObjective = () => {
    if (newObjective.trim()) {
      setFormData((prev) => ({
        ...prev,
        learningObjectives: [...prev.learningObjectives, newObjective.trim()],
      }));
      setNewObjective("");
    }
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setFormData((prev) => ({
        ...prev,
        requirements: [...prev.requirements, newRequirement.trim()],
      }));
      setNewRequirement("");
    }
  };

  const removeObjective = (index) => {
    setFormData((prev) => ({
      ...prev,
      learningObjectives: prev.learningObjectives.filter((_, i) => i !== index),
    }));
  };

  const removeRequirement = (index) => {
    setFormData((prev) => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index),
    }));
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      await addCourseCategory(newCategoryName.trim()).unwrap();
      setNewCategoryName("");
      toast.success("Category added successfully");
    } catch (err) {
      console.error("Failed to add category:", err);
      toast.error("Failed to add category");
    }
  };

  const handleDeleteCategory = async (id, e) => {
    e.stopPropagation();
    toast(
      (t) => (
        <div className="flex items-center gap-4 p-1">
          <div className="flex-1">
            <p className="text-sm font-bold text-neutral-800 inter-font">
              Confirm Delete
            </p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Are you sure you want to remove this category?
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                toast.dismiss(t.id);
                try {
                  await deleteCourseCategory(id).unwrap();
                  toast.success("Category deleted");
                  if (formData.category === id.toString()) {
                    setFormData((prev) => ({ ...prev, category: "" }));
                  }
                } catch (err) {
                  console.error("Failed to delete category:", err);
                  toast.error("Failed to delete category");
                }
              }}
              className="px-3 py-1.5 text-xs font-medium bg-red-500 text-white hover:bg-red-600 rounded-lg transition-colors shadow-sm"
            >
              Delete
            </button>
          </div>
        </div>
      ),
      {
        duration: 5000,
        position: "top-center",
        style: {
          minWidth: "350px",
          borderRadius: "16px",
          border: "1px solid rgba(0,0,0,0.05)",
          boxShadow:
            "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        },
      },
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.title.trim()) {
      toast.error("Course title is required.");
      return;
    }
    if (!formData.category) {
      toast.error("Please select a category.");
      return;
    }
    if (!formData.teachers.length) {
      toast.error("Please assign at least one teacher.");
      return;
    }
    if (!formData.price) {
      toast.error("Please set a price.");
      return;
    }
    if (!formData.duration_in_weeks) {
      toast.error("Please set the duration in weeks.");
      return;
    }
    if (!formData.total_hours) {
      toast.error("Please set the total hours.");
      return;
    }
    if (!formData.hours_per_session) {
      toast.error("Please set the hours per session.");
      return;
    }
    if (formData.class_schedule.some((c) => c.weekday === "" || !c.time)) {
      toast.error("Pick a day and a time for each weekly class, or remove the empty row.");
      return;
    }
    const pageError = coursePageError(formData.page);
    if (pageError) {
      toast.error(pageError);
      return;
    }

    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      if (formData.subtitle) payload.append("subtitle", formData.subtitle);
      if (formData.description)
        payload.append("description", formData.description);
      payload.append("category_id", formData.category);
      formData.teachers.forEach((tid) => payload.append("teacher_ids", tid));
      payload.append("price", formData.price);
      payload.append("level", formData.level);
      payload.append("status", formData.status);
      payload.append("is_active", formData.is_active);
      if (formData.duration_in_weeks)
        payload.append("duration_in_weeks", formData.duration_in_weeks);
      if (formData.total_hours)
        payload.append("total_hours", formData.total_hours);
      if (formData.hours_per_session)
        payload.append("hours_per_session", formData.hours_per_session);
      // Sent whatever the status, so switching status never loses them.
      payload.append("start_date", formData.start_date || "");
      payload.append(
        "class_schedule",
        JSON.stringify(
          formData.class_schedule.map((c) => ({
            weekday: Number(c.weekday),
            time: c.time,
          })),
        ),
      );
      appendCoursePage(payload, formData.page);
      if (formData.thumbnail instanceof File) {
        payload.append("thumbnail", formData.thumbnail);
      }

      if (
        formData.preview_video !== null &&
        formData.preview_video !== undefined
      ) {
        payload.append("preview_video", formData.preview_video);
      }

      // Refill the form from the saved course (cleaned text, new thumbnail URL).
      syncAfterSaveRef.current = true;
      if (courseId) {
        await updateCourse({ id: courseId, data: payload }).unwrap();
        toast.success("Course updated successfully!");
      } else {
        const response = await createCourse(payload).unwrap();
        setCourseId(response.id);
        toast.success("Course created! Now add your curriculum.");
        navigate(`/admin/courses-management/edit/${response.id}`);
        setActiveTab("Course Curriculum");
      }
      // Don't upload the same thumbnail file again on the next save.
      setFormData((prev) => ({ ...prev, thumbnail: null }));
      if (onSave) onSave(); // Notify parent to refresh list if needed
    } catch (err) {
      // Keep everything typed so far; the refetch after a failed save must not
      // overwrite it.
      syncAfterSaveRef.current = false;
      console.error("Failed to save course:", err);
      toast.error(getApiErrorMessage(err, "Failed to save course."));
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-stone-100 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-stone-50 rounded-xl text-stone-500 transition-all border border-transparent hover:border-stone-200"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-greenTeal tracking-tight font-['Arimo']">
              {id ? "Edit Course" : "Course Builder"}
            </h1>
            <p className="text-stone-500 font-medium tracking-wide text-sm font-['Arimo']">
              {id
                ? courseDetails?.title || "Update existing course content"
                : "Create comprehensive course content"}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isLocked = tab === "Course Curriculum" && !courseId;
          return (
            <button
              key={tab}
              onClick={() => {
                if (isLocked) {
                  toast.error("Save the course overview first.");
                  return;
                }
                setActiveTab(tab);
              }}
              className={`px-6 py-4 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === tab
                  ? "border-teal-600 text-teal-700"
                  : isLocked
                    ? "border-transparent text-stone-300 cursor-not-allowed"
                    : "border-transparent text-stone-400 hover:text-stone-600"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {isLoadingDetails ? (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <Loader2 className="w-12 h-12 text-teal-600 animate-spin" />
          <p className="text-stone-500 font-medium animate-pulse">
            Loading detailed course information...
          </p>
        </div>
      ) : (
        <>
          {activeTab === "Course Overview" && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <section className="bg-white p-8 rounded-[2rem] border border-stone-200 shadow-sm space-y-8">
                <div className="flex items-center gap-2 text-stone-400 font-bold uppercase tracking-widest text-xs">
                  <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                  Basic Information
                </div>

                <div className="space-y-6">
                  <FormGroup label="Course Title" required>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g. Mindfulness in Islam"
                      className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-300 transition-all font-medium text-stone-800"
                    />
                  </FormGroup>

                  <FormGroup label="Course Subtitle" optional>
                    <input
                      type="text"
                      name="subtitle"
                      value={formData.subtitle}
                      onChange={handleChange}
                      placeholder="e.g. Faith-centered emotional healing journey"
                      className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-300 transition-all font-medium text-stone-800"
                    />
                  </FormGroup>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <FormGroup label="Price ($)" required>
                      <input
                        type="text"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="99"
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none"
                      />
                    </FormGroup>
                    <FormGroup label="Duration (weeks)" required>
                      <input
                        type="text"
                        name="duration_in_weeks"
                        value={formData.duration_in_weeks}
                        onChange={handleChange}
                        placeholder="12"
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none"
                      />
                    </FormGroup>
                    <FormGroup label="Level" required>
                      <select
                        name="level"
                        value={formData.level}
                        onChange={handleChange}
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none appearance-none cursor-pointer"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </FormGroup>
                    <FormGroup label="Category" required>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                          className="w-full h-10 px-4 bg-stone-50 border border-stone-100 rounded-xl flex items-center justify-between text-stone-800 font-medium hover:bg-stone-100 transition-all outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-300"
                        >
                          <span className="truncate">
                            {categories.find(
                              (c) =>
                                c.id.toString() ===
                                formData.category.toString(),
                            )?.name || "Select Category"}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-300 ${isCategoryOpen ? "rotate-180" : ""}`}
                          />
                        </button>

                        {isCategoryOpen && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setIsCategoryOpen(false)}
                            />
                            <div className="absolute top-12 left-0 mt-2 p-1 bg-white border border-stone-100 rounded-[1.5rem] shadow-2xl flex flex-col gap-1 min-w-[220px] z-50 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
                              <div className="max-h-60 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-stone-200 scrollbar-track-transparent">
                                {categories.length === 0 ? (
                                  <p className="text-xs text-stone-400 p-4 text-center">
                                    No categories found
                                  </p>
                                ) : (
                                  categories.map((cat) => (
                                    <div
                                      key={cat.id}
                                      className={`group flex items-center justify-between px-4 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                                        formData.category.toString() ===
                                        cat.id.toString()
                                          ? "bg-teal-50 text-teal-700 font-bold"
                                          : "text-stone-600 hover:bg-stone-50"
                                      }`}
                                      onClick={() => {
                                        setFormData((prev) => ({
                                          ...prev,
                                          category: cat.id.toString(),
                                        }));
                                        setIsCategoryOpen(false);
                                      }}
                                    >
                                      <span className="truncate">
                                        {cat.name}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) =>
                                          handleDeleteCategory(cat.id, e)
                                        }
                                        className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all ml-2"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  ))
                                )}
                              </div>

                              <div className="p-3 border-t border-stone-50 bg-stone-50/50 flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Add category..."
                                  value={newCategoryName}
                                  onChange={(e) =>
                                    setNewCategoryName(e.target.value)
                                  }
                                  onKeyPress={(e) =>
                                    e.key === "Enter" && handleAddCategory()
                                  }
                                  className="flex-1 h-9 px-3 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/20 transition-all shadow-sm"
                                />
                                <button
                                  type="button"
                                  onClick={handleAddCategory}
                                  className="p-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-md active:scale-95"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </FormGroup>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormGroup label="Status" required>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none appearance-none cursor-pointer font-bold text-stone-800"
                      >
                        <option value="upcoming">Upcoming</option>
                        <option value="running">Running</option>
                        <option value="recorded">Recorded</option>
                      </select>
                    </FormGroup>
                    {formData.status !== "recorded" && (
                      <FormGroup label="Start Date" optional>
                        <input
                          type="date"
                          name="start_date"
                          value={formData.start_date}
                          onChange={handleChange}
                          placeholder="e.g. 2026-05-10"
                          className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none font-bold text-stone-800"
                        />
                      </FormGroup>
                    )}
                    <FormGroup label="Assign Teachers" required>
                      <div className="space-y-2">
                        {formData.teachers.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {formData.teachers.map((tid, index) => {
                              const t = teachers.find(
                                (x) => String(x.id) === String(tid),
                              );
                              const name = t
                                ? `${t.user?.first_name || ""} ${t.user?.last_name || ""}`.trim()
                                : `Teacher #${tid}`;
                              return (
                                <span
                                  key={tid}
                                  className="inline-flex items-center gap-2 bg-stone-50 border border-stone-100 rounded-xl pl-3 pr-2 py-1.5 text-sm font-bold text-stone-800"
                                >
                                  {name}
                                  {index === 0 ? (
                                    <span className="text-[10px] font-black uppercase tracking-wider bg-teal-50 text-teal-700 rounded-md px-1.5 py-0.5">
                                      Lead
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => makeLeadTeacher(tid)}
                                      className="text-[10px] font-bold uppercase tracking-wider text-stone-400 hover:text-teal-600"
                                      title="Make lead teacher"
                                    >
                                      Make lead
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeTeacher(tid)}
                                    className="text-stone-400 hover:text-red-500"
                                    aria-label={`Remove ${name}`}
                                  >
                                    <X size={14} />
                                  </button>
                                </span>
                              );
                            })}
                          </div>
                        )}
                        <select
                          value=""
                          onChange={(e) => addTeacher(e.target.value)}
                          className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none appearance-none cursor-pointer"
                        >
                          <option value="">
                            {formData.teachers.length
                              ? "Add another teacher"
                              : "Select Teacher"}
                          </option>
                          {teachers
                            .filter(
                              (t) =>
                                !formData.teachers.some(
                                  (tid) => String(tid) === String(t.id),
                                ),
                            )
                            .map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.user?.first_name} {t.user?.last_name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </FormGroup>
                    <FormGroup label="Visibility" required>
                      <select
                        name="is_active"
                        value={formData.is_active ? "visible" : "hidden"}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            is_active: e.target.value === "visible",
                          }))
                        }
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none appearance-none cursor-pointer font-bold text-stone-800"
                      >
                        <option value="visible">Visible on the public site</option>
                        <option value="hidden">Hidden from the public site</option>
                      </select>
                      <p className="mt-2 text-xs font-medium text-stone-400">
                        A hidden course can't be found or bought. Students who
                        are already enrolled keep full access to it.
                      </p>
                    </FormGroup>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormGroup label="Total Hours" required>
                      <input
                        type="text"
                        name="total_hours"
                        value={formData.total_hours}
                        onChange={handleChange}
                        placeholder="20"
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none"
                      />
                    </FormGroup>
                    <FormGroup label="Hours Per Session" required>
                      <input
                        type="text"
                        name="hours_per_session"
                        value={formData.hours_per_session}
                        onChange={handleChange}
                        placeholder="2"
                        className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none"
                      />
                    </FormGroup>
                  </div>

                  {formData.status !== "recorded" && (
                    <FormGroup label={`Weekly classes (${UTC_LABEL})`} optional>
                      <div className="space-y-2">
                        {formData.class_schedule.map((row) => (
                          <div
                            key={row._key}
                            className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center"
                          >
                            <select
                              value={row.weekday}
                              onChange={(e) =>
                                updateClassRow(row._key, { weekday: e.target.value })
                              }
                              aria-label="Class day"
                              className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none appearance-none cursor-pointer font-bold text-stone-800"
                            >
                              <option value="">Pick a day</option>
                              {WEEKDAYS.map((day, index) => (
                                <option key={day} value={index}>
                                  {day}
                                </option>
                              ))}
                            </select>
                            <input
                              type="time"
                              value={row.time}
                              onChange={(e) =>
                                updateClassRow(row._key, { time: e.target.value })
                              }
                              aria-label="Class time"
                              className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-2 outline-none font-bold text-stone-800"
                            />
                            <button
                              type="button"
                              onClick={() => removeClassRow(row._key)}
                              aria-label="Remove this class"
                              className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={addClassRow}
                          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors"
                        >
                          <Plus className="w-4 h-4" /> Add a class day
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium text-stone-400">
                        One row per class each week, each with its own time.
                        Visitors see these in their own local time on the
                        course page.
                      </p>
                    </FormGroup>
                  )}
                </div>
              </section>

              {/* Course Page (structured content shown on the public site) */}
              <section className="bg-white p-8 rounded-[2rem] border border-stone-200 shadow-sm space-y-8">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-stone-400 font-bold uppercase tracking-widest text-xs">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    Course Page
                  </div>
                  <p className="text-sm text-stone-500">
                    Fill in the boxes and the course page lays them out the same
                    way for every course. The Status above decides the badge,
                    the notice and the button.
                  </p>
                </div>

                <CoursePageFields
                  value={formData.page}
                  onChange={(page) =>
                    setFormData((prev) => ({ ...prev, page }))
                  }
                />

                {hasOldDescription && (
                  <details className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                    <summary className="cursor-pointer text-sm font-bold text-stone-700">
                      Old description
                      <OptionalTag />
                    </summary>
                    <p className="mt-2 mb-4 text-xs text-stone-500">
                      Shown on the course page only while Headline,
                      Introduction and What you will learn are all empty.
                    </p>
                    <TextEditor
                      htmlElement={formData.description}
                      onChange={(html) =>
                        setFormData((prev) => ({ ...prev, description: html }))
                      }
                      isEditable={true}
                    />
                  </details>
                )}
              </section>

              {/* Course Images & Preview */}
              <section className="bg-white p-8 rounded-[2rem] border border-stone-200 shadow-sm space-y-8">
                <div className="flex items-center gap-2 text-stone-400 font-bold uppercase tracking-widest text-xs">
                  <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                  Course Images & Preview
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <UploadCard
                    title="Course Thumbnail"
                    subtitle="1200x675px (JPG, PNG)"
                    icon={<ImageIcon className="w-8 h-8 text-stone-400" />}
                    btnText="Upload Image"
                    onChange={handleImageUpload}
                    accept="image/*.jpg,image/*.jpeg,image/*.png"
                    preview={formData.thumbnailPreview}
                  />
                  <div className="flex flex-col justify-between gap-2 py-4 px-5 border border-stone-200 rounded-3xl min-h-64 bg-stone-50/30">
                    <div className="flex items-center justify-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-stone-50 flex items-center justify-center shadow-sm border border-stone-100 shrink-0">
                        <Play className="w-6 h-6 text-stone-400" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-greenTeal font-bold inter-font">
                          Course Preview Video
                          <OptionalTag />
                        </h4>
                        <p className="text-stone-400 text-xs inter-font">
                          Enter YouTube video ID
                        </p>
                      </div>
                    </div>
                    <div className="w-full">
                      <input
                        type="text"
                        name="preview_video"
                        value={formData.preview_video || ""}
                        onChange={handleChange}
                        placeholder="AcjnLc4TH4M"
                        className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-300 transition-all font-medium text-stone-800 shadow-sm"
                      />
                    </div>
                    {formData.preview_video && (
                      <p className="text-xs text-teal-600 font-medium truncate px-1">
                        Preview:{" "}
                        <a
                          href={`https://www.youtube.com/watch?v=${formData.preview_video}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline hover:text-teal-700 font-mono"
                        >
                          https://www.youtube.com/watch?v={formData.preview_video}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleSubmit}
                  disabled={isCreating || isUpdating}
                  className="flex items-center gap-2 bg-greenTeal text-white px-8 py-3 rounded-xl font-bold hover:bg-teal-700 transition-all shadow-lg active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isCreating || isUpdating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      <span>
                        {courseId ? "Update Course" : "Submit Course"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {activeTab === "Course Curriculum" && (
            <>
              {!courseId && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-4 text-amber-800 font-medium text-sm">
                  Save the course overview first before adding curriculum.
                </div>
              )}
              <CourseCurriculum
                courseId={courseId}
                onInitialize={handleSubmit}
                modules={formData.curriculum}
                onModulesChange={handleCurriculumChange}
              />
              {courseId && (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => navigate("/admin/courses-management")}
                    className="flex items-center gap-2 bg-greenTeal text-white px-8 py-3 rounded-xl font-bold hover:bg-teal-700 transition-all shadow-lg active:scale-95"
                  >
                    Done — Back to Courses
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

// Every field says whether Save needs it: a red "Required" tag or a grey "Optional" one.
export const RequiredTag = () => (
  <span className="ml-2 text-xs font-bold text-red-500">Required</span>
);
export const OptionalTag = () => (
  <span className="ml-2 text-xs font-medium text-stone-400">Optional</span>
);

const FormGroup = ({ label, required, optional, children }) => (
  <div className="space-y-2">
    <label className="text-sm font-bold text-stone-800 ml-1 inter-font">
      {label}
      {required && <RequiredTag />}
      {optional && <OptionalTag />}
    </label>
    {children}
  </div>
);

const UploadCard = ({
  title,
  subtitle,
  icon,
  btnText,
  onChange,
  accept,
  preview,
}) => {
  const fileInputRef = useRef(null);

  const isDataImage =
    preview && typeof preview === "string" && preview.startsWith("data:image");
  const isUrlImage =
    preview && typeof preview === "string" && preview.includes("://");

  return (
    <div
      onClick={() => fileInputRef.current.click()}
      className="flex flex-col items-center justify-center gap-4 p-10 border-2 border-dashed border-stone-200 rounded-3xl hover:border-teal-400 hover:bg-teal-50/10 transition-all group cursor-pointer relative overflow-hidden h-64"
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={onChange}
        accept={accept}
        className="hidden"
      />

      {isDataImage || isUrlImage ? (
        <div className="absolute inset-0 z-0">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity"
          />
        </div>
      ) : null}

      <div className="relative z-10 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-stone-50 flex items-center justify-center group-hover:scale-110 transition-all shadow-sm border border-stone-100 group-hover:bg-white group-hover:border-teal-100">
          {icon}
        </div>
        <div className="text-center">
          <h4 className="text-greenTeal font-bold inter-font">
            {title}
            <OptionalTag />
          </h4>
          <p className="text-stone-400 text-xs mt-1 inter-font max-w-[240px] line-clamp-1">
            {preview &&
            typeof preview === "string" &&
            !preview.includes("://") &&
            !preview.startsWith("data:")
              ? `Selected: ${preview}`
              : subtitle}
          </p>
        </div>
        <button className="bg-white border border-stone-200 px-6 py-2 rounded-xl text-stone-600 font-bold text-sm shadow-sm hover:border-teal-200 hover:text-teal-600 transition-all active:scale-95">
          {btnText}
        </button>
      </div>
    </div>
  );
};

export default AddEditCourse;
