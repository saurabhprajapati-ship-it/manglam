const STORAGE_KEY = "manglam_edits_v1";
const THEME_KEY = "smartClassTheme";

const themes = [
  { id: "royal", name: "Royal Blue" },
  { id: "black", name: "Pure Black" },
  { id: "green", name: "Disha Green" },
  { id: "cyber", name: "Cyber Dark" },
  { id: "gold", name: "Warm Gold" }
];

const vocabDictionary = {
  "हिरण्मयेन": "सोने जैसे चमकीले",
  "पात्रेण": "पात्र से / आवरण से",
  "सत्यस्यापिहितं": "सत्य का ढका हुआ",
  "सत्यस्य": "सत्य का",
  "अपिहितं": "ढका हुआ",
  "मुखम्": "द्वार / मुख",
  "तत्त्वं": "वह / उस",
  "पूषन्नपावृणु": "हे सूर्य! हटा दें",
  "पूषन्": "हे सूर्यदेव!",
  "अपावृणु": "हटा दें / खोल दें",
  "सत्यधर्माय": "सत्य-धर्म का आचरण करने वाले के लिए",
  "दृष्टये": "दर्शन के लिए / प्राप्ति के लिए",
  "अणोरणीयान्": "अणु से भी छोटा / सूक्ष्म से सूक्ष्म",
  "महतो": "महान से भी",
  "महीयान्": "महान / विशाल",
  "आत्मास्य": "इस जीव की आत्मा",
  "जन्तोर्निहितो": "जीव के हृदय रूपी गुफा में स्थित",
  "गुहायाम्": "गुफा में",
  "तमक्रतुः": "उसे कामना रहित पुरुष",
  "पश्यति": "देखता है",
  "वीतशोको": "शोक रहित होकर",
  "धातुप्रसादान्महिमानमात्मनः": "परमात्मा की कृपा से आत्मा की महिमा को",
  "सत्यमेव": "सत्य की ही",
  "जयते": "विजय होती है",
  "नानृतं": "असत्य की नहीं",
  "सत्येन": "सत्य के द्वारा ही",
  "पन्था": "मार्ग",
  "विततो": "विस्तार पाता है / प्रशस्त होता है",
  "देवयानः": "देवताओं का",
  "येनाक्रमन्त्यृषयो": "जिसके द्वारा ऋषिगण गमन करते हैं",
  "ह्याप्तकामा": "कामनाओं से रहित होकर",
  "यत्र": "जहाँ",
  "परं": "परम / सबसे बड़ा",
  "निधानम्": "खजाना / स्थान",
  "यथा": "जिस प्रकार",
  "नद्यः": "बहती हुई नदियाँ",
  "स्यन्दमानाः": "प्रवाहित होती हुई",
  "समुद्रे": "समुद्र में",
  "अस्तं": "विलीन / अदृश्य",
  "गच्छन्ति": "हो जाती हैं",
  "नामरूपे": "नाम और रूप को",
  "विहाय": "छोड़कर",
  "तथा": "उसी प्रकार",
  "विद्वान्": "ज्ञानी पुरुष",
  "नामरूपाद्": "नाम और रूप से",
  "विमुक्तः": "मुक्त होकर",
  "परात्परं": "श्रेष्ठ से भी श्रेष्ठ",
  "पुरुषमुपैति": "पुरुष (परमात्मा) को प्राप्त करता है",
  "दिव्यम्": "दिव्य",
  "वेदाहमेतं": "मैं जानता हूँ",
  "महान्तम्": "महान",
  "आदित्यवर्णं": "सूर्य के समान प्रकाशमान",
  "तमसः": "अंधकार के",
  "परस्तात्": "परे / दूसरी ओर",
  "तमेव": "उसी को",
  "विदित्वा": "जानकर",
  "अति": "पार कर जाता है",
  "मृत्युमेति": "मृत्यु को",
  "नान्यः": "कोई दूसरा नहीं",
  "विद्यते": "है",
  "तोय": "पानी (नदी का)",
  "अयन": "मार्ग (मोक्ष)"
};

const state = {
  slides: [],
  index: 0,
  panel: null,
  saveTimer: null,
  theme: localStorage.getItem(THEME_KEY) || "royal",
  
  // Quiz states
  flatMCQs: []
};

const els = {
  content: document.getElementById("slideContent"),
  slideMeter: document.getElementById("footerMeter"), // Footer slide meter
  progress: document.getElementById("progressFill"),
  prev: document.getElementById("prevBtn"),
  next: document.getElementById("nextBtn"),
  fullscreen: document.getElementById("fullscreenBtn"),
  panel: document.getElementById("sidePanel"),
  panelTitle: document.getElementById("panelTitle"),
  panelEyebrow: document.getElementById("panelEyebrow"),
  panelBody: document.getElementById("panelBody"),
  closePanel: document.getElementById("closePanel"),
  railButtons: document.querySelectorAll(".rail-button[data-panel]")
};

document.body.dataset.theme = themes.some((theme) => theme.id === state.theme) ? state.theme : "royal";
updateSmartScale();

async function loadSlides() {
  try {
    const response = await fetch("slides.json", { cache: "no-store" });
    if (!response.ok) throw new Error("slides.json not found");
    state.slides = await response.json();
    
    // Initialize questions list
    initializeFlatMCQs();
    applySavedEdits();
    loadQuestionStates();
    
    renderSlide();
  } catch (error) {
    els.content.innerHTML = "<p class=\"teaching-line\">Presentation को local server से खोलें ताकि slides.json load हो सके।</p>";
  }
}

function initializeFlatMCQs() {
  state.flatMCQs = [];
  state.slides.forEach((slide, slideIdx) => {
    if (slide.isCover) return;
    if (slide.mcqs && slide.mcqs.length) {
      slide.mcqs.forEach((mcq, mcqIdx) => {
        state.flatMCQs.push({
          slideIndex: slideIdx,
          mcqIndex: mcqIdx,
          mcq: mcq,
          id: state.flatMCQs.length + 1,
          status: "unanswered"
        });
      });
    }
  });
}

function saveQuestionStates() {
  // No-op to match karnsdanvirta behaviour (no persistence of MCQs to localStorage)
}

function loadQuestionStates() {
  // No-op to match karnsdanvirta behaviour (no persistence of MCQs to localStorage)
}

function applySavedEdits() {
  const edits = readStoredEdits();
  state.slides.forEach((slide) => {
    const editedContent = edits[String(slide.id)];
    if (editedContent) {
      slide.content = editedContent;
    }
  });
}

function readStoredEdits() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function persistSlideContent(slide) {
  const edits = readStoredEdits();
  edits[String(slide.id)] = slide.content;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(edits));
}

function renderSlide() {
  if (state.slides.length === 0) return;
  const slide = currentSlide();
  renderSlideContentOnly(slide);

  const total = state.slides.length;
  // Footer Meter shows e.g., "1/8"
  if (els.slideMeter) {
    els.slideMeter.textContent = `${state.index + 1}/${total}`;
    els.slideMeter.setAttribute("aria-label", `Slide ${state.index + 1} of ${total}`);
  }
  els.progress.style.width = `${((state.index + 1) / total) * 100}%`;
  els.prev.disabled = state.index === 0;
  els.next.disabled = state.index === total - 1;

  if (state.panel) renderPanel(state.panel);
}

function currentSlide() {
  return state.slides[state.index];
}

function renderSlideContentOnly(slide) {
  let html = "";
  
  // Render Cover Slide if isCover is true
  if (slide.isCover) {
    const totalMCQs = state.flatMCQs.length;
    html = `
      <div class="cover-slide-container" style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; text-align: center; padding: clamp(20px, calc(30px * var(--smart-scale)), 50px); max-width: 900px; margin: 0 auto; gap: clamp(16px, calc(24px * var(--smart-scale)), 36px);">
        <header class="cover-header" style="animation: fadeInUp 0.6s ease;">
          <h1 class="cover-title" style="font-size: clamp(32px, calc(48px * var(--smart-scale)), 64px); font-weight: 900; margin: 0; background: linear-gradient(135deg, #fff, var(--accent-2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; line-height: 1.15;">
            ${slide.title}
          </h1>
        </header>
        
        <div class="cover-author-card" style="animation: fadeInUp 0.8s ease; display: flex; flex-direction: column; gap: 4px; padding: 12px 24px; border-radius: 12px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(var(--accent-2-rgb), 0.2);">
          <span style="font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: var(--accent-2); font-weight: 800;">${slide.authorSubtitle}</span>
          <h3 style="font-size: clamp(20px, calc(26px * var(--smart-scale)), 36px); font-weight: 800; margin: 0; color: #fff;">${slide.author}</h3>
        </div>
        
        <div class="cover-desc-box" style="animation: fadeInUp 1s ease; border-left: 4px solid var(--accent); padding: 8px 18px; text-align: left; background: rgba(var(--accent-rgb), 0.04); border-radius: 0 12px 12px 0; width: 100%;">
          <p style="font-size: clamp(16px, calc(19px * var(--smart-scale)), 24px); line-height: 1.6; margin: 0; color: var(--muted);">${slide.description}</p>
        </div>
        
        <div class="cover-overview-box" style="animation: fadeInUp 1.1s ease; display: flex; align-items: flex-start; gap: 12px; padding: 16px 20px; border-radius: 12px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); text-align: left; width: 100%;">
          <span style="font-size: 28px; line-height: 1;">📖</span>
          <p style="font-size: clamp(16px, calc(18px * var(--smart-scale)), 22px); line-height: 1.55; margin: 0; color: var(--ink);">${slide.introText}</p>
        </div>
        
        <button class="pulsing-gradient-btn" style="animation: fadeInUp 1.2s ease; margin-top: 10px; cursor: pointer; border: none; outline: none; border-radius: 30px; font-weight: 900; color: #fff; padding: 14px 44px; font-size: clamp(18px, calc(22px * var(--smart-scale)), 28px); transition: all 0.3s ease; box-shadow: 0 10px 30px rgba(var(--accent-rgb), 0.3); background: linear-gradient(135deg, var(--accent), var(--accent-2));" onclick="goToSlide(1)">
          पाठ शुरू करें
        </button>
      </div>
    `;
    els.content.innerHTML = html;
    
    // Trigger animations
    const newContent = els.content.cloneNode(true);
    els.content.parentNode.replaceChild(newContent, els.content);
    els.content = newContent;
    return;
  }

  // Build normal text layout
  let textHtml = "";
  if (slide.title) {
    textHtml += `<h2 class="slide-title">${slide.title}</h2>`;
  }
  
  if (Array.isArray(slide.content)) {
    slide.content.forEach((line) => {
      const cleanLine = line.trim();
      if (!cleanLine) return;
      
      const isPoetrySlide = Array.isArray(slide.content) && slide.content.some(l => {
        const cl = l.trim();
        return cl.includes("॥") || (cl.includes("।") && cl.length < 60);
      });
      
      const isShloka = cleanLine.includes("॥") || 
                       (cleanLine.includes("।") && cleanLine.length < 75) ||
                       (isPoetrySlide && cleanLine.length < 80);
      
      // Process text to insert vocabulary tooltips
      const processedLine = wrapVocabularyWords(cleanLine);
      
      if (isShloka) {
        textHtml += `<p class="teaching-line shloka-line" style="text-align: center; font-weight: 800; color: var(--accent-2); margin-bottom: clamp(12px, calc(16px * var(--smart-scale)), 22px); display: block; width: 100%;">${processedLine}</p>`;
      } else {
        textHtml += `<p class="teaching-line">${processedLine}</p>`;
      }
    });
  } else if (typeof slide.content === "string") {
    textHtml += wrapVocabularyWords(slide.content);
  }

  // Combine into split view if image exists
  if (slide.image) {
    let imagesHtml = "";
    let imgCount = 1;

    // Helper to generate labels for a specific image index
    const getLabelsHtml = (imgIdx) => {
      if (!slide.labels || !Array.isArray(slide.labels)) return "";
      return slide.labels
        .filter(lbl => lbl.imgIndex === imgIdx)
        .map(lbl => `<span class="image-label" style="left: ${lbl.x}%; top: ${lbl.y}%;">${lbl.text}</span>`)
        .join("");
    };

    if (Array.isArray(slide.image)) {
      imgCount = slide.image.length;
      imagesHtml = slide.image.map((src, idx) => {
        const labelsHtml = getLabelsHtml(idx);
        return `
          <div class="image-wrapper">
            <img src="${src}" alt="${slide.title || 'Slide Visual'}">
            ${labelsHtml}
          </div>
        `;
      }).join("");
    } else {
      const labelsHtml = getLabelsHtml(0);
      imagesHtml = `
        <div class="image-wrapper">
          <img src="${slide.image}" alt="${slide.title || 'Slide Visual'}">
          ${labelsHtml}
        </div>
      `;
    }

    html = `
      <div class="split-board-container">
        <div class="board-text-side">
          ${textHtml}
        </div>
        <div class="board-image-side" style="--image-count: ${imgCount};">
          ${imagesHtml}
        </div>
      </div>
    `;
  } else {
    html = textHtml;
  }
  
  els.content.innerHTML = html;
  
  const newContent = els.content.cloneNode(true);
  els.content.parentNode.replaceChild(newContent, els.content);
  els.content = newContent;
}

function wrapVocabularyWords(line) {
  // If line contains brackets (like intro rules) or is HTML tags, don't parse it
  if (line.startsWith("[") && line.endsWith("]")) {
    return line;
  }
  
  // Split words by whitespace, keeping track of punctuation
  const words = line.split(/(\s+)/);
  return words.map(part => {
    // If it's whitespace, return as is
    if (/^\s+$/.test(part)) return part;
    
    // Extract core word and punctuation
    const match = part.match(/^([।॥\s,.;!?()\-“”]*)(.*?)([।॥\s,.;!?()\-“”]*)$/);
    if (!match) return part;
    
    const prefix = match[1];
    const coreWord = match[2];
    const suffix = match[3];
    
    if (!coreWord) return part;
    
    // Check in dictionary
    if (vocabDictionary[coreWord]) {
      return `${prefix}<span class="vocab-word" data-vocab="${vocabDictionary[coreWord]}">${coreWord}</span>${suffix}`;
    }
    
    // Fallback substring checks for slightly inflected words
    const foundKey = Object.keys(vocabDictionary).find(key => coreWord.includes(key) && key.length > 3);
    if (foundKey) {
      const parts = coreWord.split(foundKey);
      return `${prefix}${parts[0]}<span class="vocab-word" data-vocab="${vocabDictionary[foundKey]}">${foundKey}</span>${parts[1]}${suffix}`;
    }
    
    return part;
  }).join("");
}

function openPanel(type) {
  state.panel = type;
  renderPanel(type);
  els.panel.classList.add("open");
  els.panel.setAttribute("aria-hidden", "false");
  els.railButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.panel === type);
  });
}

function closePanel() {
  state.panel = null;
  els.panel.classList.remove("open");
  els.panel.setAttribute("aria-hidden", "true");
  els.railButtons.forEach((button) => button.classList.remove("active"));
}

function renderPanel(type) {
  const slide = currentSlide();
  const labels = {
    index: "Index",
    summary: "Summary",
    mcqs: "Quiz",
    subjectives: "Subjective",
    themes: "Theme Switcher",
    edit: "Edit Slide Text"
  };

  els.panelEyebrow.textContent = (type === "themes") ? "Configuration" : `Slide ${slide.id || (state.index + 1)}`;
  els.panelTitle.textContent = labels[type];
  els.panelBody.innerHTML = "";

  if (type === "index") {
    renderIndexPanel();
    return;
  }

  if (type === "summary") {
    const box = document.createElement("div");
    box.className = "summary-text";
    box.innerHTML = slide.summary || "सारांश उपलब्ध नहीं है।";
    els.panelBody.appendChild(box);
    return;
  }

  if (type === "mcqs") {
    renderMcqs(slide);
    return;
  }

  if (type === "subjectives") {
    renderSubjectives(slide);
    return;
  }

  if (type === "themes") {
    renderThemes();
    return;
  }

  renderEditor(slide);
}

function renderIndexPanel() {
  let drawerHtml = `
    <div class="drawer-list" style="display: flex; flex-direction: column; gap: 8px; max-height: 100%; overflow-y: auto; padding-right: 4px;">
  `;
  
  state.slides.forEach((slide, idx) => {
    const isCurrent = state.index === idx;
    
    // Format a friendly display name for the slide
    let displayName = slide.title || `स्लाइड ${idx + 1}`;
    
    // Clean up title prefix for cleaner list
    displayName = displayName.replace("प्रथमः पाठः - मङ्गलम् - ", "");
    displayName = displayName.replace("प्रथमः पाठः - मङ्गलम्", "मंगलम् (मुख्य पृष्ठ)");
    
    let icon = "📄";
    if (slide.isCover) icon = "🏠";
    else if (slide.title && slide.title.includes("मन्त्र")) icon = "🕉️";
    else if (slide.title && (slide.title.includes("परिचय") || slide.title.includes("भूमिका"))) icon = "📖";
    else if (slide.title && slide.title.includes("शब्दार्थ")) icon = "✍️";

    drawerHtml += `
      <button class="drawer-item${isCurrent ? " active-glow" : ""}" style="display: flex; align-items: center; justify-content: space-between; padding: 11px 16px; border: 1px solid ${isCurrent ? "var(--accent-2)" : "rgba(255,255,255,0.05)"}; border-radius: 8px; background: ${isCurrent ? "rgba(var(--accent-rgb), 0.15)" : "rgba(0,0,0,0.18)"}; color: #fff; cursor: pointer; text-align: left; transition: all 0.2s;" onclick="goToSlide(${idx}); if(window.innerWidth < 768) closePanel();">
        <span style="font-weight:700; font-size:14px; display:flex; align-items:center; gap:8px;">
          <span>${icon}</span>
          <span>${idx + 1}. ${displayName}</span>
        </span>
      </button>
    `;
  });
  
  drawerHtml += `</div>`;
  els.panelBody.innerHTML = drawerHtml;
}

function renderMcqs(slide) {
  if (!slide.mcqs || !slide.mcqs.length) {
    els.panelBody.innerHTML = "<div class=\"summary-text\">इस slide से कोई सार्थक MCQ आवश्यक नहीं है।</div>";
    return;
  }

  slide.mcqs.forEach((mcq, index) => {
    const card = document.createElement("article");
    card.className = "mcq-card";
    card.dataset.mcqIndex = index;
    card.id = `mcq-card-${index}`;

    const question = document.createElement("h3");
    question.textContent = `${index + 1}. ${mcq.question || mcq.q}`;
    card.appendChild(question);

    const correctIdx = mcq.correctIndex !== undefined ? mcq.correctIndex : mcq.ans;
    const correctAnswer = mcq.options[correctIdx];

    // Read saved status for this specific MCQ
    const qItem = state.flatMCQs.find(q => q.slideIndex === state.index && q.mcqIndex === index);
    const savedStatus = qItem ? qItem.status : null;

    mcq.options.forEach((option) => {
      const button = document.createElement("button");
      button.className = "option-button";
      button.textContent = option;
      
      if (savedStatus && savedStatus !== "unanswered") {
        button.disabled = true;
        if (option === correctAnswer) button.classList.add("correct");
        if (savedStatus === "wrong" && option === mcq.options[mcq.selectedAns]) {
          button.classList.add("incorrect");
        }
      } else {
        button.addEventListener("click", () => selectOption(card, button, option, correctAnswer, mcq.explanation));
      }
      
      card.appendChild(button);
    });

    if (savedStatus && savedStatus !== "unanswered" && mcq.explanation) {
      const chip = document.createElement("div");
      chip.className = "answer-chip";
      chip.style.display = "flex";
      chip.style.flexDirection = "column";
      chip.style.alignItems = "flex-start";
      chip.style.gap = "8px";
      
      const correctText = document.createElement("span");
      correctText.textContent = `सही उत्तर: ${correctAnswer}`;
      chip.appendChild(correctText);
      
      const expText = document.createElement("span");
      expText.style.color = "var(--ink)";
      expText.style.fontSize = "15px";
      expText.style.fontWeight = "normal";
      expText.textContent = `व्याख्या: ${mcq.explanation}`;
      chip.appendChild(expText);
      card.appendChild(chip);
    }

    els.panelBody.appendChild(card);
  });
}

function selectOption(card, selectedButton, selected, answer, explanation) {
  const mcqCardIndex = parseInt(card.dataset.mcqIndex, 10);
  const slide = currentSlide();
  
  // Store user selection inside the slide object to restore on reload
  const correctIdx = slide.mcqs[mcqCardIndex].correctIndex !== undefined ? slide.mcqs[mcqCardIndex].correctIndex : slide.mcqs[mcqCardIndex].ans;
  const selIdx = slide.mcqs[mcqCardIndex].options.indexOf(selected);
  slide.mcqs[mcqCardIndex].selectedAns = selIdx;

  card.querySelectorAll(".option-button").forEach((button) => {
    button.disabled = true;
    if (button.textContent === answer) button.classList.add("correct");
  });

  const isCorrect = selected === answer;
  if (!isCorrect) selectedButton.classList.add("incorrect");

  const qItem = state.flatMCQs.find(q => q.slideIndex === state.index && q.mcqIndex === mcqCardIndex);
  if (qItem) {
    qItem.status = isCorrect ? "correct" : "wrong";
    saveQuestionStates();
  }

  const chip = document.createElement("div");
  chip.className = "answer-chip";
  chip.style.display = "flex";
  chip.style.flexDirection = "column";
  chip.style.alignItems = "flex-start";
  chip.style.gap = "8px";
  
  const correctText = document.createElement("span");
  correctText.textContent = `सही उत्तर: ${answer}`;
  chip.appendChild(correctText);
  
  if (explanation) {
    const expText = document.createElement("span");
    expText.style.color = "var(--ink)";
    expText.style.fontSize = "15px";
    expText.style.fontWeight = "normal";
    expText.textContent = `व्याख्या: ${explanation}`;
    chip.appendChild(expText);
  }
  
  card.appendChild(chip);
}

function renderSubjectives(slide) {
  if (!slide.subjective || slide.subjective.length === 0) {
    els.panelBody.innerHTML = "<div class=\"summary-text\">प्रश्न उपलब्ध नहीं हैं।</div>";
    return;
  }

  const list = document.createElement("div");
  list.className = "subjective-list";
  
  slide.subjective.forEach((q, idx) => {
    const item = document.createElement("div");
    const questionText = q.question || q.q;
    const answerText = q.answer || q.a;
    item.innerHTML = `<strong>प्रश्न ${idx + 1}: ${questionText}</strong><br><span style="color: var(--muted); margin-top:12px; display:block;"><strong>उत्तर:</strong> ${answerText}</span>`;
    list.appendChild(item);
  });
  
  els.panelBody.appendChild(list);
}

function highlightMCQ(mcqIndex) {
  openPanel("mcqs");
  setTimeout(() => {
    const cards = els.panelBody.querySelectorAll(".mcq-card");
    const targetCard = cards[mcqIndex];
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
      targetCard.classList.add("highlight-glow");
      setTimeout(() => targetCard.classList.remove("highlight-glow"), 2000);
    }
  }, 120);
}
window.highlightMCQ = highlightMCQ; // Make it globally accessible

// Click handler for vocabulary words and image zooming
document.addEventListener("click", (e) => {
  const vocabEl = e.target.closest(".vocab-word");
  if (vocabEl) {
    showVocabToast(vocabEl.textContent, vocabEl.dataset.vocab);
    return;
  }

  const clickedWrapper = e.target.closest(".image-wrapper");
  const zoomedWrappers = document.querySelectorAll(".image-wrapper.zoomed");
  
  if (clickedWrapper) {
    e.stopPropagation();
    if (clickedWrapper.classList.contains("zoomed")) {
      clickedWrapper.classList.remove("zoomed");
    } else {
      zoomedWrappers.forEach(w => w.classList.remove("zoomed"));
      clickedWrapper.classList.add("zoomed");
    }
  } else {
    zoomedWrappers.forEach(w => w.classList.remove("zoomed"));
  }
});

function showVocabToast(word, definition) {
  let toast = document.getElementById("vocabToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "vocabToast";
    toast.style.position = "absolute";
    toast.style.bottom = "24px";
    toast.style.right = "24px";
    toast.style.zIndex = "1000";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "8px";
    toast.style.background = "var(--container-2)";
    toast.style.border = "1px solid var(--accent-2)";
    toast.style.boxShadow = "0 8px 32px rgba(0,0,0,0.6)";
    toast.style.transition = "all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)";
    toast.style.transform = "translateY(100px)";
    toast.style.opacity = "0";
    document.querySelector(".board-card").appendChild(toast);
  }
  
  toast.innerHTML = `<span style="font-weight:800; color:#fff;">${word}</span>: <span style="color:var(--accent-2); font-weight:700;">${definition}</span>`;
  toast.style.transform = "translateY(0)";
  toast.style.opacity = "1";
  
  clearTimeout(window.vocabToastTimer);
  window.vocabToastTimer = setTimeout(() => {
    toast.style.transform = "translateY(100px)";
    toast.style.opacity = "0";
  }, 3500);
}

function renderEditor(slide) {
  const wrapper = document.createElement("div");
  wrapper.className = "edit-box";

  const textarea = document.createElement("textarea");
  textarea.className = "edit-area";
  textarea.value = Array.isArray(slide.content) ? slide.content.join("\n") : (slide.content || "");
  textarea.setAttribute("aria-label", "Edit current slide text");

  const actions = document.createElement("div");
  actions.className = "edit-actions";

  const status = document.createElement("span");
  status.className = "save-status";
  status.textContent = "Live edit ready";

  const saveButton = document.createElement("button");
  saveButton.className = "save-button";
  saveButton.textContent = "Save";

  const getEditedContent = () => {
    if (Array.isArray(slide.content)) {
      return textarea.value.split("\n").map(l => l.trim()).filter(Boolean);
    }
    return textarea.value;
  };

  const save = () => {
    slide.content = getEditedContent();
    persistSlideContent(slide);
    renderSlideContentOnly(slide);
    status.textContent = "Saved";
  };

  textarea.addEventListener("input", () => {
    clearTimeout(state.saveTimer);
    slide.content = getEditedContent();
    renderSlideContentOnly(slide);
    status.textContent = "Editing...";
    state.saveTimer = setTimeout(save, 500);
  });

  saveButton.addEventListener("click", save);
  actions.append(status, saveButton);
  wrapper.append(textarea, actions);
  els.panelBody.appendChild(wrapper);
  textarea.focus();
}

function renderThemes() {
  const list = document.createElement("div");
  list.className = "theme-list";

  themes.forEach((theme) => {
    const button = document.createElement("button");
    button.className = `theme-option${document.body.dataset.theme === theme.id ? " active" : ""}`;
    button.type = "button";
    button.innerHTML = `<span class="theme-name">${theme.name}</span><span class="theme-swatch ${theme.id}"></span>`;
    button.addEventListener("click", () => setTheme(theme.id));
    list.appendChild(button);
  });

  els.panelBody.appendChild(list);
}

function setTheme(themeId) {
  state.theme = themeId;
  document.body.dataset.theme = themeId;
  localStorage.setItem(THEME_KEY, themeId);
  if (state.panel === "themes") renderPanel("themes");
}

function goToSlide(targetIndex) {
  if (targetIndex < 0 || targetIndex >= state.slides.length) return;
  state.index = targetIndex;
  renderSlide();
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

function updateSmartScale() {
  const width = window.innerWidth || 1280;
  const height = window.innerHeight || 720;
  const diagonalFactor = Math.sqrt((width * height) / (1920 * 1080));
  const widthFactor = width / 1920;
  const heightFactor = height / 1080;
  const rawScale = (diagonalFactor * 0.5) + (Math.min(widthFactor, heightFactor) * 0.5);
  const smartScale = Math.min(1.18, Math.max(0.82, rawScale));
  document.documentElement.style.setProperty("--smart-scale", smartScale.toFixed(3));
  document.documentElement.dataset.viewport = `${width}x${height}`;
}

els.prev.addEventListener("click", () => goToSlide(state.index - 1));
els.next.addEventListener("click", () => goToSlide(state.index + 1));
els.fullscreen.addEventListener("click", toggleFullscreen);
els.closePanel.addEventListener("click", closePanel);

els.railButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (state.panel === button.dataset.panel) closePanel();
    else openPanel(button.dataset.panel);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches("textarea")) return;
  if (event.key === "ArrowRight") goToSlide(state.index + 1);
  if (event.key === "ArrowLeft") goToSlide(state.index - 1);
  if (event.key === "Escape" && state.panel) closePanel();
  if (event.key.toLowerCase() === "f") toggleFullscreen();
});

window.addEventListener("resize", updateSmartScale);
window.addEventListener("orientationchange", () => {
  setTimeout(updateSmartScale, 120);
});

document.addEventListener("fullscreenchange", () => {
  setTimeout(updateSmartScale, 120);
});

loadSlides();
