const API_URL = "https://userdata-53ed2-default-rtdb.firebaseio.com/";

const usersTableBody = document.querySelector(".table-body");
const remove_userModal = document.querySelector(".remove_user-modalScreen");
const usersData = document.querySelector(".users-data");
const rejectDELETE = document.querySelector(".reject-DELETE");
const acceptDELETE = document.querySelector(".accept-DELETE");

// Create user
const createUserBtn = document.querySelector("#create-user");
const createUserModal = document.querySelector(".create-user-modalScreen");
const rejectCreateUserBtn = document.querySelector(".reject-create-user");
const acceptCreateUserBtn = document.querySelector(".accept-create-user");
const userFirstNameInput = document.querySelector("#user-firstName");
const userLastNameInput = document.querySelector("#user-lastName");
const userUsernameInput = document.querySelector("#user-username");
const userEmailInput = document.querySelector("#user-email");
const userAgeInput = document.querySelector("#user-age");
const userCityInput = document.querySelector("#user-city");

// update user data
const updeUserModal = document.querySelector(".update-user-modalScreen");
const userNewFirstName = document.querySelector(".user-new-firstName");
const userNewLastName = document.querySelector(".user-new-lastName");
const userNewUsername = document.querySelector(".user-new-username");
const userNewEmail = document.querySelector(".user-new-email");
const userNewAge = document.querySelector(".user-new-age");
const userNewCity = document.querySelector(".user-new-city");
const rejectUpdateUser = document.querySelector(".reject-update-user");
const acceptUpdateUser = document.querySelector(".accept-update-user");

// pagination
const usersPerPage = 10;
const paginationContainer = document.querySelector(".pagination");
let currentPage = 1;

let userData = [];

let userIdToRemove = null;
let userIdToUpdate = null;

// ===== modals =====
const showModal = (userId) => {
  remove_userModal.classList.remove("hidden");
  userIdToRemove = userId;
};

const hideModal = () => {
  remove_userModal.classList.add("hidden");
};

const showCreatUserModal = () => {
  createUserModal.classList.remove("hidden");
};

const hideCreatUserModal = () => {
  createUserModal.classList.add("hidden");
};

const showUserUpdateModal = (userId) => {
  userIdToUpdate = userId;
  updeUserModal.classList.remove("hidden");
  setUserInputsValues(userId);
};

const hideUserUpdateModal = () => {
  updeUserModal.classList.add("hidden");
};

// ===== render users =====
const showUsers = (users) => {
  if (!users.length) {
    showEmptyState(".table-body", "کاربری");
    return;
  }

  usersTableBody.innerHTML = "";

  users.forEach(({ firstname, lastname, username, email, age, key }) => {
    usersTableBody.insertAdjacentHTML(
      "beforeend",
      `
      <div class="tableRow">
        <p class="user-fullName">${firstname} ${lastname}</p>
        <p class="user-username">${username}</p>
        <p class="user-email">${email}</p>
        <p class="user-age">${age}</p>
        <div class="product-manage">
          <button class="edit-btn" onclick="showUserUpdateModal('${key}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="remove-btn" onclick="showModal('${key}')">
            <i class="fas fa-ban"></i>
          </button>
        </div>
      </div>
      `,
    );
  });
};

// ===== helpers =====
const buildUserPayload = ({
  firstNameInput,
  lastNameInput,
  usernameInput,
  emailInput,
  ageInput,
  cityInput,
}) => {
  const firstname = firstNameInput.value.trim();
  const lastname = lastNameInput.value.trim();
  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const age = +ageInput.value;
  const city = cityInput.value.trim();

  if (!firstname) return { error: "نام الزامی است" };
  if (!lastname) return { error: "نام خانوادگی الزامی است" };
  if (!username) return { error: "نام کاربری الزامی است" };
  if (!email) return { error: "ایمیل الزامی است" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "فرمت ایمیل معتبر نیست" };
  if (!age || age <= 0) return { error: "سن معتبر وارد کنید" };
  if (!city) return { error: "شهر را وارد کنید" };

  return {
    data: { firstname, lastname, username, email, age, city },
  };
};

const clearUserInputs = () => {
  userFirstNameInput.value = "";
  userLastNameInput.value = "";
  userUsernameInput.value = "";
  userEmailInput.value = "";
  userAgeInput.value = "";
  userCityInput.value = "";
};

const setUserInputsValues = (userId) => {
  const user = userData.find((u) => u.key === userId);
  if (!user) return;

  userNewFirstName.value = user.firstname;
  userNewLastName.value = user.lastname;
  userNewUsername.value = user.username;
  userNewEmail.value = user.email;
  userNewAge.value = user.age;
  userNewCity.value = user.city;
};

// ===== pagination =====
const changePageHandler = (page) => {
  currentPage = page;

  const start = (page - 1) * usersPerPage;
  const end = start + usersPerPage;

  showUsers(userData.slice(start, end));

  document.querySelectorAll(".page").forEach((btn, index) => {
    btn.classList.toggle("active", index + 1 === page);
  });
};

const generatePagination = (users) => {
  const pagesCount = Math.ceil(users.length / usersPerPage);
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
const fetchNewData = async () => {
  showLoading();
  try {
    const response = await fetch(`${API_URL}/users.json`);
    const data = await response.json();

    if (!data) {
      userData = [];
      usersData.innerHTML = 0;
      showEmptyState(".table-body", "کاربری");
      return;
    }

    const values = Object.values(data);
    const keys = Object.keys(data);

    values.forEach((user, index) => {
      user.key = keys[index];
    });

    userData = values;
    usersData.innerHTML = values.length;

    generatePagination(values);

    // 👇 حفظ صفحه فعلی
    const lastPage = Math.ceil(values.length / usersPerPage);
    if (currentPage > lastPage) {
      currentPage = lastPage || 1;
    }

    changePageHandler(currentPage);
  } catch {
    showEmptyState(".table-body", "کاربری");
    showToast("failed", "در دریافت اطلاعات از سرور مشکلی وجود دارد");
  } finally {
    hideLoading();
  }
};


const removeUser = async () => {
  showLoading();
  try {
    const res = await fetch(`${API_URL}/users/${userIdToRemove}.json`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error();

    await res.json();
    fetchNewData();
    showToast("success", "کاربر با موفقیت حذف شد");
    hideModal();
  } catch {
    showToast("failed", "کاربر حذف نشد !");
    hideModal();
  } finally {
    hideLoading();
  }
};

const updateUser = async () => {
  const { data, error } = buildUserPayload({
    firstNameInput: userNewFirstName,
    lastNameInput: userNewLastName,
    usernameInput: userNewUsername,
    emailInput: userNewEmail,
    ageInput: userNewAge,
    cityInput: userNewCity,
  });

  if (error) {
    hideUserUpdateModal();
    showToast("failed", error);
    return;
  }

  showLoading();
  try {
    const res = await fetch(`${API_URL}/users/${userIdToUpdate}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error();

    fetchNewData();
    showToast("success", "کاربر با موفقیت ویرایش شد");
    hideUserUpdateModal();
  } catch {
    showToast("failed", "بروزرسانی با مشکل مواجه شد");
    hideUserUpdateModal();
  } finally {
    hideLoading();
  }
};

const createUser = async () => {
  const { data, error } = buildUserPayload({
    firstNameInput: userFirstNameInput,
    lastNameInput: userLastNameInput,
    usernameInput: userUsernameInput,
    emailInput: userEmailInput,
    ageInput: userAgeInput,
    cityInput: userCityInput,
  });

  if (error) {
    hideCreatUserModal();
    showToast("failed", error);
    return;
  }

  showLoading();
  try {
    const res = await fetch(`${API_URL}/users.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error();

    fetchNewData();
    hideCreatUserModal();
    showToast("success", "کاربر جدید با موفقیت ایجاد شد");
    clearUserInputs();
  } catch {
    showToast("failed", "مشکلی در ایجاد کاربر جدید وجود داره");
  } finally {
    hideLoading();
  }
};

// ===== events =====
window.addEventListener("load", fetchNewData);
rejectDELETE.addEventListener("click", hideModal);
acceptDELETE.addEventListener("click", removeUser);
createUserBtn.addEventListener("click", showCreatUserModal);
rejectCreateUserBtn.addEventListener("click", hideCreatUserModal);
acceptCreateUserBtn.addEventListener("click", createUser);
rejectUpdateUser.addEventListener("click", hideUserUpdateModal);
acceptUpdateUser.addEventListener("click", updateUser);
