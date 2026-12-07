import { api, normalizeListResponse } from "./api";

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get Doors Data
    getDoorsData: builder.query({
      query: () => "/doors/",
      providesTags: ["doors"],
    }),

    // Add Door
    addDoor: builder.mutation({
      query: (data) => ({
        url: "/doors/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["doors"],
    }),

    // Update Door
    updateDoor: builder.mutation({
      query: ({ id, body }) => ({
        url: `/doors/${id}/`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: ["doors"],
    }),

    // Delete Door
    deleteDoor: builder.mutation({
      query: (id) => ({
        url: `/doors/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["doors"],
    }),

    // Get Books Data
    getBooksData: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.page_size) queryParams.append("page_size", params.page_size);
        if (params.search) queryParams.append("search", params.search);
        if (params.category__slug) queryParams.append("category__slug", params.category__slug);
        const qs = queryParams.toString();
        return `/books/${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["books"],
    }),

    // Add Book
    addBook: builder.mutation({
      query: (data) => ({
        url: "/books/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["books"],
    }),

    // Other image upload endpoints
    addBookGalleryImage: builder.mutation({
      query: ({ slug, image, order }) => {
        const formData = new FormData();
        formData.append("images", image);
        formData.append("order", order);
        return {
          url: `/books/${slug}/gallery/`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["books"],
    }),

    // Several gallery images in one request (the server numbers them in order)
    addBookGalleryImages: builder.mutation({
      query: ({ slug, images }) => {
        const formData = new FormData();
        images.forEach((image) => formData.append("images", image));
        return { url: `/books/${slug}/gallery/`, method: "POST", body: formData };
      },
      invalidatesTags: ["books"],
    }),
    updateBookGalleryImage: builder.mutation({
      query: ({ slug, id, order }) => ({
        url: `/books/${slug}/gallery/${id}/`,
        method: "PATCH",
        body: { order },
      }),
      invalidatesTags: ["books"],
    }),
    deleteBookGalleryImage: builder.mutation({
      query: ({ slug, id }) => ({
        url: `/books/${slug}/gallery/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["books"],
    }),

    // Book Details
    getBookDetails: builder.query({
      query: (slug) => `/books/${slug}/`,
      providesTags: ["books"],
    }),

    // Update Book
    updateBook: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/books/${slug}/`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: ["books"],
    }),

    // Delete Book
    deleteBook: builder.mutation({
      query: (slug) => ({
        url: `/books/${slug}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["books"],
    }),

    // Book Categories
    getBookCategories: builder.query({
      query: () => "/book-categories/",
      transformResponse: normalizeListResponse,
      providesTags: ["books"],
    }),
    getLuluPackages: builder.query({
      query: () => "/books/lulu-packages/",
      providesTags: ["books"],
    }),
    // Without pod_package_id Lulu lists every format that fits the file; with one it checks that format.
    validateLuluInterior: builder.mutation({
      query: ({ slug, pod_package_id }) => ({
        url: `/books/${slug}/lulu-validate-interior/`,
        method: "POST",
        body: pod_package_id ? { pod_package_id } : undefined,
      }),
    }),
    getLuluInteriorValidationResult: builder.query({
      query: (slug) => `/books/${slug}/lulu-validate-interior-result/`,
    }),
    getLuluCoverDimensions: builder.mutation({
      query: (slug) => ({ url: `/books/${slug}/lulu-cover-dimensions/`, method: "POST" }),
      invalidatesTags: ["books"],
    }),
    validateLuluCover: builder.mutation({
      query: (slug) => ({ url: `/books/${slug}/lulu-validate-cover/`, method: "POST" }),
    }),
    getLuluCoverValidationResult: builder.query({
      query: (slug) => `/books/${slug}/lulu-validate-cover-result/`,
    }),
    addBookCategory: builder.mutation({
      query: (name) => ({
        url: "/book-categories/",
        method: "POST",
        body: { name },
      }),
      invalidatesTags: ["books"],
    }),
    deleteBookCategory: builder.mutation({
      query: (slug) => ({
        url: `/book-categories/${slug}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["books"],
    }),

    // Get Book Sales
    getBookSalesData: builder.query({
      query: (page = 1) => `/orders/book-sales/?page=${page}`,
      providesTags: ["book-sales"],
    }),

    // Get Blogs (All Blogs - Admin)
    getBlogsData: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.search) queryParams.append("search", params.search);
        if (params.status) queryParams.append("status", params.status);
        if (params.category__slug)
          queryParams.append("category__slug", params.category__slug);
        if (params.ordering) queryParams.append("ordering", params.ordering);
        if (params.page_size) queryParams.append("page_size", params.page_size);

        return `/blogs/?${queryParams.toString()}`;
      },
      providesTags: ["blogs"],
    }),

    // Get My Blogs (Teacher specific)
    getMyBlogsData: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.search) queryParams.append("search", params.search);
        if (params.status) queryParams.append("status", params.status);
        if (params.category__slug)
          queryParams.append("category__slug", params.category__slug);
        if (params.ordering) queryParams.append("ordering", params.ordering);
        if (params.page_size) queryParams.append("page_size", params.page_size);

        return `/blogs/my-blogs/?${queryParams.toString()}`;
      },
      providesTags: ["blogs"],
    }),

    // Add Blog
    addBlog: builder.mutation({
      query: (data) => ({
        url: "/blogs/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["blogs"],
    }),

    // Delete Blog
    deleteBlog: builder.mutation({
      query: (slug) => ({
        url: `/blogs/${slug}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["blogs"],
    }),

    // Update Blog
    updateBlog: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/blogs/${slug}/`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: ["blogs"],
    }),

    // single blog get
    getBlogDetails: builder.query({
      query: (slug) => `/blogs/${slug}/`,
      providesTags: ["blogs"],
    }),

    // approve blog
    approveBlog: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/blogs/${slug}/approve/`,
        method: "POST",
        body: body,
      }),
      invalidatesTags: ["blogs"],
    }),

    // reject blog
    rejectBlog: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/blogs/${slug}/reject/`,
        method: "POST",
        body: body,
      }),
      invalidatesTags: ["blogs"],
    }),
    // Blog Categories
    getBlogCategories: builder.query({
      query: () => "/blogs/categories/",
      transformResponse: normalizeListResponse,
      providesTags: ["blogs"],
    }),
    addBlogCategory: builder.mutation({
      query: (name) => ({
        url: "/blogs/categories/",
        method: "POST",
        body: { name },
      }),
      invalidatesTags: ["blogs"],
    }),
    deleteBlogCategory: builder.mutation({
      query: (slug) => ({
        url: `/blogs/categories/${slug}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["blogs"],
    }),

    // Get Videos
    getVideosData: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.search) queryParams.append("search", params.search);
        if (params.category__slug)
          queryParams.append("category__slug", params.category__slug);
        if (params.page_size) queryParams.append("page_size", params.page_size);
        return `/videos/?${queryParams.toString()}`;
      },
      providesTags: ["videos"],
    }),

    // Add Video
    addVideo: builder.mutation({
      query: (data) => ({
        url: "/videos/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["videos"],
    }),

    // Update Video
    updateVideo: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/videos/${slug}/`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: ["videos"],
    }),

    // Delete Video
    deleteVideo: builder.mutation({
      query: (slug) => ({
        url: `/videos/${slug}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["videos"],
    }),

    // single video get
    getVideoDetails: builder.query({
      query: (slug) => `/videos/${slug}/`,
      providesTags: ["videos"],
    }),
    // Video Categories
    getVideoCategories: builder.query({
      query: () => "/videos/categories/",
      transformResponse: normalizeListResponse,
      providesTags: ["videos"],
    }),
    addVideoCategory: builder.mutation({
      query: (name) => ({
        url: "/videos/categories/",
        method: "POST",
        body: { name },
      }),
      invalidatesTags: ["videos"],
    }),
    deleteVideoCategory: builder.mutation({
      query: (slug) => ({
        url: `/videos/categories/${slug}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["videos"],
    }),

    // Get Courses
    getCoursesData: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        const page = typeof params === "number" ? params : params?.page || 1;
        const pageSize = params?.page_size || 20;

        queryParams.append("page", page);
        queryParams.append("page_size", pageSize);

        if (params?.search) queryParams.append("search", params.search);
        if (params?.category && params.category !== "All")
          queryParams.append("category", params.category);
        if (params?.status && params.status !== "All")
          queryParams.append("status", params.status?.toLowerCase());
        if (params?.teacher) queryParams.append("teacher", params.teacher);

        return `/courses/?${queryParams.toString()}`;
      },
      providesTags: ["courses"],
    }),
    // Get all courses unpaginated (for reorder UI)
    getAllCoursesUnpaginated: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams({ no_page: "1" });
        if (params?.search) queryParams.append("search", params.search);
        if (params?.category) queryParams.append("category", params.category);
        if (params?.status) queryParams.append("status", params.status);
        return `/courses/?${queryParams.toString()}`;
      },
      providesTags: ["courses"],
    }),
    // Reorder courses
    reorderCourses: builder.mutation({
      query: (items) => ({
        url: "/courses/reorder/",
        method: "PATCH",
        body: items,
      }),
      invalidatesTags: ["courses"],
    }),
    // Get Course Details
    getCourseDetails: builder.query({
      query: (id) => `/courses/${id}/`,
      providesTags: (result, error, id) => [{ type: "courses", id }],
    }),
    // Create Course
    createCourse: builder.mutation({
      query: (data) => ({
        url: "/courses/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["courses"],
    }),
    // Update Course
    updateCourse: builder.mutation({
      query: ({ id, data }) => ({
        url: `/courses/${id}/`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "courses", id },
        "courses",
      ],
    }),
    deleteCourse: builder.mutation({
      query: (id) => ({
        url: `/courses/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["courses"],
    }),
    // Course Modules
    getCourseModules: builder.query({
      query: (course_pk) => `/courses/${course_pk}/modules/`,
      providesTags: (result, error, course_pk) => [
        { type: "courseModules", id: course_pk },
      ],
    }),
    createCourseModule: builder.mutation({
      query: ({ course_pk, body }) => ({
        url: `/courses/${course_pk}/modules/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "courseModules", id: course_pk },
      ],
    }),
    deleteCourseModule: builder.mutation({
      query: ({ course_pk, id }) => ({
        url: `/courses/${course_pk}/modules/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "courseModules", id: course_pk },
      ],
    }),
    reorderCourseModules: builder.mutation({
      query: ({ course_pk, order }) => ({
        url: `/courses/${course_pk}/modules/reorder/`,
        method: "POST",
        body: { order },
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "courseModules", id: course_pk },
      ],
    }),
    // Update Course Module
    updateCourseModule: builder.mutation({
      query: ({ course_pk, id, body }) => ({
        url: `/courses/${course_pk}/modules/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "courseModules", id: course_pk },
      ],
    }),
    // Module Lessons
    getModuleLessons: builder.query({
      query: ({ course_pk, module_pk, page = 1 }) =>
        `/courses/${course_pk}/modules/${module_pk}/lessons/?page=${page}`,
      providesTags: (result, error, { module_pk }) => [
        { type: "moduleLessons", id: module_pk },
      ],
    }),
    getLessonDetails: builder.query({
      query: ({ course_pk, module_pk, id }) =>
        `/courses/${course_pk}/modules/${module_pk}/lessons/${id}/`,
      providesTags: (result, error, { id }) => [{ type: "lesson", id }],
    }),
    createModuleLesson: builder.mutation({
      query: ({ course_pk, module_pk, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { module_pk }) => [
        { type: "moduleLessons", id: module_pk },
      ],
    }),
    updateModuleLesson: builder.mutation({
      query: ({ course_pk, module_pk, id, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { module_pk, id }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id },
      ],
    }),
    deleteModuleLesson: builder.mutation({
      query: ({ course_pk, module_pk, id }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { module_pk }) => [
        { type: "moduleLessons", id: module_pk },
      ],
    }),
    reorderModuleLessons: builder.mutation({
      query: ({ course_pk, module_pk, order }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/reorder/`,
        method: "POST",
        body: { order },
      }),
      invalidatesTags: (result, error, { module_pk }) => [
        { type: "moduleLessons", id: module_pk },
      ],
    }),
    getVideoStatus: builder.query({
      query: ({ course_pk, module_pk, id }) =>
        `/courses/${course_pk}/modules/${module_pk}/lessons/${id}/video/`,
    }),
    initLessonVideoUpload: builder.mutation({
      query: ({ course_pk, module_pk, id, force }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${id}/video/`,
        method: "POST",
        body: force ? { force: true } : undefined,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "lesson", id }],
    }),
    createLessonQuiz: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/quizzes/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { module_pk }) => [
        { type: "moduleLessons", id: module_pk },
      ],
    }),
    updateLessonQuiz: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, id, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/quizzes/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { module_pk, lesson_pk }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id: lesson_pk },
      ],
    }),
    createLessonQuizQuestion: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, quiz_pk, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/quizzes/${quiz_pk}/questions/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { module_pk, lesson_pk }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id: lesson_pk },
      ],
    }),
    updateLessonQuizQuestion: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, quiz_pk, id, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/quizzes/${quiz_pk}/questions/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { module_pk, lesson_pk }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id: lesson_pk },
      ],
    }),
    deleteLessonQuizQuestion: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, quiz_pk, id }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/quizzes/${quiz_pk}/questions/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { module_pk, lesson_pk }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id: lesson_pk },
      ],
    }),
    createLessonAssignment: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/assignments/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { module_pk }) => [
        { type: "moduleLessons", id: module_pk },
      ],
    }),
    updateLessonAssignment: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, id, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/assignments/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { module_pk, lesson_pk }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id: lesson_pk },
      ],
    }),
    createAssignmentReferenceFile: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, assignment_pk, body }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/assignments/${assignment_pk}/reference-files/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { module_pk, lesson_pk }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id: lesson_pk },
      ],
    }),
    deleteAssignmentReferenceFile: builder.mutation({
      query: ({ course_pk, module_pk, lesson_pk, assignment_pk, id }) => ({
        url: `/courses/${course_pk}/modules/${module_pk}/lessons/${lesson_pk}/assignments/${assignment_pk}/reference-files/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { module_pk, lesson_pk }) => [
        { type: "moduleLessons", id: module_pk },
        { type: "lesson", id: lesson_pk },
      ],
    }),
    // Course Categories
    getCourseCategories: builder.query({
      query: () => "/course-categories/",
      transformResponse: normalizeListResponse,
      providesTags: ["courses"],
    }),
    addCourseCategory: builder.mutation({
      query: (name) => ({
        url: "/course-categories/",
        method: "POST",
        body: { name },
      }),
      invalidatesTags: ["courses"],
    }),
    deleteCourseCategory: builder.mutation({
      query: (id) => ({
        url: `/course-categories/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["courses"],
    }),

    // GET EMAIL TEMPLATES
    getEmailTemplates: builder.query({
      query: () => "/email-templates/",
      providesTags: ["email-templates"],
    }),

    // get Sendgrid API
    getSendgridApi: builder.query({
      query: () => "/email-templates/sendgrid-templates/",
      providesTags: ["sendgrid-api"],
    }),
    getTeacherEarnings: builder.query({
      query: () => "/dashboard/teacher-earnings/",
      providesTags: ["dashboard"],
    }),

    // get Purposes
    getPurposes: builder.query({
      query: () => "/email-templates/purposes/",
      providesTags: ["purposes"],
    }),

    // Add Email Template
    addEmailTemplate: builder.mutation({
      query: (data) => ({
        url: "/email-templates/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["email-templates"],
    }),

    // Update Email Template
    updateEmailTemplate: builder.mutation({
      query: ({ id, body }) => ({
        url: `/email-templates/${id}/`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: ["email-templates"],
    }),

    // Delete Email Template
    deleteEmailTemplate: builder.mutation({
      query: (id) => ({
        url: `/email-templates/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["email-templates"],
    }),

    // Add more admin-specific endpoints here as needed...
    getTeacherProfiles: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        const page = typeof params === "number" ? params : params.page;
        if (page) queryParams.append("page", page);
        if (params && typeof params !== "number") {
          if (params.offers_consultations !== undefined) {
            queryParams.append(
              "offers_consultations",
              String(params.offers_consultations),
            );
          }
          if (params.search) {
            queryParams.append("search", params.search);
          }
        }
        const q = queryParams.toString();
        return `/teacher-profiles/${q ? `?${q}` : ""}`;
      },
      providesTags: ["teachers"],
    }),
    // Get ALL teacher profiles (no pagination) — for dropdowns/selects
    getAllTeacherProfilesUnpaginated: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams({ no_page: "1" });
        if (params.search) queryParams.append("search", params.search);
        if (params.offers_consultations !== undefined) {
          queryParams.append(
            "offers_consultations",
            String(params.offers_consultations),
          );
        }
        return `/teacher-profiles/?${queryParams.toString()}`;
      },
      transformResponse: (response) =>
        Array.isArray(response) ? response : response?.results || [],
      providesTags: ["teachers"],
    }),
    // Body: { ids: [...] }, every teacher id in the new order (first = top).
    reorderTeachers: builder.mutation({
      query: (ids) => ({
        url: "/teacher-profiles/reorder/",
        method: "PATCH",
        body: { ids },
      }),
      invalidatesTags: ["teachers"],
    }),
    getStudentProfiles: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        const page = typeof params === "number" ? params : params.page;
        if (page) queryParams.append("page", page);
        if (params && typeof params !== "number") {
          if (params.search) {
            queryParams.append("search", params.search);
          }
        }
        const q = queryParams.toString();
        return `/student-profiles/${q ? `?${q}` : ""}`;
      },
      providesTags: ["students"],
    }),

    getStudentProfile: builder.query({
      query: (id) => `/student-profiles/${id}/`,
      providesTags: ["student"],
    }),

    // Admin: change a student's name (the name printed on certificates).
    updateStudentName: builder.mutation({
      query: ({ id, firstName, lastName }) => ({
        url: `/student-profiles/${id}/`,
        method: "PATCH",
        body: { first_name: firstName, last_name: lastName },
      }),
      invalidatesTags: ["student", "students", "enrollments", "completed-students"],
    }),

    getTeacherProfile: builder.query({
      query: (id) => `/teacher-profiles/${id}/`,
      providesTags: ["teachers"],
    }),

    getSiteSettings: builder.query({
      query: () => ({
        url: "/site-settings/",
        method: "GET",
      }),
      providesTags: ["siteSettings"],
    }),

    updateSiteSettings: builder.mutation({
      query: (body) => ({
        url: "/site-settings/update/",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["siteSettings"],
    }),

    getAdminDashboard: builder.query({
      query: () => ({
        url: "/dashboard/admin/",
        method: "GET",
        params: {
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      }),
      providesTags: ["dashboard"],
    }),

    getAssignmentSubmission: builder.query({
      query: (id) => `/assignment-submissions/${id}/`,
      providesTags: ["assignmentSubmissions"],
    }),

    reviewAssignmentSubmission: builder.mutation({
      query: ({ id, body }) => ({
        url: `/assignment-submissions/${id}/review/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["assignmentSubmissions"],
    }),

    getConsultations: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.page_size) queryParams.append("page_size", params.page_size);
        if (params.search) queryParams.append("search", params.search);
        if (params.teacher) queryParams.append("teacher", params.teacher);

        if (params["teacher__user__email"]) {
          queryParams.append(
            "teacher__user__email",
            params["teacher__user__email"],
          );
        }
        if (params["teacher__user__email__icontains"]) {
          queryParams.append(
            "teacher__user__email__icontains",
            params["teacher__user__email__icontains"],
          );
        }

        const q = queryParams.toString();
        return `/consultations/${q ? `?${q}` : ""}`;
      },
      providesTags: ["consultations"],
    }),

    // Staff discussions inbox (all courses the user can moderate)
    getDiscussionInbox: builder.query({
      query: ({ page = 1, course, search } = {}) => ({
        url: "/discussions/inbox/",
        params: { page, page_size: 15, ...(course ? { course } : {}), ...(search ? { search } : {}) },
      }),
      providesTags: ["discussionsInbox"],
    }),

    getDiscussionInboxCount: builder.query({
      query: () => "/discussions/inbox/count/",
      providesTags: ["discussionsInbox"],
    }),

    // Course Discussions
    getCourseDiscussions: builder.query({
      query: (course_pk) => `/courses/${course_pk}/discussions/`,
      providesTags: (result, error, course_pk) => [
        { type: "discussions", id: course_pk },
      ],
    }),

    getCourseDiscussionDetails: builder.query({
      query: ({ course_pk, id }) => `/courses/${course_pk}/discussions/${id}/`,
      providesTags: (result, error, { id }) => [{ type: "discussions", id }],
    }),

    createCourseDiscussion: builder.mutation({
      query: ({ course_pk, body }) => ({
        url: `/courses/${course_pk}/discussions/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "discussions", id: course_pk },
        "discussionsInbox",
      ],
    }),

    patchCourseDiscussion: builder.mutation({
      query: ({ course_pk, id, body }) => ({
        url: `/courses/${course_pk}/discussions/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "discussions", id }],
    }),

    pinCourseDiscussion: builder.mutation({
      query: ({ course_pk, id }) => ({
        url: `/courses/${course_pk}/discussions/${id}/pin/`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { id, course_pk }) => [
        { type: "discussions", id },
        { type: "discussions", id: course_pk },
        "discussionsInbox",
      ],
    }),

    closeCourseDiscussion: builder.mutation({
      query: ({ course_pk, id }) => ({
        url: `/courses/${course_pk}/discussions/${id}/close/`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { id, course_pk }) => [
        { type: "discussions", id },
        { type: "discussions", id: course_pk },
        "discussionsInbox",
      ],
    }),

    deleteCourseDiscussion: builder.mutation({
      query: ({ course_pk, id }) => ({
        url: `/courses/${course_pk}/discussions/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "discussions", id: course_pk },
        "discussionsInbox",
      ],
    }),

    getDiscussionReplies: builder.query({
      query: ({ course_pk, post_pk }) =>
        `/courses/${course_pk}/discussions/${post_pk}/replies/`,
      providesTags: (result, error, { post_pk }) => [
        { type: "replies", id: post_pk },
      ],
    }),

    createDiscussionReply: builder.mutation({
      query: ({ course_pk, post_pk, body }) => ({
        url: `/courses/${course_pk}/discussions/${post_pk}/replies/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { post_pk }) => [
        { type: "replies", id: post_pk },
        "discussionsInbox",
      ],
    }),

    patchDiscussionReply: builder.mutation({
      query: ({ course_pk, post_pk, id, body }) => ({
        url: `/courses/${course_pk}/discussions/${post_pk}/replies/${id}/`,
        method: "PATCH",
        body,
      }),
      // Invalidate the replies list for this discussion
      invalidatesTags: (result, error, { course_pk, post_pk }) => [
        { type: "replies", id: post_pk },
        { type: "discussions", id: course_pk },
      ],
    }),

    deleteDiscussionReply: builder.mutation({
      query: ({ course_pk, post_pk, id }) => ({
        url: `/courses/${course_pk}/discussions/${post_pk}/replies/${id}/`,
        method: "DELETE",
      }),
      // Invalidate replies + parent discussion (reply_count changes)
      invalidatesTags: (result, error, { course_pk, post_pk }) => [
        { type: "replies", id: post_pk },
        { type: "discussions", id: course_pk },
        "discussionsInbox",
      ],
    }),

    getConsultation: builder.query({
      query: (id) => `/consultations/${id}/`,
      providesTags: ["consultations"],
    }),

    createConsultation: builder.mutation({
      query: (body) => ({
        url: "/consultations/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["consultations"],
    }),

    updateConsultation: builder.mutation({
      query: ({ id, body }) => ({
        url: `/consultations/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["consultations"],
    }),

    deleteConsultation: builder.mutation({
      query: (id) => ({
        url: `/consultations/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["consultations"],
    }),

    createConsultationRecurring: builder.mutation({
      query: ({ consultationId, body }) => ({
        url: `/consultations/${consultationId}/recurring/`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["consultations"],
    }),

    getConsultationRecurrings: builder.query({
      query: (consultationId) => `/consultations/${consultationId}/recurring/?no_page=1`,
      providesTags: ["consultations"],
    }),

    updateConsultationRecurring: builder.mutation({
      query: ({ consultationId, id, body }) => ({
        url: `/consultations/${consultationId}/recurring/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["consultations"],
    }),

    deleteConsultationRecurring: builder.mutation({
      query: ({ consultationId, id }) => ({
        url: `/consultations/${consultationId}/recurring/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["consultations"],
    }),

    createConsultationBundle: builder.mutation({
      query: ({ consultationId, body }) => ({
        url: `/consultations/${consultationId}/bundles/`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["consultations"],
    }),
    updateConsultationBundle: builder.mutation({
      query: ({ consultationId, id, body }) => ({
        url: `/consultations/${consultationId}/bundles/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["consultations"],
    }),
    deleteConsultationBundle: builder.mutation({
      query: ({ consultationId, id }) => ({
        url: `/consultations/${consultationId}/bundles/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["consultations"],
    }),
    getConsultationCalendar: builder.query({
      query: ({ id, month, timezone }) =>
        `/consultations/${id}/calendar/?month=${month}&timezone=${timezone || ""}`,
      providesTags: ["consultations"],
    }),
    getConsultationTimeslots: builder.query({
      query: ({ id, date, page, timezone }) => {
        const queryParams = new URLSearchParams();
        if (date) queryParams.append("date", date);
        if (page) queryParams.append("page", page);
        // page_size omitted, let backend handle default pagination
        const q = queryParams.toString();
        return `/consultations/${id}/timeslots/${q ? `?${q}` : ""}`;
      },
      providesTags: ["consultations"],
    }),
    getBookedConsultations: builder.query({
      query: (page = 1) => `/consultation-purchases/booked/?page=${page}`,
      providesTags: ["consultations"],
    }),
    getRescheduleOptions: builder.query({
      query: (purchaseId) => `/consultation-purchases/${purchaseId}/reschedule-options/`,
      providesTags: ["consultations"],
    }),
    rescheduleConsultationPurchase: builder.mutation({
      query: ({ id, body }) => ({
        url: `/consultation-purchases/${id}/reschedule/`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["consultations", "rescheduleRequests"],
    }),
    cancelConsultationPurchase: builder.mutation({
      query: (id) => ({
        url: `/consultation-purchases/${id}/cancel/`,
        method: "POST",
      }),
      invalidatesTags: ["consultations"],
    }),
    manualBookConsultation: builder.mutation({
      query: ({ id, body }) => ({
        url: `/consultations/${id}/manual-book/`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["consultations"],
    }),
    getRescheduleRequests: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.status) queryParams.append("status", params.status);
        if (params.search) queryParams.append("search", params.search);
        const q = queryParams.toString();
        return `/reschedule-requests/${q ? `?${q}` : ""}`;
      },
      providesTags: ["rescheduleRequests"],
    }),
    getRescheduleRequestDetails: builder.query({
      query: (id) => `/reschedule-requests/${id}/`,
      providesTags: ["rescheduleRequests"],
    }),
    acceptRescheduleRequest: builder.mutation({
      query: (id) => ({
        url: `/reschedule-requests/${id}/accept/`,
        method: "POST",
      }),
      invalidatesTags: ["rescheduleRequests"],
    }),
    declineRescheduleRequest: builder.mutation({
      query: (id) => ({
        url: `/reschedule-requests/${id}/decline/`,
        method: "POST",
      }),
      invalidatesTags: ["rescheduleRequests"],
    }),

    getDonations: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.status) queryParams.append("status", params.status);
        if (params.page_size) queryParams.append("page_size", params.page_size);
        const q = queryParams.toString();
        return `/donations/${q ? `?${q}` : ""}`;
      },
      providesTags: ["donations"],
    }),

    getNewsletterSubscribers: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.page_size) queryParams.append("page_size", params.page_size);
        const q = queryParams.toString();
        return `/newsletter/subscribers/${q ? `?${q}` : ""}`;
      },
      providesTags: ["newsletterSubscribers"],
    }),

    deleteNewsletterSubscriber: builder.mutation({
      query: (id) => ({
        url: `/newsletter/subscribers/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["newsletterSubscribers"],
    }),

    getEnrollments: builder.query({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.user) queryParams.append("user", params.user);
        if (params?.course) queryParams.append("course", params.course);
        if (params?.page) queryParams.append("page", params.page);
        if (params?.page_size) queryParams.append("page_size", params.page_size);
        const q = queryParams.toString();
        return `/enrollments/${q ? `?${q}` : ""}`;
      },
      providesTags: ["enrollments"],
    }),

    getCertificateTemplates: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page_size) queryParams.append("page_size", params.page_size);
        if (params.page) queryParams.append("page", params.page);
        const q = queryParams.toString();
        return `/certificate-templates/${q ? `?${q}` : ""}`;
      },
      providesTags: ["certificate-templates"],
    }),
    addCertificateTemplate: builder.mutation({
      query: (body) => ({
        url: "/certificate-templates/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["certificate-templates"],
    }),
    updateCertificateTemplate: builder.mutation({
      query: ({ id, body }) => ({
        url: `/certificate-templates/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["certificate-templates"],
    }),
    deleteCertificateTemplate: builder.mutation({
      query: (id) => ({
        url: `/certificate-templates/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["certificate-templates"],
    }),
    getCertificateTemplatePreview: builder.query({
      query: (id) => ({
        url: `/certificate-templates/${id}/preview/`,
        responseHandler: (response) => response.text(),
      }),
    }),
    getCompletedStudents: builder.query({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.course) queryParams.append("course", params.course);
        // if (params?.page) queryParams.append("page", params.page);
        const q = queryParams.toString();
        return `/certificates/completed-students/${q ? `?${q}` : ""}`;
      },
      providesTags: ["completed-students"],
    }),
    // Make an issued certificate again (e.g. after fixing the student's name).
    reissueCertificate: builder.mutation({
      query: (body) => ({
        url: "/certificates/reissue/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["completed-students"],
    }),
    // Per course: finished students ready for a certificate, issued, not paid.
    // Shares the "completed-students" tag so issuing or marking a student
    // finished refreshes the counts.
    getCertificateCourseSummary: builder.query({
      query: () => "/certificates/course-summary/",
      providesTags: ["completed-students"],
    }),
    issueCertificates: builder.mutation({
      query: (body) => ({
        url: "/certificates/issue/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["completed-students"],
    }),

    // Scholarships
    getScholarships: builder.query({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append("page", params.page);
        if (params?.search) queryParams.append("search", params.search);
        if (params?.status) queryParams.append("status", params.status);
        if (params?.course) queryParams.append("course", params.course);
        const q = queryParams.toString();
        return `/scholarships/${q ? `?${q}` : ""}`;
      },
      providesTags: ["scholarships"],
    }),
    approveScholarship: builder.mutation({
      query: ({ id, body }) => ({
        url: `/scholarships/${id}/approve/`,
        method: "POST",
        body: body,
      }),
      invalidatesTags: ["scholarships"],
    }),
    rejectScholarship: builder.mutation({
      query: ({ id, body }) => ({
        url: `/scholarships/${id}/reject/`,
        method: "POST",
        body: body, // e.g. optional rejection note
      }),
      invalidatesTags: ["scholarships"],
    }),

    // Add Student Profile
    addStudentProfile: builder.mutation({
      query: (data) => ({
        url: "/student-profiles/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["students"],
    }),

    // Add Teacher Profile
    addTeacherProfile: builder.mutation({
      query: (data) => ({
        url: "/teacher-profiles/",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["teachers"],
    }),

    // Update Teacher Profile
    updateTeacherProfile: builder.mutation({
      query: ({ id, body }) => ({
        url: `/teacher-profiles/${id}/`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: ["teachers"],
    }),

    // Delete Student Profile
    deleteStudentProfile: builder.mutation({
      query: (id) => ({
        url: `/student-profiles/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["students"],
    }),

    deleteTeacherProfile: builder.mutation({
      query: (id) => ({
        url: `/teacher-profiles/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["teachers"],
    }),

    // Site Announcements (Popups)
    getSiteAnnouncements: builder.query({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append("page", params.page);
        if (params?.search) queryParams.append("search", params.search);
        const q = queryParams.toString();
        return `/announcements/site/${q ? `?${q}` : ""}`;
      },
      providesTags: ["siteAnnouncements"],
    }),
    createSiteAnnouncement: builder.mutation({
      query: (body) => ({
        url: "/announcements/site/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["siteAnnouncements"],
    }),
    updateSiteAnnouncement: builder.mutation({
      query: ({ id, body }) => ({
        url: `/announcements/site/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["siteAnnouncements"],
    }),
    deleteSiteAnnouncement: builder.mutation({
      query: (id) => ({
        url: `/announcements/site/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["siteAnnouncements"],
    }),

    // Course Announcements
    getCourseAnnouncements: builder.query({
      query: ({ course_pk, page, search }) => {
        const queryParams = new URLSearchParams();
        if (page) queryParams.append("page", page);
        if (search) queryParams.append("search", search);
        const q = queryParams.toString();
        return `/courses/${course_pk}/announcements/${q ? `?${q}` : ""}`;
      },
      providesTags: (result, error, { course_pk }) => [
        { type: "courseAnnouncements", id: course_pk },
      ],
    }),
    createCourseAnnouncement: builder.mutation({
      query: ({ course_pk, body }) => ({
        url: `/courses/${course_pk}/announcements/`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "courseAnnouncements", id: course_pk },
      ],
    }),
    deleteCourseAnnouncement: builder.mutation({
      query: ({ course_pk, id }) => ({
        url: `/courses/${course_pk}/announcements/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { course_pk }) => [
        { type: "courseAnnouncements", id: course_pk },
      ],
    }),

    // Memberships and Bundles
    // Members list for the Members tab: search, state filter, counts per state.
    getMembers: builder.query({
      query: ({ page = 1, search, state, no_payment } = {}) => {
        const params = new URLSearchParams({ page });
        if (search) params.append("search", search);
        if (state) params.append("state", state);
        if (no_payment) params.append("no_payment", "1");
        return `/membership/admin/members/?${params.toString()}`;
      },
      providesTags: ["members"],
    }),
    getMembershipPlan: builder.query({
      query: () => "/membership/plan/",
      providesTags: ["membership"],
    }),
    createMembershipPlan: builder.mutation({
      query: (body) => ({
        url: "/membership/plan/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["membership"],
    }),
    updateMembershipPlan: builder.mutation({
      query: (body) => ({
        url: "/membership/plan/",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["membership"],
    }),
    getBundles: builder.query({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append("page", params.page);
        if (params?.is_active !== undefined)
          queryParams.append("is_active", params.is_active);
        const q = queryParams.toString();
        return `/bundles/${q ? `?${q}` : ""}`;
      },
      providesTags: ["bundles"],
    }),
    getBundleDetails: builder.query({
      query: (id) => `/bundles/${id}/`,
      providesTags: ["bundles"],
    }),
    createBundle: builder.mutation({
      query: (body) => ({
        url: "/bundles/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["bundles"],
    }),
    updateBundle: builder.mutation({
      query: ({ id, body }) => ({
        url: `/bundles/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["bundles"],
    }),
    deleteBundle: builder.mutation({
      query: (id) => ({
        url: `/bundles/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["bundles"],
    }),

    // Get Teacher Profile
    getTeacherProfile: builder.query({
      query: (id) => `/teacher-profiles/${id}/`,
      providesTags: ["teacher"],
    }),
    getTeacherProfileMe: builder.query({
      query: () => "/teacher-profiles/me/",
      providesTags: ["teacher"],
    }),
    updateTeacherProfile: builder.mutation({
      query: ({ id, data, body, method = "PATCH" }) => ({
        url: `/teacher-profiles/${id}/`,
        method: method,
        body: body || data,
      }),
      invalidatesTags: ["teacher", "teachers"],
    }),

    getCourseById: builder.query({
      query: (id) => `/courses/${id}/`,
      providesTags: (result, error, id) => [{ type: "courses", id }],
    }),

    getCourseEnrollments: builder.query({
      query: ({ courseId, page = 1, pageSize = 20, search = "" } = {}) =>
        `/enrollments/?course=${courseId}&page=${page}&page_size=${pageSize}${
          search ? `&search=${encodeURIComponent(search)}` : ""
        }`,
      providesTags: ["enrollments"],
    }),

    // Admin: mark a student as finished (or not) in a course. A finished
    // enrollment shows on the Certificates page for that course.
    updateEnrollmentStatus: builder.mutation({
      query: ({ id, isCompleted }) => ({
        url: `/enrollments/${id}/`,
        method: "PATCH",
        body: { is_completed: isCompleted },
      }),
      invalidatesTags: ["enrollments", "completed-students"],
    }),

    enrollStudent: builder.mutation({
      query: ({ courseId, userId }) => ({
        url: "/enrollments/",
        method: "POST",
        body: { course_id: courseId, user_id: userId },
      }),
      invalidatesTags: ["enrollments"],
    }),

    getLessonQuizzes: builder.query({
      query: ({ courseId, moduleId, lessonId }) =>
        `/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/quizzes/`,
      providesTags: ["quizzes"],
    }),

    getLessonAssignments: builder.query({
      query: ({ courseId, moduleId, lessonId }) =>
        `/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/assignments/`,
      providesTags: ["assignments"],
    }),

    getCourseReviews: builder.query({
      query: ({ courseId, page = 1 } = {}) =>
        `/courses/${courseId}/reviews/?page=${page}`,
      providesTags: ["reviews"],
    }),

    updateCourseReview: builder.mutation({
      query: ({ courseId, reviewId, ...body }) => ({
        url: `/courses/${courseId}/reviews/${reviewId}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["reviews"],
    }),

    deleteCourseReview: builder.mutation({
      query: ({ courseId, reviewId }) => ({
        url: `/courses/${courseId}/reviews/${reviewId}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["reviews"],
    }),

    getAssignmentSubmissions: builder.query({
      query: ({
        status,
        assignment,
        courseId,
        moduleId,
        search,
        page = 1,
      } = {}) => {
        const params = new URLSearchParams({ page });
        if (status) params.append("status", status);
        if (assignment) params.append("assignment", assignment);
        if (courseId)
          params.append("assignment__lesson__module__course", courseId);
        if (moduleId) params.append("assignment__lesson__module", moduleId);
        if (search) params.append("search", search);
        return `/assignment-submissions/?${params.toString()}`;
      },
      providesTags: ["assignmentSubmissions"],
    }),

    reviewAssignmentSubmission: builder.mutation({
      query: ({ id, status, teacher_feedback, mark }) => ({
        url: `/assignment-submissions/${id}/review/`,
        method: "PATCH",
        body: { status, teacher_feedback, mark },
      }),
      invalidatesTags: ["assignmentSubmissions"],
    }),

    getSubmissionFileDownloadLink: builder.query({
      query: ({ submissionId, fileId }) =>
        `/assignment-submissions/${submissionId}/files/${fileId}/download-link/`,
    }),

    getAssignmentSubmissionHistory: builder.query({
      query: (id) => `/assignment-submissions/${id}/history/`,
      transformResponse: normalizeListResponse,
      providesTags: ["assignmentSubmissions"],
    }),

    getQuizAttempts: builder.query({
      query: ({ courseId, search, page = 1 } = {}) => {
        const params = new URLSearchParams({ page });
        if (courseId) params.append("quiz__lesson__module__course", courseId);
        if (search) params.append("search", search);
        return `/quiz-attempts/?${params.toString()}`;
      },
      transformResponse: normalizeListResponse,
      providesTags: ["quizAttempts"],
    }),

    getQuizAttemptDetails: builder.query({
      query: (id) => `/quiz-attempts/${id}/`,
      providesTags: ["quizAttempts"],
    }),

    // getConsultations: builder.query({
    //   query: () => "/consultations/",
    //   providesTags: ["consultations"],
    // }),

    getTeacherUpcomingSessions: builder.query({
      query: () => "/teacher/consultations/",
      transformResponse: normalizeListResponse,
      providesTags: ["teacherSessions"],
    }),

    getConsultationEarnings: builder.query({
      query: () => "/teacher/consultations/consultation-earnings/",
      providesTags: ["teacherSessions"],
    }),

    // Host links expire ~2h after a meeting is created, so they are fetched fresh
    // on click and never cached. Use via useOpenZoomHost().
    getLessonStartLink: builder.query({
      query: (id) => `/lessons/${id}/start-link/`,
      keepUnusedDataFor: 0,
    }),

    getSlotStartLink: builder.query({
      query: (id) => `/consultation-slots/${id}/start-link/`,
      keepUnusedDataFor: 0,
    }),

    getTeacherLiveSessions: builder.query({
      query: ({ status, page = 1, page_size = 20 } = {}) => {
        const params = new URLSearchParams({ page, page_size });
        if (status) params.append("status", status);
        return `/teacher/live-sessions/?${params.toString()}`;
      },
      transformResponse: normalizeListResponse,
      providesTags: ["teacherLiveSessions"],
    }),

    getTeacherDashboard: builder.query({
      query: () => ({
        url: "/teacher/dashboard/",
        params: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone },
      }),
      providesTags: ["dashboard"],
    }),

    getSales: builder.query({
      query: ({
        page = 1,
        search,
        type,
        payment_status,
        date_from,
        date_to,
      } = {}) => {
        const params = new URLSearchParams();
        if (page) params.append("page", page);
        if (search) params.append("search", search);
        if (type && type !== "All Types") params.append("type", type);
        if (payment_status && payment_status !== "All Status")
          params.append("payment_status", payment_status);
        if (date_from) params.append("date_from", date_from);
        if (date_to) params.append("date_to", date_to);

        return `/orders/sales/?${params.toString()}`;
      },
      providesTags: ["sales"],
    }),
    getCoupons: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page);
        if (params.search) queryParams.append("search", params.search);
        const q = queryParams.toString();
        return `/coupons/${q ? `?${q}` : ""}`;
      },
      providesTags: ["coupons"],
    }),
    getCouponProducts: builder.query({
      query: () => "/coupons/products/",
      providesTags: ["courses", "bundles", "books"],
    }),
    addCoupon: builder.mutation({
      query: (body) => ({
        url: "/coupons/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["coupons"],
    }),
    updateCoupon: builder.mutation({
      query: ({ id, body }) => ({
        url: `/coupons/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["coupons"],
    }),
    deleteCoupon: builder.mutation({
      query: (id) => ({
        url: `/coupons/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["coupons"],
    }),
    changePassword: builder.mutation({
      query: (body) => ({
        url: "/auth/users/set_password/",
        method: "POST",
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetDoorsDataQuery,
  useAddDoorMutation,
  useUpdateDoorMutation,
  useDeleteDoorMutation,
  useGetBooksDataQuery,
  useAddBookMutation,
  useAddBookGalleryImageMutation,
  useAddBookGalleryImagesMutation,
  useUpdateBookGalleryImageMutation,
  useDeleteBookGalleryImageMutation,
  useGetBookDetailsQuery,
  useUpdateBookMutation,
  useDeleteBookMutation,
  useGetBookCategoriesQuery,
  useAddBookCategoryMutation,
  useDeleteBookCategoryMutation,
  useGetBookSalesDataQuery,
  useGetBlogsDataQuery,
  useGetMyBlogsDataQuery,
  useAddBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useGetBlogDetailsQuery,
  useApproveBlogMutation,
  useRejectBlogMutation,
  useGetBlogCategoriesQuery,
  useAddBlogCategoryMutation,
  useDeleteBlogCategoryMutation,
  useGetVideosDataQuery,
  useAddVideoMutation,
  useUpdateVideoMutation,
  useDeleteVideoMutation,
  useGetVideoDetailsQuery,
  useGetVideoCategoriesQuery,
  useAddVideoCategoryMutation,
  useDeleteVideoCategoryMutation,
  useGetCoursesDataQuery,
  useGetAllCoursesUnpaginatedQuery,
  useReorderCoursesMutation,
  useGetCourseDetailsQuery,
  useGetCourseCategoriesQuery,
  useAddCourseCategoryMutation,
  useDeleteCourseCategoryMutation,
  useGetEmailTemplatesQuery,
  useGetSendgridApiQuery,
  useGetPurposesQuery,
  useAddEmailTemplateMutation,
  useUpdateEmailTemplateMutation,
  useDeleteEmailTemplateMutation,
  useGetTeacherProfilesQuery,
  useGetAllTeacherProfilesUnpaginatedQuery,
  useReorderTeachersMutation,
  useGetTeacherProfileMeQuery,
  useGetStudentProfilesQuery,
  useGetTeacherProfileQuery,
  useGetStudentProfileQuery,
  useGetSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
  useGetAdminDashboardQuery,
  useGetCourseByIdQuery,
  useGetCourseEnrollmentsQuery,
  useEnrollStudentMutation,
  useUpdateEnrollmentStatusMutation,
  useUpdateStudentNameMutation,
  useGetLessonQuizzesQuery,
  useGetLessonAssignmentsQuery,
  useGetCourseReviewsQuery,
  useUpdateCourseReviewMutation,
  useDeleteCourseReviewMutation,
  useGetAssignmentSubmissionsQuery,
  useGetAssignmentSubmissionQuery,
  useReviewAssignmentSubmissionMutation,
  useGetAssignmentSubmissionHistoryQuery,
  useLazyGetSubmissionFileDownloadLinkQuery,
  useGetConsultationsQuery,
  useGetConsultationQuery,
  useCreateConsultationMutation,
  useUpdateConsultationMutation,
  useDeleteConsultationMutation,
  useCreateConsultationRecurringMutation,
  useGetConsultationRecurringsQuery,
  useUpdateConsultationRecurringMutation,
  useDeleteConsultationRecurringMutation,
  useCreateConsultationBundleMutation,
  useUpdateConsultationBundleMutation,
  useDeleteConsultationBundleMutation,
  useGetConsultationCalendarQuery,
  useGetConsultationTimeslotsQuery,
  useGetBookedConsultationsQuery,
  useGetRescheduleOptionsQuery,
  useRescheduleConsultationPurchaseMutation,
  useCancelConsultationPurchaseMutation,
  useManualBookConsultationMutation,
  useGetTeacherUpcomingSessionsQuery,
  useGetConsultationEarningsQuery,
  useGetTeacherLiveSessionsQuery,
  useLazyGetLessonStartLinkQuery,
  useLazyGetSlotStartLinkQuery,
  useGetRescheduleRequestsQuery,
  useGetRescheduleRequestDetailsQuery,
  useAcceptRescheduleRequestMutation,
  useDeclineRescheduleRequestMutation,
  useGetEnrollmentsQuery,
  useGetScholarshipsQuery,
  useApproveScholarshipMutation,
  useRejectScholarshipMutation,
  useAddStudentProfileMutation,
  useAddTeacherProfileMutation,
  useUpdateTeacherProfileMutation,
  useDeleteStudentProfileMutation,
  useDeleteTeacherProfileMutation,
  useGetCertificateTemplatesQuery,
  useAddCertificateTemplateMutation,
  useUpdateCertificateTemplateMutation,
  useDeleteCertificateTemplateMutation,
  useGetCompletedStudentsQuery,
  useLazyGetCertificateTemplatePreviewQuery,
  useIssueCertificatesMutation,
  useGetCertificateCourseSummaryQuery,
  useReissueCertificateMutation,
  useGetMembersQuery,
  useGetMembershipPlanQuery,
  useCreateMembershipPlanMutation,
  useUpdateMembershipPlanMutation,
  useGetBundlesQuery,
  useCreateBundleMutation,
  useUpdateBundleMutation,
  useDeleteBundleMutation,
  useGetSiteAnnouncementsQuery,
  useCreateSiteAnnouncementMutation,
  useUpdateSiteAnnouncementMutation,
  useDeleteSiteAnnouncementMutation,
  useGetCourseAnnouncementsQuery,
  useCreateCourseAnnouncementMutation,
  useDeleteCourseAnnouncementMutation,
  useGetDonationsQuery,
  useGetNewsletterSubscribersQuery,
  useDeleteNewsletterSubscriberMutation,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useGetCourseModulesQuery,
  useCreateCourseModuleMutation,
  useDeleteCourseModuleMutation,
  useUpdateCourseModuleMutation,
  useReorderCourseModulesMutation,
  useGetModuleLessonsQuery,
  useGetLessonDetailsQuery,
  useCreateModuleLessonMutation,
  useUpdateModuleLessonMutation,
  useDeleteModuleLessonMutation,
  useReorderModuleLessonsMutation,
  useLazyGetVideoStatusQuery,
  useInitLessonVideoUploadMutation,
  useCreateLessonQuizMutation,
  useUpdateLessonQuizMutation,
  useCreateLessonQuizQuestionMutation,
  useUpdateLessonQuizQuestionMutation,
  useDeleteLessonQuizQuestionMutation,
  useCreateLessonAssignmentMutation,
  useUpdateLessonAssignmentMutation,
  useCreateAssignmentReferenceFileMutation,
  useDeleteAssignmentReferenceFileMutation,
  useGetLuluPackagesQuery,
  useValidateLuluInteriorMutation,
  useLazyGetLuluInteriorValidationResultQuery,
  useGetLuluCoverDimensionsMutation,
  useValidateLuluCoverMutation,
  useLazyGetLuluCoverValidationResultQuery,
  useGetDiscussionInboxQuery,
  useGetDiscussionInboxCountQuery,
  useGetCourseDiscussionsQuery,
  useGetCourseDiscussionDetailsQuery,
  useCreateCourseDiscussionMutation,
  usePatchCourseDiscussionMutation,
  usePinCourseDiscussionMutation,
  useCloseCourseDiscussionMutation,
  useDeleteCourseDiscussionMutation,
  useGetDiscussionRepliesQuery,
  useCreateDiscussionReplyMutation,
  usePatchDiscussionReplyMutation,
  useDeleteDiscussionReplyMutation,
  useGetTeacherEarningsQuery,
  useGetTeacherDashboardQuery,
  useGetQuizAttemptsQuery,
  useGetQuizAttemptDetailsQuery,
  useGetSalesQuery,
  useGetCouponsQuery,
  useGetCouponProductsQuery,
  useAddCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
  useChangePasswordMutation,
} = adminApi;
