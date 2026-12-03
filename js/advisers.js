import { supabase } from "./supabase.js";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
  tableName: "Adviser Details",
  avatarBucket: "Avatars",
};

// ==========================================
// STATE
// ==========================================

let advisers = [];

// ==========================================
// DOM ELEMENTS
// ==========================================

const cardHolder = document.getElementById("advisers-card-holder");

// ==========================================
// DATA FUNCTIONS
// ==========================================

// Fetch advisers from Supabase
async function getAdvisers() {
  const { data, error } = await supabase.from(CONFIG.tableName).select("*");

  if (error) {
    console.error("Error fetching advisers:", error);
    return [];
  }

  return data;
}

// Format Supabase data
function formatAdvisers(data) {
  return data.map((adviser) => ({
    Name: adviser.Name,
    Rank: adviser.Rank,
    Position: adviser.Position,
    Avatar: adviser.Avatar_Path,
  }));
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

// Create an individual adviser card
function createAdviserCard(adviser) {
  const card = document.createElement("div");
  card.classList.add("card");

  const avatarUrl = getAvatarUrl(adviser.Avatar);

  card.innerHTML = `
    <div class="text">
      <h3>${adviser.Name}</h3>
      <h5>${adviser.Rank}</h5>
      <p>${adviser.Position}</p>
    </div>

    <div class="img">
      <img src="${avatarUrl}" alt="" />
    </div>
  `;

  return card;
}

// Display advisers
function showAdvisers(advisers) {
  if (!cardHolder) return;

  cardHolder.innerHTML = "";

  const fragment = document.createDocumentFragment();

  advisers.forEach((adviser) => {
    const card = createAdviserCard(adviser);
    fragment.appendChild(card);
  });

  cardHolder.appendChild(fragment);
}

// ==========================================
// INITIALIZATION
// ==========================================

async function initialize() {
  const data = await getAdvisers();

  advisers = formatAdvisers(data);

  showAdvisers(advisers);
}

// Start application
initialize();
