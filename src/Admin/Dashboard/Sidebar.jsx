import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Users,
  Settings,
  ClipboardCheck,
  LayoutDashboard,
  BookOpen,
  FileText,
  GraduationCap,
  Award,
  UserCheck,
  CreditCard,
  Library,
  ShoppingCart,
  Megaphone,
  Newspaper,
  Home,
  User,
  DollarSign,
  Upload,
  Video,
  MessageSquare,
  Mail,
  DoorOpenIcon,
  Ticket,
  X,
  MessagesSquare,
} from "lucide-react";
import logo from "../../assets/img/logo.png";
import {
  useGetTeacherProfileMeQuery,
  useGetDiscussionInboxCountQuery,
} from "../../Api/adminApi";

export const Sidebar = ({ onClose }) => {
  const role = useSelector((state) => state.auth.role);
  const { data: teacherProfile } = useGetTeacherProfileMeQuery(undefined, {
    skip: role !== "teacher",
  });
  const { data: inboxCount } = useGetDiscussionInboxCountQuery(undefined, {
    skip: role !== "admin" && role !== "teacher",
    pollingInterval: 60000,
    skipPollingIfUnfocused: true,
  });
  const waitingForReply = inboxCount?.needs_reply || 0;
  let menuItems = [];

  if (role === "admin") {
    // `group` starts a new labelled section; `divider` starts an unlabelled one.
    menuItems = [
      { icon: LayoutDashboard, label: "Dashboard", slug: "dashboard" },

      { icon: Users, label: "All Users", slug: "users-management", group: "Users" },
      { icon: MessageSquare, label: "Consultants", slug: "consultants" },

      { icon: BookOpen, label: "Courses", slug: "courses-management", group: "Courses" },
      {
        icon: MessagesSquare,
        label: "Discussions",
        slug: "discussions",
        badge: waitingForReply,
      },
      { icon: ClipboardCheck, label: "Submissions", slug: "submissions" },
      { icon: Megaphone, label: "Announcements", slug: "announcements" },
      { icon: Award, label: "Certificates", slug: "certificates" },
      { icon: DoorOpenIcon, label: "Doors", slug: "doors" },

      { icon: FileText, label: "Content", slug: "contents", group: "Library" },
      { icon: Library, label: "Book Library", slug: "book-library" },

      { icon: CreditCard, label: "Payments", slug: "payments", group: "Sales" },
      { icon: ShoppingCart, label: "Book Sales", slug: "sales" },
      { icon: UserCheck, label: "Memberships", slug: "memberships" },
      { icon: Ticket, label: "Coupons", slug: "coupons" },
      { icon: GraduationCap, label: "Scholarships", slug: "scholarships" },

      { icon: Newspaper, label: "Newsletter", slug: "newsletter", group: "Email" },
      { icon: Mail, label: "Email Templates", slug: "email-templates" },

      { icon: Settings, label: "Settings", slug: "settings", divider: true },
    ];
  } else if (role === "teacher") {
    menuItems = [
      { icon: Home, label: "Dashboard", active: true, slug: "teacher" },
      {
        icon: User,
        label: "Public Profile",
        active: false,
        slug: "teacher/public-profile",
      },
      {
        icon: GraduationCap,
        label: "Courses",
        active: false,
        slug: "teacher/my-courses",
        group: "Courses",
      },
      {
        icon: MessagesSquare,
        label: "Discussions",
        active: false,
        slug: "teacher/discussions",
        badge: waitingForReply,
      },
      {
        icon: ClipboardCheck,
        label: "Submissions",
        active: false,
        slug: "teacher/submissions",
      },
      ...(teacherProfile?.offers_consultations
        ? [
            {
              icon: MessageSquare,
              label: "Consultations",
              active: false,
              slug: "teacher/consultations",
            },
          ]
        : []),
      {
        icon: Video,
        label: "Live Sessions",
        active: false,
        slug: "teacher/live-sessions",
      },
      {
        icon: Upload,
        label: "Content Upload",
        active: false,
        slug: "teacher/content-upload",
      },
      // {
      //   icon: DollarSign,
      //   label: "Earnings & Revenue",
      //   active: false,
      //   slug: "teacher/earnings-revenue",
      // },
      {
        icon: Settings,
        label: "Settings",
        active: false,
        slug: "teacher/settings",
      },
    ];
  } else {
    menuItems = [];
  }

  const location = useLocation();

  return (
    <div className="w-full h-[100vh] shadow-xl flex flex-col justify-between overflow-auto [&::-webkit-scrollbar]:hidden bg-[#F7F4EC]">
      {/* Logo + Mobile Close Button */}
      <div>
        <div className="w-full relative">
          <div className="p-5 flex flex-col items-center gap-2.5 justify-start">
            <img src={logo} alt="Logo" className="w-16 h-16" />
          </div>
          {/* Close button — only visible on mobile/tablet */}
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden absolute top-4 right-4 p-1.5 rounded-full text-[#4A5565] hover:bg-black/10 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="w-full self-start pb-6">
          <ul className="w-full">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const to =
                item.slug === "dashboard"
                  ? "/admin"
                  : item.slug.includes("teacher")
                    ? `/${item.slug}`
                    : `/admin/${item.slug}`;

              return (
                <li key={index}>
                  {item.group && (
                    <p className="mx-4 mt-4 mb-1 pl-6 text-[11px] font-bold uppercase tracking-widest text-[#8A96A3]">
                      {item.group}
                    </p>
                  )}
                  {item.divider && <hr className="mx-8 my-3 border-black/10" />}
                  <NavLink
                    to={to}
                    onClick={onClose}
                    className={() => {
                      const isIndexRoute = to === "/admin" || to === "/teacher";
                      const isActive =
                        location.pathname === to ||
                        (!isIndexRoute &&
                          location.pathname.startsWith(to + "/"));

                      const activeClasses = location.pathname.includes(
                        "/teacher",
                      )
                        ? "bg-primary rounded-full"
                        : "bg-greenTeal rounded-xl";

                      return `flex items-center h-10 pl-6 text-start text-base font-normal transition-colors mx-4 mb-0.5 gap-3 ${
                        isActive
                          ? `${activeClasses} text-[#FFFFFF] shadow-lg backdrop-blur-md`
                          : "text-[#4A5565] rounded-xl hover:bg-black/5"
                      }`;
                    }}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold text-[15px]">
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span
                        className="ml-auto mr-4 min-w-[22px] rounded-full bg-amber-500 px-2 py-0.5 text-center text-xs font-bold text-white"
                        aria-label={`${item.badge} waiting for a reply`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};
