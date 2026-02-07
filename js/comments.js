// Dinamik yıldız üretme fonksiyonu
function generateStars(rating) {
  let stars = '';
  for (let i = 1; i <= rating; i++) {
    stars += '★';
  }
  return stars;
}

// Yorumları yükleme fonksiyonu
function loadComments() {
  const commentsList = document.getElementById("commentsList");
  commentsList.innerHTML = ""; // Sadece temizlik yapıyoruz

  const comments = JSON.parse(localStorage.getItem("comments")) || [];

  comments.forEach(c => {
    const div = document.createElement("div");
    div.className = "comment";
    div.innerHTML = `
      <strong>${c.username}</strong> - ${generateStars(parseInt(c.rating))}<br>
      <small>${new Date(c.timestamp).toLocaleString()}</small><br>
      "${c.comment}"<br>
      <div class="comment-buttons">
        <button onclick="likeComment(this, '${c.comment}')">👍 Faydalı (${c.likes})</button>
        <button onclick="dislikeComment(this, '${c.comment}')">👎 Faydasız (${c.dislikes})</button>
      </div>
    `;
    commentsList.appendChild(div);
  });
}

// Yorum gönderme işlemi
document.getElementById("reviewForm")?.addEventListener("submit", function (e) {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const rating = document.getElementById("rating").value;
  const comment = document.getElementById("comment").value.trim();

  if (!username || !rating || !comment) {
    alert("Lütfen tüm alanları doldurun.");
    return;
  }

  const newComment = {
    username,
    rating: parseInt(rating),
    comment,
    likes: 0,
    dislikes: 0,
    timestamp: Date.now()
  };

  let comments = JSON.parse(localStorage.getItem("comments")) || [];
  comments.push(newComment);
  localStorage.setItem("comments", JSON.stringify(comments));

  // Gönder butonundan sonra mesaj göster
  const thankYouMessage = document.getElementById("thankYouMessage");
  thankYouMessage.style.display = "block";

  setTimeout(() => {
    thankYouMessage.style.display = "none";
  }, 2000);

  this.reset(); // Formu temizle

  loadComments(); // Yeni yorumu ekle
});
