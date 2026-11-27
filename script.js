/* ==========================================================
   North Star Bakery: site JavaScript
   1. Data (arrays and objects)
   2. Storage and shared helper functions
   3. Preorder Planner feature (products.html)
   4. Preorder form validation and saved data (contact.html)
   5. Start up
   ========================================================== */

"use strict";

/* ---------- 1. Data ---------- */

// Every key this site uses in localStorage
const STORAGE_KEYS = {
  preorderList: "northStarPreorderList",
  category: "northStarCategory",
  customer: "northStarCustomer"
};

// Category filter buttons for the Preorder Planner
const categories = [
  { id: "all", label: "All Items" },
  { id: "breads", label: "Breads" },
  { id: "pastries", label: "Pastries" },
  { id: "cakes", label: "Cakes" },
  { id: "cookies", label: "Cookies" }
];

// Items customers can add to a preorder list
const products = [
  { id: "signature-loaf", name: "Signature Loaf", category: "breads", price: 9, unit: "per loaf", description: "Country sourdough with local whole wheat and rye." },
  { id: "classic-sourdough", name: "Classic Sourdough", category: "breads", price: 7, unit: "per loaf", description: "Crackly crust with a gentle, tangy crumb." },
  { id: "seeded-multigrain", name: "Seeded Multigrain Loaf", category: "breads", price: 9, unit: "per loaf", description: "Sunflower and flax seeds in every slice." },
  { id: "rosemary-olive", name: "Rosemary Olive Loaf", category: "breads", price: 10, unit: "per loaf", description: "Fragrant rosemary with savory olives." },
  { id: "dinner-rolls", name: "Dinner Rolls", category: "breads", price: 8, unit: "per half dozen", description: "Soft rolls for family dinners." },
  { id: "butter-croissant", name: "Butter Croissant", category: "pastries", price: 3.5, unit: "each", description: "Flaky layers laminated by hand over two days." },
  { id: "chocolate-croissant", name: "Chocolate Croissant", category: "pastries", price: 4.25, unit: "each", description: "Butter croissant filled with dark chocolate." },
  { id: "almond-croissant", name: "Almond Croissant", category: "pastries", price: 5, unit: "each", description: "Almond cream filling with toasted almonds." },
  { id: "fruit-danish", name: "Seasonal Fruit Danish", category: "pastries", price: 4, unit: "each", description: "Made with fruit at its seasonal peak." },
  { id: "cinnamon-rolls", name: "Cinnamon Rolls", category: "pastries", price: 24, unit: "per half dozen", description: "Topped with vanilla cream cheese icing." },
  { id: "layer-cake-6", name: "6 Inch Layer Cake", category: "cakes", price: 32, unit: "per cake", description: "Serves 6 to 8. Add your flavor in the form." },
  { id: "layer-cake-8", name: "8 Inch Layer Cake", category: "cakes", price: 48, unit: "per cake", description: "Serves 10 to 14. Add your flavor in the form." },
  { id: "quarter-sheet", name: "Quarter Sheet Cake", category: "cakes", price: 55, unit: "per cake", description: "Serves about 24 guests at an event." },
  { id: "cupcakes", name: "Cupcakes", category: "cakes", price: 32, unit: "per dozen", description: "Any layer cake flavor in cupcake form." },
  { id: "chocolate-chunk-cookies", name: "Brown Butter Chocolate Chunk Cookies", category: "cookies", price: 15, unit: "per half dozen", description: "This week's featured item." },
  { id: "cookie-platter", name: "Mixed Cookie Platter", category: "cookies", price: 44, unit: "per platter", description: "Serves about 24 guests." }
];

// Rules for the Preorder Planner
const plannerSettings = {
  maxQuantity: 24
};

// What the Preorder Planner is currently showing
const plannerState = {
  list: [],
  category: "all"
};

// Limits used by the form validation
const formSettings = {
  nameMin: 2,
  nameMax: 60,
  detailsMin: 10,
  detailsMax: 500,
  allergyMax: 300,
  cakeNoticeDays: 3,
  maxDaysAhead: 60
};

// Error messages shown next to form fields
const errorMessages = {
  nameRequired: "Please enter your full name so we know who the order is for.",
  nameLength: "Your name must be between 2 and 60 characters.",
  emailRequired: "Please enter your email address so we can confirm your request.",
  emailFormat: "Please enter a valid email address, such as name@example.com.",
  phoneFormat: "Please enter a 10 digit phone number using numbers only, or leave this field blank.",
  requestType: "Please choose a request type: preorder, custom cake, or general question.",
  dateRequired: "Please choose a pickup date for your preorder or cake order.",
  datePast: "Please choose a pickup date that is today or later.",
  dateTooFar: "Please choose a pickup date within the next 60 days.",
  dateMonday: "We are closed on Mondays. Please choose a day from Tuesday through Sunday.",
  cakeNotice: "Custom cakes need at least 3 days of notice. Please choose a later date.",
  detailsRequired: "Please list the items you would like or type your question.",
  detailsShort: "Please add a little more detail (at least 10 characters).",
  detailsLong: "Please shorten your details to 500 characters or fewer.",
  allergyLong: "Please keep allergy notes to 300 characters or fewer."
};

// Form fields that are checked, and the function that checks each one
const formFields = [
  { id: "full-name", validate: validateName },
  { id: "email", validate: validateEmail },
  { id: "phone", validate: validatePhone },
  { id: "request-type", validate: validateRequestType, isGroup: true },
  { id: "pickup-date", validate: validatePickupDate },
  { id: "item-details", validate: validateItemDetails },
  { id: "allergy-notes", validate: validateAllergyNotes }
];

// Tracks whether the user has tried to send the form yet
const formState = {
  submitAttempted: false
};


/* ---------- 2. Storage and shared helper functions ---------- */

// Reads a saved value; returns the fallback if nothing valid is saved
function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

// Saves a value as text in localStorage
function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage can be turned off in some browsers; the page still works without it
  }
}

function removeData(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    // Nothing to remove when storage is unavailable
  }
}

function formatPrice(amount) {
  return "$" + amount.toFixed(2);
}

function findProduct(productId) {
  return products.find(function (product) {
    return product.id === productId;
  });
}

// Loads the saved preorder list and keeps only entries that are still valid
function getSavedList() {
  const saved = loadData(STORAGE_KEYS.preorderList, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved
    .filter(function (entry) {
      return findProduct(entry.id) && Number.isInteger(entry.quantity) && entry.quantity > 0;
    })
    .map(function (entry) {
      return { id: entry.id, quantity: Math.min(entry.quantity, plannerSettings.maxQuantity) };
    });
}

function countItems(list) {
  return list.reduce(function (total, entry) {
    return total + entry.quantity;
  }, 0);
}

function calculateTotal(list) {
  return list.reduce(function (total, entry) {
    return total + findProduct(entry.id).price * entry.quantity;
  }, 0);
}

// Builds plain text lines such as "2 x Signature Loaf (per loaf)"
function describeList(list) {
  return list
    .map(function (entry) {
      const product = findProduct(entry.id);
      return entry.quantity + " x " + product.name + " (" + product.unit + ")";
    })
    .join("\n");
}


/* ---------- 3. Preorder Planner feature (products.html) ---------- */

function initPreorderPlanner() {
  const planner = document.getElementById("preorder-planner");
  if (!planner) {
    return;
  }

  // Restore the saved list and the last category the user chose
  plannerState.list = getSavedList();
  const savedCategory = loadData(STORAGE_KEYS.category, "all");
  const categoryExists = categories.some(function (category) {
    return category.id === savedCategory;
  });
  plannerState.category = categoryExists ? savedCategory : "all";

  renderFilterButtons();
  renderProductOptions();
  renderPreorderList();

  document.getElementById("category-filters").addEventListener("click", handleFilterClick);
  document.getElementById("product-options").addEventListener("click", handleProductClick);
  document.getElementById("preorder-list-items").addEventListener("click", handleListClick);
  document.getElementById("clear-list-button").addEventListener("click", clearPreorderList);
}

function renderFilterButtons() {
  const container = document.getElementById("category-filters");
  container.innerHTML = "";
  categories.forEach(function (category) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.dataset.category = category.id;
    button.textContent = category.label;
    container.appendChild(button);
  });
  updateFilterButtons();
}

// Marks the active category button
function updateFilterButtons() {
  document.querySelectorAll(".filter-button").forEach(function (button) {
    const isActive = button.dataset.category === plannerState.category;
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function getVisibleProducts() {
  if (plannerState.category === "all") {
    return products;
  }
  return products.filter(function (product) {
    return product.category === plannerState.category;
  });
}

function renderProductOptions() {
  const listElement = document.getElementById("product-options");
  const visibleProducts = getVisibleProducts();
  listElement.innerHTML = "";

  visibleProducts.forEach(function (product) {
    listElement.appendChild(createProductCard(product));
  });

  const activeCategory = categories.find(function (category) {
    return category.id === plannerState.category;
  });
  const itemWord = visibleProducts.length === 1 ? "item" : "items";
  document.getElementById("product-count").textContent =
    "Showing " + visibleProducts.length + " " + itemWord + " in " + activeCategory.label + ".";
}

function createProductCard(product) {
  const item = document.createElement("li");
  item.className = "product-option";
  item.innerHTML =
    "<h4>" + product.name + "</h4>" +
    "<p>" + product.description + "</p>" +
    '<p class="option-price">' + formatPrice(product.price) + " " + product.unit + "</p>" +
    '<button type="button" class="add-button" data-id="' + product.id + '" aria-label="Add ' + product.name + ' to my preorder list">Add to List</button>' +
    '<p class="in-list" data-in-list="' + product.id + '"></p>';
  updateInListLabel(item.querySelector(".in-list"));
  return item;
}

function getQuantity(productId) {
  const entry = plannerState.list.find(function (listEntry) {
    return listEntry.id === productId;
  });
  return entry ? entry.quantity : 0;
}

// Shows "2 in your list" under a product card
function updateInListLabel(labelElement) {
  const quantity = getQuantity(labelElement.dataset.inList);
  labelElement.textContent = quantity > 0 ? quantity + " in your list" : "";
}

function refreshInListLabels() {
  document.querySelectorAll("[data-in-list]").forEach(updateInListLabel);
}

function handleFilterClick(event) {
  const button = event.target.closest("button[data-category]");
  if (!button) {
    return;
  }
  plannerState.category = button.dataset.category;
  saveData(STORAGE_KEYS.category, plannerState.category);
  updateFilterButtons();
  renderProductOptions();
}

function handleProductClick(event) {
  const button = event.target.closest("button.add-button");
  if (button) {
    addToList(button.dataset.id);
  }
}

function handleListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  const productId = button.dataset.id;
  const action = button.dataset.action;

  if (action === "increase") {
    addToList(productId);
  } else if (action === "decrease") {
    changeQuantity(productId, -1);
  } else if (action === "remove") {
    removeFromList(productId);
  }

  // Keep keyboard focus on the same control after the list is redrawn
  const sameButton = document.querySelector('button[data-action="' + action + '"][data-id="' + productId + '"]');
  if (sameButton) {
    sameButton.focus();
  } else {
    document.getElementById("list-heading").focus();
  }
}

function addToList(productId) {
  const product = findProduct(productId);
  const entry = plannerState.list.find(function (listEntry) {
    return listEntry.id === productId;
  });

  if (entry && entry.quantity >= plannerSettings.maxQuantity) {
    announce("You can preorder up to " + plannerSettings.maxQuantity + " of each item online. Please call us for larger orders.");
    return;
  }

  if (entry) {
    entry.quantity += 1;
  } else {
    plannerState.list.push({ id: productId, quantity: 1 });
  }
  updateList();
  announce(product.name + " added. Your list now has " + describeCount(countItems(plannerState.list)) + ".");
}

function changeQuantity(productId, amount) {
  const entry = plannerState.list.find(function (listEntry) {
    return listEntry.id === productId;
  });
  if (!entry) {
    return;
  }
  entry.quantity += amount;
  if (entry.quantity < 1) {
    removeFromList(productId);
    return;
  }
  updateList();
  announce(findProduct(productId).name + " quantity is now " + entry.quantity + ".");
}

function removeFromList(productId) {
  plannerState.list = plannerState.list.filter(function (entry) {
    return entry.id !== productId;
  });
  updateList();
  announce(findProduct(productId).name + " removed from your list.");
}

function clearPreorderList() {
  plannerState.list = [];
  updateList();
  announce("Your preorder list is now empty.");
  document.getElementById("list-heading").focus();
}

// Saves the list, then redraws everything that depends on it
function updateList() {
  if (plannerState.list.length > 0) {
    saveData(STORAGE_KEYS.preorderList, plannerState.list);
  } else {
    removeData(STORAGE_KEYS.preorderList);
  }
  renderPreorderList();
  refreshInListLabels();
}

function renderPreorderList() {
  const container = document.getElementById("preorder-list-items");
  const hasItems = plannerState.list.length > 0;
  container.innerHTML = "";

  if (hasItems) {
    const listElement = document.createElement("ul");
    listElement.className = "list-items";
    plannerState.list.forEach(function (entry) {
      listElement.appendChild(createListRow(entry));
    });
    container.appendChild(listElement);
  } else {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-list";
    emptyMessage.textContent = "Your list is empty. Choose Add to List on any item to start planning your preorder.";
    container.appendChild(emptyMessage);
  }

  const itemCount = countItems(plannerState.list);
  const totalText = formatPrice(calculateTotal(plannerState.list));
  document.getElementById("list-count").textContent = itemCount;
  document.getElementById("preorder-total").textContent = totalText;
  document.getElementById("send-list-link").hidden = !hasItems;
  document.getElementById("clear-list-button").hidden = !hasItems;

  // On small screens a bar stays at the bottom so the list is one tap away
  const jumpLink = document.getElementById("list-jump");
  jumpLink.hidden = !hasItems;
  jumpLink.textContent = "View My List: " + describeCount(itemCount) + ", " + totalText;
}

// Returns "1 item" or "3 items"
function describeCount(count) {
  return count + (count === 1 ? " item" : " items");
}

function createListRow(entry) {
  const product = findProduct(entry.id);
  const row = document.createElement("li");
  row.className = "list-row";
  row.innerHTML =
    '<span class="list-name">' + product.name + "</span>" +
    '<span class="quantity-controls">' +
      '<button type="button" class="quantity-button" data-action="decrease" data-id="' + entry.id + '" aria-label="Decrease ' + product.name + ' quantity">&minus;</button>' +
      '<span class="quantity" aria-label="Quantity">' + entry.quantity + "</span>" +
      '<button type="button" class="quantity-button" data-action="increase" data-id="' + entry.id + '" aria-label="Increase ' + product.name + ' quantity">+</button>' +
    "</span>" +
    '<span class="line-total">' + formatPrice(product.price * entry.quantity) + "</span>" +
    '<button type="button" class="remove-button" data-action="remove" data-id="' + entry.id + '" aria-label="Remove ' + product.name + ' from my list">Remove</button>';
  return row;
}

// Shows a short status message that screen readers also announce
function announce(message) {
  const status = document.getElementById("list-status");
  if (status) {
    status.textContent = message;
  }
}


/* ---------- 4. Preorder form validation and saved data (contact.html) ---------- */

function initPreorderForm() {
  const form = document.getElementById("preorder-form");
  if (!form) {
    return;
  }

  // JavaScript now shows its own messages, so turn off the browser's popups
  form.noValidate = true;

  createErrorElements();
  setPickupDateLimits();
  prefillCustomerDetails();
  loadSavedPreorderList();
  updateCharacterCount();

  form.addEventListener("submit", handleFormSubmit);
  form.addEventListener("input", handleFieldInput);
  form.addEventListener("change", handleFieldChange);
  form.addEventListener("focusout", handleFieldBlur);
}

// Adds an empty error message element right after each checked field
function createErrorElements() {
  formFields.forEach(function (field) {
    const element = document.getElementById(field.id);
    const errorElement = document.createElement("p");
    errorElement.className = "error-message";
    errorElement.id = field.id + "-error";
    errorElement.hidden = true;
    element.insertAdjacentElement("afterend", errorElement);

    getInputs(field).forEach(function (input) {
      const describedBy = input.getAttribute("aria-describedby");
      input.setAttribute("aria-describedby", (describedBy ? describedBy + " " : "") + errorElement.id);
    });
  });

  const details = document.getElementById("item-details");
  const counter = document.createElement("p");
  counter.className = "char-count";
  counter.id = "item-details-count";
  details.insertAdjacentElement("afterend", counter);
  details.setAttribute("aria-describedby", details.getAttribute("aria-describedby") + " " + counter.id);
}

// Returns the input elements for a field (the radio buttons for a group)
function getInputs(field) {
  const element = document.getElementById(field.id);
  return field.isGroup ? Array.from(element.querySelectorAll("input")) : [element];
}

function findField(elementId) {
  return formFields.find(function (field) {
    return field.id === elementId;
  });
}

function getValue(elementId) {
  return document.getElementById(elementId).value.trim();
}

function getRequestType() {
  const checked = document.querySelector('input[name="request_type"]:checked');
  return checked ? checked.value : "";
}

/* Each validate function returns an error message, or "" when the value is fine */

function validateName() {
  const name = getValue("full-name");
  if (name === "") {
    return errorMessages.nameRequired;
  }
  if (name.length < formSettings.nameMin || name.length > formSettings.nameMax) {
    return errorMessages.nameLength;
  }
  return "";
}

function validateEmail() {
  const email = getValue("email");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (email === "") {
    return errorMessages.emailRequired;
  }
  if (!emailPattern.test(email)) {
    return errorMessages.emailFormat;
  }
  return "";
}

function validatePhone() {
  const phone = getValue("phone");
  if (phone !== "" && !/^[0-9]{10}$/.test(phone)) {
    return errorMessages.phoneFormat;
  }
  return "";
}

function validateRequestType() {
  return getRequestType() === "" ? errorMessages.requestType : "";
}

function validatePickupDate() {
  const value = getValue("pickup-date");
  const requestType = getRequestType();
  const needsDate = requestType === "preorder" || requestType === "custom_cake";

  if (value === "") {
    return needsDate ? errorMessages.dateRequired : "";
  }

  const pickupDate = parseDate(value);
  const today = startOfToday();
  const daysAhead = Math.round((pickupDate - today) / 86400000);

  if (daysAhead < 0) {
    return errorMessages.datePast;
  }
  if (daysAhead > formSettings.maxDaysAhead) {
    return errorMessages.dateTooFar;
  }
  if (pickupDate.getDay() === 1) {
    return errorMessages.dateMonday;
  }
  if (requestType === "custom_cake" && daysAhead < formSettings.cakeNoticeDays) {
    return errorMessages.cakeNotice;
  }
  return "";
}

function validateItemDetails() {
  const details = getValue("item-details");
  if (details === "") {
    return errorMessages.detailsRequired;
  }
  if (details.length < formSettings.detailsMin) {
    return errorMessages.detailsShort;
  }
  if (details.length > formSettings.detailsMax) {
    return errorMessages.detailsLong;
  }
  return "";
}

function validateAllergyNotes() {
  return getValue("allergy-notes").length > formSettings.allergyMax ? errorMessages.allergyLong : "";
}

// Turns "2026-12-05" into a local date at midnight
function parseDate(value) {
  const parts = value.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// Formats a date as the "YYYY-MM-DD" text that date inputs use
function toInputDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function setPickupDateLimits() {
  const dateInput = document.getElementById("pickup-date");
  const lastDay = startOfToday();
  lastDay.setDate(lastDay.getDate() + formSettings.maxDaysAhead);
  dateInput.min = toInputDate(startOfToday());
  dateInput.max = toInputDate(lastDay);
}

// Runs one field's check and shows or clears its message
function validateField(field) {
  const message = field.validate();
  const errorElement = document.getElementById(field.id + "-error");
  const isValid = message === "";

  errorElement.textContent = message;
  errorElement.hidden = isValid;
  document.getElementById(field.id).classList.toggle("is-invalid", !isValid);
  getInputs(field).forEach(function (input) {
    input.setAttribute("aria-invalid", String(!isValid));
  });
  return isValid;
}

// Checks every field and returns the ones that are invalid
function validateForm() {
  return formFields.filter(function (field) {
    return !validateField(field);
  });
}

function handleFormSubmit(event) {
  event.preventDefault();
  formState.submitAttempted = true;
  document.getElementById("form-status").hidden = true;

  const invalidFields = validateForm();
  const summary = document.getElementById("error-summary");

  if (invalidFields.length > 0) {
    const fieldWord = invalidFields.length === 1 ? "field needs" : "fields need";
    summary.textContent = invalidFields.length + " " + fieldWord + " your attention. Please review the messages below each highlighted field.";
    summary.hidden = false;
    getInputs(invalidFields[0])[0].focus();
    return;
  }

  summary.hidden = true;
  completeSubmission();
}

// The site has no server yet, so a valid request shows a confirmation on the page
function completeSubmission() {
  const name = getValue("full-name");
  const requestLabels = {
    preorder: "preorder",
    custom_cake: "custom cake request",
    general_question: "question"
  };
  const requestLabel = requestLabels[getRequestType()];

  saveData(STORAGE_KEYS.customer, { name: name, email: getValue("email") });
  removeData(STORAGE_KEYS.preorderList);

  const status = document.getElementById("form-status");
  status.textContent = "Thank you, " + name.split(" ")[0] + "! Your " + requestLabel +
    " has been received. Our team will reply to " + getValue("email") + " within one business day.";
  status.hidden = false;

  document.getElementById("preorder-form").reset();
  document.getElementById("saved-list-summary").hidden = true;
  formState.submitAttempted = false;
  formFields.forEach(clearFieldError);
  prefillCustomerDetails();
  updateCharacterCount();
  status.focus();
}

// Clears any leftover error styling after the form is reset
function clearFieldError(field) {
  document.getElementById(field.id + "-error").hidden = true;
  document.getElementById(field.id).classList.remove("is-invalid");
  getInputs(field).forEach(function (input) {
    input.removeAttribute("aria-invalid");
  });
}

// While typing: recheck a field that already shows an error, so the message clears as soon as it is fixed
function handleFieldInput(event) {
  if (event.target.id === "item-details") {
    updateCharacterCount();
  }
  const field = findField(event.target.id);
  if (field && (formState.submitAttempted || event.target.getAttribute("aria-invalid") === "true")) {
    validateField(field);
  }
}

// Radio buttons and the date change the rules for each other, so recheck both
function handleFieldChange(event) {
  if (event.target.name === "request_type") {
    validateField(findField("request-type"));
    if (formState.submitAttempted || getValue("pickup-date") !== "") {
      validateField(findField("pickup-date"));
    }
  }
}

// When leaving a field the user filled in, check it right away
function handleFieldBlur(event) {
  const field = findField(event.target.id);
  if (field && event.target.value.trim() !== "") {
    validateField(field);
  }
}

function updateCharacterCount() {
  const counter = document.getElementById("item-details-count");
  const length = document.getElementById("item-details").value.length;
  counter.textContent = length + " of " + formSettings.detailsMax + " characters used";
}

// Fills in the name and email saved from the last successful request
function prefillCustomerDetails() {
  const customer = loadData(STORAGE_KEYS.customer, null);
  const welcome = document.getElementById("welcome-back");
  if (!customer || !customer.name) {
    welcome.hidden = true;
    return;
  }

  const nameInput = document.getElementById("full-name");
  const emailInput = document.getElementById("email");
  if (nameInput.value === "") {
    nameInput.value = customer.name;
  }
  if (emailInput.value === "" && customer.email) {
    emailInput.value = customer.email;
  }

  welcome.textContent = "Welcome back, " + customer.name.split(" ")[0] +
    "! We filled in your name and email from your last request. You can change them below.";
  welcome.hidden = false;
}

// Shows the list saved on the Products page and copies it into the form
function loadSavedPreorderList() {
  const list = getSavedList();
  const box = document.getElementById("saved-list-summary");
  if (list.length === 0) {
    box.hidden = true;
    return;
  }

  const itemsList = document.getElementById("saved-list-items");
  itemsList.innerHTML = "";
  list.forEach(function (entry) {
    const product = findProduct(entry.id);
    const row = document.createElement("li");
    row.textContent = entry.quantity + " x " + product.name + " (" + formatPrice(product.price * entry.quantity) + ")";
    itemsList.appendChild(row);
  });
  document.getElementById("saved-list-total").textContent = formatPrice(calculateTotal(list));
  box.hidden = false;

  const details = document.getElementById("item-details");
  if (details.value.trim() === "") {
    details.value = describeList(list);
  }
  if (getRequestType() === "") {
    document.getElementById("type-preorder").checked = true;
  }

  document.getElementById("clear-saved-list").addEventListener("click", clearSavedList);
}

function clearSavedList() {
  const details = document.getElementById("item-details");
  if (details.value === describeList(getSavedList())) {
    details.value = "";
    updateCharacterCount();
  }
  removeData(STORAGE_KEYS.preorderList);
  document.getElementById("saved-list-summary").hidden = true;
  details.focus();
}


/* ---------- 5. Start up ---------- */

document.addEventListener("DOMContentLoaded", function () {
  initPreorderPlanner();
  initPreorderForm();
});
