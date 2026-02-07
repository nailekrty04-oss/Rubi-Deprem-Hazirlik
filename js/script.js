// js/script.js
function toggleSubMenu(id) {
  const subMenu = document.getElementById(id);
  const allSubMenus = document.querySelectorAll('.submenu');

  // Tüm alt menüleri kapat
  allSubMenus.forEach(el => {
    if (el.id !== id) {
      el.style.display = 'none';
    }
  });

  // Tıklanan menüyü aç/kapa
  subMenu.style.display = subMenu.style.display === "block" ? "none" : "block";
}
function toggleVideo() {
  const videoContainer = document.getElementById("video-container");
  if (videoContainer.style.display === "none" || videoContainer.style.display === "") {
    videoContainer.style.display = "block";
  } else {
    videoContainer.style.display = "none";
  }
}
function markAsCompleted() {
  const completedText = document.getElementById("completed-text");
  if (completedText) {
    completedText.style.display = "block";
  }
}
function handleClick(e, side) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // En yakın fark noktasını bul
  const spot = correctSpots.find(s => 
    Math.abs(s[side].x - x) < 25 && Math.abs(s[side].y - y) < 25
  );

  if (spot) {
    addMarker(x, y, "green", e.currentTarget);
    if (!foundSpots.includes(spot)) {
      foundSpots.push(spot);
    }
  } else {
    addMarker(x, y, "red", e.currentTarget);
  }
}

function checkAnswers() {
  const correctArea = document.getElementById("correctArea");
  const incorrectArea = document.getElementById("incorrectArea");

  let allCorrect = true;

  // Doğru kutuya doğru cümle konuldu mu?
  Array.from(correctArea.children).forEach(child => {
    if (!correctSentences.includes(child.textContent.trim())) {
      allCorrect = false;
    }
  });

  // Yanlış kutuya yanlış cümle konuldu mu?
  Array.from(incorrectArea.children).forEach(child => {
    if (correctSentences.includes(child.textContent.trim())) {
      allCorrect = false;
    }
  });

  if (allCorrect) {
    alert("🎉 Tebrikler! Tüm cümleleri doğru yerledin!");
    document.getElementById("completeBtn").innerHTML = "Tamamlandı ✅";
    document.getElementById("completeBtn").style.backgroundColor = "#00b894";
  } else {
    alert("❗ Bazı cümleler hala yanlış yerde. Devam et!");
  }
}

function resetGame() {
  foundSpots = [];
  const markers = document.querySelectorAll(".marker-green, .marker-red");
  markers.forEach(m => m.remove());
  document.getElementById("completeBtn").innerHTML = "Tamamlandı";
  document.getElementById("completeBtn").style.backgroundColor = "#0984e3";
}

function drop(ev) {
  ev.preventDefault();
  const target = ev.currentTarget.querySelector(".drop-zone");

  if (target && draggedSentence) {
    const sentenceText = draggedSentence.textContent.trim();
    const isCorrect = correctSentences.includes(sentenceText);
    const isDroppedInCorrectZone = target.closest(".correct-column") !== null;

    target.appendChild(draggedSentence);

    if (isCorrect && isDroppedInCorrectZone) {
      alert("✔️ Tebrikler! Bu cümle gerçekten doğru!");
    } else if (!isCorrect && !isDroppedInCorrectZone) {
      alert("✔️ Harika! Bu cümle yanlış, doğru yere bıraktın!");
    } else {
      alert("❌ Üzgünüm, bu cümleyi yanlış yere bıraktın.");
      resetSentence(draggedSentence); // Başa döndür
    }
  }
}

function markAsCompleted(button) {
  button.innerHTML = 'Tamamlandı ✅';
  button.style.backgroundColor = "#00b894";
  button.disabled = true;
}

function drag(event) {
  draggedItem = event.target;
  event.dataTransfer.setData("text/plain", event.target.textContent);
  event.dataTransfer.effectAllowed = "move";
}
function drop(event) {
  event.preventDefault();
  const data = event.dataTransfer.getData("text/plain");
  const bag = document.getElementById("bagArea");

  if ([...bag.querySelectorAll(".dropped-item")].some(el => el.textContent === data)) return;

  const itemDiv = document.createElement("div");
  itemDiv.textContent = data;
  itemDiv.classList.add("dropped-item");
  itemDiv.draggable = true;
  itemDiv.setAttribute("ondragstart", "dragBagItem(event)");
  itemDiv.style.left = `${event.layerX}px`;
  itemDiv.style.top = `${event.layerY}px`;

  bag.appendChild(itemDiv);

  if (draggedItem && draggedItem.parentNode) {
    draggedItem.parentNode.removeChild(draggedItem);
  }
}

function dragBagItem(event) {
  event.dataTransfer.setData("text/plain", event.target.textContent);
  event.dataTransfer.setData("origin", "bag");
  event.dataTransfer.effectAllowed = "move";
}

function resetGame() {
  const bag = document.getElementById("bagArea");
  const originalList = document.getElementById("itemList");

  while (bag.children.length > 1) {
    const child = bag.children[1];
    const itemName = child.textContent;

    const newItem = document.createElement("div");
    newItem.className = "item";
    newItem.draggable = true;
    newItem.setAttribute("ondragstart", "drag(event)");
    newItem.textContent = itemName;

    originalList.appendChild(newItem);
    child.remove();
  }

  document.getElementById("completeBtn").innerHTML = "Tamamlandı";
  document.getElementById("completeBtn").style.backgroundColor = "#0984e3";
}

function checkAnswers() {
  const bag = document.getElementById("bagArea");
  const itemsInBag = Array.from(bag.querySelectorAll(".dropped-item")).map(el => el.textContent.trim());

  const allCorrect = correctItems.every(item => itemsInBag.includes(item));
  const extraItems = itemsInBag.filter(item => !correctItems.includes(item));

  if (allCorrect && extraItems.length === 0) {
    alert("🎉 Tebrikler! Tüm doğru eşyaları çantana koydun!");
    document.getElementById("completeBtn").innerHTML = "Tamamlandı ✅";
    document.getElementById("completeBtn").style.backgroundColor = "#00b894";
  } else if (!allCorrect) {
    alert("❗ Bazı eksik eşyalar var. Lütfen tamamla.");
  } else {
    alert("❌ Yanlış eşyaları çıkarman gerekiyor!");
  }
}

function dropOutside(event) {
  event.preventDefault();
  const data = event.dataTransfer.getData("text/plain");
  const bag = document.getElementById("bagArea");
  const originalList = document.getElementById("itemList");

  // Çantaya ait mi?
  const itemInBag = [...bag.querySelectorAll(".dropped-item")].find(el => el.textContent === data);
  if (itemInBag) {
    originalList.appendChild(itemInBag);
    itemInBag.remove();
    itemInBag.style.position = "static";
    itemInBag.setAttribute("ondragstart", "drag(event)");
    itemInBag.removeAttribute("style"); // Pozisyon sıfırla
  }
}

function dragBagItem(event) {
  event.dataTransfer.setData("text/plain", event.target.textContent);
  event.dataTransfer.effectAllowed = "move";
}
function drop(event) {
  event.preventDefault();
  const data = event.dataTransfer.getData("text/plain");
  const bag = document.getElementById("bagArea");

  // Aynı eşya zaten varsa tekrar koyma
  if ([...bag.querySelectorAll(".dropped-item")].some(el => el.textContent === data)) return;

  // Yeni kutuyu oluştur
  const itemDiv = document.createElement("div");
  itemDiv.textContent = data;
  itemDiv.classList.add("dropped-item");
  itemDiv.draggable = true;
  itemDiv.setAttribute("ondragstart", "dragBagItem(event)");
  itemDiv.style.left = `${event.layerX}px`;
  itemDiv.style.top = `${event.layerY}px`;

  bag.appendChild(itemDiv);

  // Başlangıçtan kaldır
  if (draggedItem && draggedItem.parentNode) {
    draggedItem.parentNode.removeChild(draggedItem);
  }
}

function dragBagItem(event) {
  event.dataTransfer.setData("text/plain", event.target.textContent);
  event.dataTransfer.effectAllowed = "move";
}

function drag(event) {
  draggedItem = event.target;
  event.dataTransfer.setData("text/plain", event.target.textContent);
  event.dataTransfer.effectAllowed = "move";
}

const correctAnswers = ["safe", "unsafe", "unsafe", "safe"];
let userAnswers = [];

function checkAnswer(button, answer) {
  const card = button.closest(".question-card");
  const correct = card.getAttribute("data-answer");

  if (card.dataset.answered) return; // Zaten cevaplanan soruya tekrar izin verme

  const isCorrect = correct === answer;
  const icon = document.createElement("span");
  icon.className = "result-icon";
  icon.innerHTML = isCorrect ? "✔️" : "❌";

  button.style.position = "relative";
  button.appendChild(icon);

  card.dataset.answered = true;
  userAnswers.push(isCorrect);
}

function checkAnswers() {
  const totalQuestions = document.querySelectorAll(".question-card").length;
  const correctCount = userAnswers.filter(ans => ans).length;

  if (userAnswers.length !== totalQuestions) {
    alert("❗ Lütfen tüm sorulara yanıt verin.");
    return;
  }

  if (correctCount === totalQuestions) {
    alert("🎉 Tebrikler! Tüm soruları doğru cevapladın!");
    document.getElementById("completeBtn").innerHTML = "Tamamlandı ✅";
    document.getElementById("completeBtn").style.backgroundColor = "#00b894";
  } else {
    alert(`❌ ${totalQuestions - correctCount} soruda hata yaptın. Sıfırlayıp tekrar denemelisin.`);
  }
}

function resetGame() {
  const cards = document.querySelectorAll(".question-card");
  cards.forEach(card => {
    card.querySelector(".result-icon")?.remove();
    card.removeAttribute("data-answered");
  });
  userAnswers = [];
  document.getElementById("completeBtn").innerHTML = "Tamamlandı";
  document.getElementById("completeBtn").style.backgroundColor = "#0984e3";
}

  function toggleSubMenu(id) {
    const submenu = document.getElementById(id);
    if (submenu.style.display === "block") {
      submenu.style.display = "none";
    } else {
      // Diğer tüm alt menüleri kapat
      const allSubmenus = document.querySelectorAll(".submenu");
      allSubmenus.forEach(sm => sm.style.display = "none");

      // Sadece tıklanan menüyü aç
      submenu.style.display = "block";
    }
  }

  // Sayfa yüklendiğinde tüm alt menüler kapalı olsun
  document.addEventListener("DOMContentLoaded", function () {
    const submenus = document.querySelectorAll(".submenu");
    submenus.forEach(sm => sm.style.display = "none");
  });

  // Diğer fonksiyonlar burada...

  function saveStory() {
  const title = document.getElementById("storyTitle").value.trim();
  const text = document.getElementById("storyText").value.trim();

  if (!title || !text) {
    alert("Başlık ve metin alanlarını doldurmalısın.");
    return;
  }

  const storiesDiv = document.getElementById("myStories");

  const storyBox = document.createElement("div");
  storyBox.className = "story-entry";

  // Burada başlığa kullanıcı ismini ekliyoruz
  storyBox.innerHTML = `
    <strong>${username}'un Hikayesi</strong><br>
    <em>${text}</em>
  `;

  storiesDiv.appendChild(storyBox);

  // Alanları temizle
  document.getElementById("storyTitle").value = "";
  document.getElementById("storyText").value = "";

  // Tamamlandı butonunu yeşile çevir
  event.target.style.backgroundColor = "#00b894";
  event.target.innerText = "Kaydedildi ✅";
}

function getTurkishPossessive(name) {
  const lastLetter = name.slice(-1).toLowerCase();
  const vowels = ['a', 'e', 'i', 'o', 'ö', 'u', 'ü'];
  const endsWithVowel = vowels.includes(lastLetter);

  if (endsWithVowel) {
    return `${name}'nin`;
  } else {
    return `${name}'un`;
  }
}
function saveStory() {
  const title = document.getElementById("storyTitle").value.trim();
  const text = document.getElementById("storyText").value.trim();
  // Hikâyeleri localStorage’a kaydet


  if (!title || !text) {
    alert("Başlık ve metin alanlarını doldurmalısın.");
    return;
  }

  const storiesDiv = document.getElementById("myStories");

  const storyBox = document.createElement("div");
  storyBox.className = "story-entry";

  // Burada kullanıcı ismine göre başlık oluşturuluyor
  storyBox.innerHTML = `
    <strong>${getTurkishPossessive(username)} Günlüğü</strong><br>
    <em>${text}</em>
  `;

  storiesDiv.appendChild(storyBox);

  // Alanları temizle
  document.getElementById("storyTitle").value = "";
  document.getElementById("storyText").value = "";

  // Tamamlandı butonunu yeşile çevir
  event.target.style.backgroundColor = "#00b894";
  event.target.innerText = "Kaydedildi ✅";

localStorage.setItem("userStories", myStoriesDiv.innerHTML);

  window.addEventListener("DOMContentLoaded", function () {
    const myStoriesDiv = document.getElementById("myStories");
    const savedStories = localStorage.getItem("userStories");

    if (savedStories) {
      myStoriesDiv.innerHTML = savedStories;
    }
  });

}
function getTurkishPossessive(name) {
  const lastLetter = name.slice(-1).toLowerCase();
  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const endsWithVowel = vowels.includes(lastLetter);

  if (endsWithVowel) {
    return `${name}'nin`;
  } else {
    return `${name}'un`;
  }
}











