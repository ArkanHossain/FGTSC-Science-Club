import { supabase } from "./supabase.js";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
  visibleCards: 3,
  initialHidden: true,
  tableName: "Member Details",
  avatarBucket: "Avatars",
};

// ==========================================
// STATE
// ==========================================

let members = [];
let hidden = CONFIG.initialHidden;

// ==========================================
// DOM ELEMENTS
// ==========================================

const cardHolder = document.getElementById("community-card-holder");
const seeAll = document.getElementById("see-all");

const nameFilter = document.getElementById("fName");
const classFilter = document.getElementById("fClass");
const rankFilter = document.getElementById("fRank");
const resetFilter = document.getElementById("reset");

// ==========================================
// DATA FUNCTIONS
// ==========================================

// Fetch members from Supabase
async function getMembers() {
  const { data, error } = await supabase
    .from(CONFIG.tableName)
    .select("*")
    .order("Id", { ascending: true });

  if (error) {
    console.error("Error fetching members:", error);
    return [];
  }

  return data;
}

// Format Supabase data
function formatMembers(data) {
  return data.map((member) => ({
    Id: member.Id,
    Name: member.Name,
    Rank: member.Rank,
    Class: String(member.Class),
    Department: member.Department,
    Star: member.Star,
    Avatar: member.Avatar_Path,
  }));
}

// ==========================================
// FILTER FUNCTIONS
// ==========================================

// Populate dropdown options
function populateFilters() {
  if (!classFilter || !rankFilter) return;

  // Get unique classes
  const classes = [
    ...new Set(members.map((member) => member.Class).filter(Boolean)),
  ];

  // Get unique ranks
  const ranks = [
    ...new Set(members.map((member) => member.Rank).filter(Boolean)),
  ];

  // Populate class dropdown
  classes.sort().forEach((className) => {
    const option = document.createElement("option");

    option.value = className;
    option.textContent = className;

    classFilter.appendChild(option);
  });

  // Populate rank dropdown
  ranks.sort().forEach((rank) => {
    const option = document.createElement("option");

    option.value = rank;
    option.textContent = rank;

    rankFilter.appendChild(option);
  });
}

// Filter members
function filterMembers() {
  const searchName = nameFilter.value.toLowerCase().trim();
  const selectedClass = classFilter.value;
  const selectedRank = rankFilter.value;

  const filteredMembers = members.filter((member) => {
    const matchesName = member.Name.toLowerCase().includes(searchName);

    const matchesClass = selectedClass === "" || member.Class === selectedClass;

    const matchesRank = selectedRank === "" || member.Rank === selectedRank;

    return matchesName && matchesClass && matchesRank;
  });

  // Display filtered members
  showMembers(filteredMembers);
}

// Reset all filters
function resetFilters() {
  nameFilter.value = "";
  classFilter.value = "";
  rankFilter.value = "";

  showMembers(members);
}

// Initialize filters
function initializeFilters() {
  if (!nameFilter || !classFilter || !rankFilter || !resetFilter) {
    return;
  }

  populateFilters();

  nameFilter.addEventListener("input", filterMembers);

  classFilter.addEventListener("change", filterMembers);

  rankFilter.addEventListener("change", filterMembers);

  resetFilter.addEventListener("click", resetFilters);
}

// ==========================================
// AVATAR FUNCTIONS
// ==========================================

// Get public avatar URL
function getAvatarUrl(avatarPath) {
  const { data } = supabase.storage
    .from(CONFIG.avatarBucket)
    .getPublicUrl(avatarPath);

  return data.publicUrl;
}

// ==========================================
// CARD FUNCTIONS
// ==========================================

// Create an individual member card
function createMemberCard(member) {
  const card = document.createElement("div");
  card.classList.add("card");

  const avatarUrl = getAvatarUrl(member.Avatar);

  card.innerHTML = `
    <div class="img">
      <img src="${avatarUrl}" />
    </div>

    <div class="content">
      <div class="name">
        <h3>${member.Name}</h3>
      </div>

      <div class="text">
        <div>
          <h5>${member.Rank}</h5>
          <p>${member.Class} - ${member.Department}</p>
          <p>${member.Star}</p>
        </div>
        <br>
        <div>
          <h5 class="see-profile">See Profile</h5>
        </div>
      </div>
    </div>
  `;

  const profileButton = card.querySelector(".see-profile");

  profileButton.addEventListener("click", () => {
    window.location.href = `profile.html?id=${member.Id}`;
  });

  return card;
}

// Control initial card visibility
function hide(card, index) {
  if (hidden && index >= CONFIG.visibleCards) {
    card.classList.add("hidden");
  }
}

// Display members
function showMembers(members) {
  if (!cardHolder) return;

  cardHolder.innerHTML = "";

  const fragment = document.createDocumentFragment();

  members.forEach((member, index) => {
    const card = createMemberCard(member);

    hide(card, index);

    fragment.appendChild(card);
  });

  cardHolder.appendChild(fragment);
}

// ==========================================
// SEE ALL / SEE LESS
// ==========================================

function handleSeeAll(event) {
  event.preventDefault();

  hidden = !hidden;

  const cards = cardHolder.querySelectorAll(".card");

  cards.forEach((card, index) => {
    if (index >= CONFIG.visibleCards) {
      card.classList.toggle("hidden", hidden);
    }
  });

  const seeAllText = seeAll.querySelector("p");

  if (seeAllText) {
    seeAllText.textContent = hidden ? "See All" : "See Less";
  }
}

// Initialize See All button
function initializeSeeAll() {
  if (!seeAll || !cardHolder) return;

  seeAll.addEventListener("click", handleSeeAll);
}

// ==========================================
// INITIALIZATION
// ==========================================

async function initialize() {
  initializeSeeAll();

  const data = await getMembers();

  members = formatMembers(data);

  initializeFilters();

  showMembers(members);
}

// Start application
initialize();
