// ! to show last courses and last users
const API_URL = "https://userdata-53ed2-default-rtdb.firebaseio.com/";

const usersDataElem = document.querySelector(".users-data");
const usersTableBody = document.querySelector(".article-container");
const coursesTableBody = document.querySelector(".table-body");
const productsData_top = document.querySelector(".products-data_top");
const productsData_bottom = document.querySelector(".products-data_bottom");
const removeModalScreen = document.querySelector(".remove-modalScreen");
const rejectDELETE = document.querySelector(".reject-DELETE");
const acceptDELETE = document.querySelector(".accept-DELETE");
const productsData = document.querySelector(".products-data");

let courseIdToRemove = null;

const showModal = (courseID) => {
  removeModalScreen.classList.remove("hidden");
  courseIdToRemove = courseID;
  console.log(courseID);
};

const hideModal = () => {
  removeModalScreen.classList.add("hidden");
};

const showLastUsers = (users) => {
  usersTableBody.innerHTML = "";
  users.forEach((user) => {
    usersTableBody.insertAdjacentHTML(
      "beforeend",
      `
        <article>
            <span class="icon-card">
                <i class="fa-solid fa-user"></i>
            </span>
            <div>
                <p class="user-name">${user.firstname}</p>
                <p class="user-email">${user.email}</p>
            </div>
        </article>
      `,
    );
  });
};

const showLastCourses = (courses, courseIdToRemove) => {
  coursesTableBody.innerHTML = "";
  courses.forEach((cours) => {
    coursesTableBody.insertAdjacentHTML(
      "beforeend",
      `<div class="tableRow">
         <p class="product-title">${cours.title}</p>
         <p class="product-price">${cours.price.toLocaleString()}</p>
         <p class="product-shortName">${cours.registersCount}</p>
         <div class="product-manage">
           <button class="remove-btn" onclick="showModal('${cours.key}')">
             <i class="fas fa-trash-alt"></i>
           </button>
         </div>
        </div>`,
    );
  });
};

const removeCourse = async () => {
  try {
    const response = await fetch(
      `${API_URL}/courses/${courseIdToRemove}.json`,
      {
        method: "DELETE",
      },
    );

    if (!response.ok) {
      console.log(courseIdToRemove);
      showToast("failed", "حذف دوره با مشکل مواجه شد");
      throw new Error("Delete failed");
    }

    await response.json();
    fetchNewData();
    showToast("success", "دوره با موفقیت حذف شد");
    hideModal();
  } catch (err) {
    console.error(err);
  }
};

const fetchNewData = async () => {
  showLoading();

  // ===== users =====
  try {
    const usersRes = await fetch(`${API_URL}/users.json`);
    const usersData = await usersRes.json();

    if (!usersData) {
      showEmptyState(".table-body", "کاربری");
    } else {
      const usersArray = Object.values(usersData);
      const lastUsers = usersArray.slice(-5);

      usersDataElem.innerHTML = usersArray.length;
      showLastUsers(lastUsers);
    }
  } catch {
    showEmptyState(".table-body", "کاربری");
    showToast("failed", "در دریافت اطلاعات کاربران مشکلی وجود دارد");
  } finally {
    hideLoading();
  }

  // ===== courses =====
  try {
    const coursesRes = await fetch(`${API_URL}/courses.json`);
    const coursesData = await coursesRes.json();

    if (!coursesData) {
      showEmptyState(".article-container", "دوره‌ای");
      return;
    }

    const coursesValuesArray = Object.values(coursesData);
    const lastCoursesValue = coursesValuesArray.slice(-5);
    const coursesKeysArray = Object.keys(coursesData);
    const lastCoursesKeys = coursesKeysArray.slice(-5);

    productsData_top.innerHTML = coursesValuesArray.length;
    productsData_bottom.innerHTML = coursesValuesArray.length;

    lastCoursesValue.forEach((course, index) => {
      course.key = lastCoursesKeys[index];
    });

    showLastCourses(lastCoursesValue, courseIdToRemove);
  } catch {
    showEmptyState(".article-container", "دوره‌ای");
    showToast("failed", "در دریافت اطلاعات دوره‌ها مشکلی وجود دارد");
  } finally {
    hideLoading();
  }
};

window.addEventListener("load", fetchNewData);
rejectDELETE.addEventListener("click", hideModal);
acceptDELETE.addEventListener("click", removeCourse);
