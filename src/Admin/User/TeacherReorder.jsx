import { useState, useEffect, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import toast from "react-hot-toast";
import {
  useGetAllTeacherProfilesUnpaginatedQuery,
  useReorderTeachersMutation,
} from "../../Api/adminApi";

const teacherName = (teacher) =>
  `${teacher.user?.first_name || ""} ${teacher.user?.last_name || ""}`.trim() ||
  teacher.user?.email?.split("@")[0];

const SortableTeacherRow = ({ teacher, position }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: teacher.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : undefined,
      }}
      className={`flex items-center gap-4 bg-white px-5 py-3 rounded-2xl border border-stone-100 shadow-sm select-none ${isDragging ? "shadow-xl ring-2 ring-teal-400" : ""}`}
    >
      <button
        {...attributes}
        {...listeners}
        aria-label={`Move ${teacherName(teacher)}`}
        className="p-2 text-stone-300 hover:text-teal-500 cursor-grab active:cursor-grabbing rounded-lg hover:bg-stone-50 transition-colors"
      >
        <GripVertical className="w-5 h-5" />
      </button>
      <span className="w-6 text-xs font-bold text-stone-400 text-right shrink-0">
        {position}
      </span>
      {teacher.profile_picture ? (
        <img
          src={teacher.profile_picture}
          alt=""
          className="w-10 h-10 rounded-full object-cover border border-stone-100 shrink-0"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center text-sm font-bold shrink-0">
          {teacherName(teacher)?.charAt(0)?.toUpperCase()}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-stone-900 truncate">{teacherName(teacher)}</p>
        <p className="text-xs text-stone-400 truncate">
          {teacher.professional_title || teacher.user?.email}
        </p>
      </div>
    </div>
  );
};

// Drag teachers into the order the website and apps list them. Each drop saves.
const TeacherReorder = ({ onDone }) => {
  const { data: allTeachers, isLoading } = useGetAllTeacherProfilesUnpaginatedQuery(
    {},
    { refetchOnMountOrArgChange: true },
  );
  const [reorderTeachers, { isLoading: isSaving }] = useReorderTeachersMutation();
  const [teachers, setTeachers] = useState(null);

  useEffect(() => {
    if (allTeachers && teachers === null) setTeachers(allTeachers);
  }, [allTeachers, teachers]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const list = teachers ?? [];

  const handleDragEnd = useCallback(
    async ({ active, over }) => {
      if (!over || active.id === over.id) return;
      const previous = list;
      const next = arrayMove(
        list,
        list.findIndex((t) => t.id === active.id),
        list.findIndex((t) => t.id === over.id),
      );
      setTeachers(next);
      try {
        await reorderTeachers(next.map((t) => t.id)).unwrap();
        toast.success("Teacher order saved");
      } catch (err) {
        setTeachers(previous);
        toast.error(err?.data?.detail || "Could not save the order. Please try again.");
      }
    },
    [list, reorderTeachers],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-stone-900 arimo-font">Reorder Teachers</h2>
          <p className="text-sm text-stone-400 mt-0.5">
            Drag teachers to change the order they appear on the website. Changes save
            automatically.
          </p>
        </div>
        <button
          onClick={onDone}
          className="px-6 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-bold text-sm transition-all arimo-font shrink-0"
        >
          ← Back to Teachers
        </button>
      </div>

      {isLoading || teachers === null ? (
        <div className="flex items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-500 text-sm animate-pulse">Loading teachers…</p>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={list.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {isSaving && (
                <p className="text-xs text-teal-600 font-bold text-center animate-pulse pb-1">
                  Saving new order…
                </p>
              )}
              {list.map((teacher, index) => (
                <SortableTeacherRow key={teacher.id} teacher={teacher} position={index + 1} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
};

export default TeacherReorder;
