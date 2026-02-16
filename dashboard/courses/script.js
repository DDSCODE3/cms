const coursesTableBody = document.querySelector(".table-body");
const removeModalScreen = document.querySelector(".remove-modalScreen");
const rejectDELETE = document.querySelector(".reject-DELETE");
const acceptDELETE = document.querySelector(".accept-DELETE");
const productsData = document.querySelector(".products-data");

// create new course
const createCourseModal = document.querySelector(".create-course-modal");
const rejectCreateCourse = document.querySelector(".reject-create-course");
const acceptCreateCourse = document.querySelector(".accept-create-course");
const createProduct = document.querySelector("#create-product");
const newCourseTitle = document.querySelector("#product-title");
const newCoursePrice = document.querySelector("#product-price");
const newCourseStudentsCount = document.querySelector("#product-shortName");
const newProductCategory = document.querySelector(".new-product-category");

// update course
const updateCourseModal = document.querySelector(".update-course-modal");
const productNewTitle = document.querySelector(".product-new-title");
const productNewPrice = document.querySelector(".product-new-price");
const productNewCount = document.querySelector(".product-new-count");
const productNewCategory = document.querySelector(".product-new-category");
const rejectUpdateCourse = document.querySelector(".reject-update-course");
const acceptUpdateCourse = document.querySelector(".accept-update-course");

// pagination
let allCourses = [];
const coursesPerPage = 10;
let currentPage = 1;
const paginationContainer = document.querySelector(".pagination");

let courseIdToRemove = null;
let courseIdToUpdate = null;

const API_URL = "https://userdata-53ed2-default-rtdb.firebaseio.com/";

// ===== modals =====
const showRemoveCourseModal = (courseID) => {
  removeModalScreen.classList.remove("hidden");
  courseIdToRemove = courseID;
};

const hideRemoveCourseModal = () => {
  removeModalScreen.classList.add("hidden");
};

const showCreateCourseModal = () => {
  createCourseModal.classList.remove("hidden");
};

const hideCreateCourseModal = () => {
  createCourseModal.classList.add("hidden");
  clearCourseInputs();
};

const showUpdatCourseModal = (courseID) => {
  updateCourseModal.classList.remove("hidden");
  courseIdToUpdate = courseID;
  setCourseInputsValues(courseID);
};

const hideUpdatCourseModal = () => {
  updateCourseModal.classList.add("hidden");
  clearCourseInputs();
};

// ===== render =====
const showCourses = (courses) => {
  if (!courses.length) {
    showEmptyState(".table-body", "دوره ای");
    return;
  }

  coursesTableBody.innerHTML = "";

  courses.forEach((course) => {
    coursesTableBody.insertAdjacentHTML(
      "beforeend",
      `
      <div class="tableRow">
        <p class="product-title">${course.title}</p>
        <p class="product-price">${course.price.toLocaleString()}</p>
        <p class="product-category">${course.category}</p>
        <p class="product-shortName">${course.registersCount}</p>
        <div class="product-manage">
          <button class="edit-btn" onclick="showUpdatCourseModal('${course.key}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="remove-btn" onclick="showRemoveCourseModal('${course.key}')">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>
      `,
    );
  });
};

// ===== helpers =====
const buildCoursePayload = ({
  titleInput,
  priceInput,
  countInput,
  categoryInput,
  discountInput = 0,
}) => {
  const title = titleInput.value.trim();
  const price = +priceInput.value;
  const count = +countInput.value;
  const category = categoryInput.value;
  const discount = +discountInput;

  if (!title) return { error: "عنوان دوره الزامی است" };
  if (!price || price <= 0) return { error: "قیمت معتبر وارد کنید" };
  if (count < 0) return { error: "تعداد دانشجو معتبر نیست" };
  if (!category) return { error: "دسته‌بندی را انتخاب کنید" };
  if (discount < 0 || discount > 100) return { error: "تخفیف نامعتبر است" };

  return {
    data: {
      title,
      price,
      registersCount: count,
      category,
      discount,
    },
  };
};

const clearCourseInputs = () => {
  newCourseTitle.value = "";
  newCoursePrice.value = "";
  newCourseStudentsCount.value = "";
  newProductCategory.value = "";
};

const setCourseInputsValues = (courseID) => {
  const course = allCourses.find((c) => c.key === courseID);
  if (!course) return;

  productNewTitle.value = course.title;
  productNewPrice.value = course.price;
  productNewCount.value = course.registersCount;
  productNewCategory.value = course.category;
};

// ===== pagination =====
const changePageHandler = (page) => {
  currentPage = page;

  const start = (page - 1) * coursesPerPage;
  const end = start + coursesPerPage;

  showCourses(allCourses.slice(start, end));

  document.querySelectorAll(".page").forEach((btn, index) => {
    btn.classList.toggle("active", index + 1 === page);
  });
};

const generatePagination = (courses) => {
  const pagesCount = Math.ceil(courses.length / coursesPerPage);
  paginationContainer.innerHTML = "";

  for (let i = 1; i <= pagesCount; i++) {
    paginationContainer.insertAdjacentHTML(
      "beforeend",
      `
      <li class="page ${i === 1 ? "active" : ""}"
          onclick="changePageHandler(${i})">
        ${i}
      </li>
      `,
    );
  }
};

// ===== CRUD =====
const fetchNewData = () => {
  showLoading();

  fetch(`${API_URL}/courses.json`)
    .then((response) => response.json())
    .then((data) => {
      if (!data) {
        allCourses = [];
        productsData.innerHTML = 0;
        showEmptyState(".table-body", "دوره ای");
        return;
      }

      allCourses = Object.values(data);
      const CoursesKeys = Object.keys(data);

      allCourses.forEach((course, index) => {
        course.key = CoursesKeys[index];
      });

      productsData.innerHTML = allCourses.length;

      generatePagination(allCourses);

      // 👇 حفظ صفحه فعلی pagination
      const lastPage = Math.ceil(allCourses.length / coursesPerPage);
      if (currentPage > lastPage) {
        currentPage = lastPage || 1;
      }

      changePageHandler(currentPage);
    })
    .catch(() => {
      showEmptyState(".table-body", "دوره ای");
      showToast("failed", "در دریافت اطلاعات از سرور مشکلی وجود دارد");
    })
    .finally(() => {
      hideLoading();
    });
};


const createCourse = async () => {
  const { data, error } = buildCoursePayload({
    titleInput: newCourseTitle,
    priceInput: newCoursePrice,
    countInput: newCourseStudentsCount,
    categoryInput: newProductCategory,
  });

  if (error) {
    showToast("failed", error);
    return;
  }

  showLoading();
  try {
    const res = await fetch(`${API_URL}/courses.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        desc: "توضیحات فیک برای دوره ایجاد شده",
      }),
    });

    if (!res.ok) throw new Error();

    fetchNewData();
    hideCreateCourseModal();
    showToast("success", "دوره جدید با موفقیت ایجاد شد");
  } catch {
    hideCreateCourseModal();
    showToast("failed", "مشکلی در ایجاد دوره جدید وجود دارد!");
  } finally {
    hideLoading();
  }
};

const updateCourse = async () => {
  const { data, error } = buildCoursePayload({
    titleInput: productNewTitle,
    priceInput: productNewPrice,
    countInput: productNewCount,
    categoryInput: productNewCategory,
  });

  if (error) {
    showToast("failed", error);
    hideUpdatCourseModal();
    return;
  }

  showLoading();
  try {
    const res = await fetch(`${API_URL}/courses/${courseIdToUpdate}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error();

    fetchNewData();
    showToast("success", "دوره با موفقیت ویرایش شد");
    hideUpdatCourseModal();
  } catch {
    showToast("failed", "بروزرسانی با مشکل مواجه شد");
  } finally {
    hideLoading();
  }
};

const removeCourse = async () => {
  showLoading();
  try {
    const res = await fetch(`${API_URL}/courses/${courseIdToRemove}.json`, {
      method: "DELETE",
    });

    if (!res.ok) throw new Error();

    await res.json();
    showToast("success", "دوره با موفقیت حذف شد");
    fetchNewData();
    hideRemoveCourseModal();
  } catch {
    showToast("failed", "دوره حذف نشد!");
    hideRemoveCourseModal();
  } finally {
    hideLoading();
  }
};

// ===== events =====
window.addEventListener("load", fetchNewData);
rejectDELETE.addEventListener("click", hideRemoveCourseModal);
acceptDELETE.addEventListener("click", removeCourse);
createProduct.addEventListener("click", showCreateCourseModal);
rejectCreateCourse.addEventListener("click", hideCreateCourseModal);
acceptCreateCourse.addEventListener("click", createCourse);
rejectUpdateCourse.addEventListener("click", hideUpdatCourseModal);
acceptUpdateCourse.addEventListener("click", updateCourse);
