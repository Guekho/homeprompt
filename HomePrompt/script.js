/* ===== Config ===== */
const FORMSPREE_URL = "https://formspree.io/f/xkgzknob";
const SHEETDB_URL   = "https://sheetdb.io/api/v1/vv561qmn6ogxg";

/* ===== Nav & Dropdowns ===== */
function toggleMenu() {
  document.getElementById("navMenu").classList.toggle("show");
}

document.addEventListener("click", (e) => {
  const nav = document.getElementById("navMenu");
  const burger = document.querySelector(".hamburger");
  if (nav && nav.classList.contains("show")) {
    if (!nav.contains(e.target) && !burger.contains(e.target)) {
      nav.classList.remove("show");
    }
  }

  const trigger = e.target.closest(".drop-trigger");
  if (trigger && window.matchMedia("(max-width: 768px)").matches) {
    e.preventDefault();
    trigger.parentElement.classList.toggle("open");
  }
});

/* ===== Navbar scroll effect ===== */
window.addEventListener("scroll", () => {
  const nav = document.querySelector(".navbar");
  if (window.scrollY > 50) nav.classList.add("scrolled");
  else nav.classList.remove("scrolled");
});

/* ===== Modals ===== */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.style.display = "block";
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.style.display = "none";
}
window.addEventListener("click", (e) => {
  document.querySelectorAll(".modal").forEach((m) => {
    if (e.target === m) m.style.display = "none";
  });
});

/* ===== DOMContentLoaded ===== */
document.addEventListener("DOMContentLoaded", () => {
  const whatsappBtn = document.getElementById("openWhatsApp");
  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => {
      window.open(
        "https://wa.me/27600000000?text=Welcome%20to%20HomePrompt!%20Please%20tell%20us%20your%20name%20and%20whether%20you%E2%80%99re%20a%20seller%20or%20an%20estate%20agent.",
        "_blank"
      );
    });
  }

  const hero = document.querySelector(".hero");
  const hiw = document.getElementById("how");
  if (hero && hiw) {
    const peekHeight = 60;
    hiw.style.marginTop = `-${peekHeight}px`;
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  const videoBtn = document.getElementById("showVideoBtn");
  if (videoBtn) {
    videoBtn.addEventListener("click", () => {
      const videoModal = document.createElement("div");
      videoModal.className = "modal";
      videoModal.style.display = "block";
      videoModal.innerHTML = `
        <div class="modal-content">
          <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
          <h2>How HomePrompt Works</h2>
          <iframe width="100%" height="315"
            src="https://www.youtube.com/embed/YOUR_VIDEO_ID"
            title="HomePrompt Video" frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen></iframe>
        </div>
      `;
      document.body.appendChild(videoModal);
    });
  }
});

/* ===== Form handling ===== */
const form = document.getElementById("propertyForm");
const errorsBox = document.getElementById("formErrors");
const successMsg = document.getElementById("successMsg");

function validateForm() {
  if (!form) return false;
  errorsBox.textContent = "";
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const cell = document.getElementById("cell").value.trim();

  if (!name || !email || !cell) {
    errorsBox.textContent = "Please fill in your name, email, and cellphone.";
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorsBox.textContent = "Please enter a valid email address.";
    return false;
  }
  const digits = cell.replace(/\D/g, "");
  if (digits.length < 9) {
    errorsBox.textContent = "Please enter a valid cellphone number.";
    return false;
  }
  return true;
}

async function postToSheetDB(payload) {
  try {
    const res = await fetch(SHEETDB_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [payload] }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function postToFormspree(fd) {
  try {
    const res = await fetch(FORMSPREE_URL, { method: "POST", body: fd });
    return res.ok;
  } catch {
    return false;
  }
}

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    successMsg.style.display = "none";
    if (!validateForm()) return;

    const ts = new Date().toISOString();
    const payload = {
      Timestamp: ts,
      Name: document.getElementById("name").value.trim(),
      Email: document.getElementById("email").value.trim(),
      Cellphone: document.getElementById("cell").value.trim(),
      Suburb: document.getElementById("suburb").value.trim(),
      EstimatedPrice: document.getElementById("price").value || "",
    };

    const fd = new FormData(form);
    fd.append("timestamp", ts);

    const [sheetOk, fsOk] = await Promise.all([postToSheetDB(payload), postToFormspree(fd)]);

    if (sheetOk || fsOk) {
      form.reset();
      errorsBox.textContent = "";
      successMsg.style.display = "block";
      setTimeout(() => closeModal("listModal"), 2200);
    } else {
      errorsBox.textContent = "Sorry, we couldn’t submit right now. Please try again shortly.";
    }
  });
}
