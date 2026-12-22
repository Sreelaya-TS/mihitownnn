const gridContainer = document.querySelector(".grid-container");
let cards = [];
let firstCard, secondCard;
let lockBoard = false;
let score = 0;
let gameStarted = false;
let seconds = 25;
let timer;
let disabledCards = 0;

document.querySelector(".score").textContent = score;

fetch("./data/cards.json")
  .then((res) => res.json())
  .then((data) => {
    cards = [...data, ...data];
    shuffleCards();
    generateCards();
  });

function shuffleCards() {
  let currentIndex = cards.length,
    randomIndex,
    temporaryValue;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex -= 1;
    temporaryValue = cards[currentIndex];
    cards[currentIndex] = cards[randomIndex];
    cards[randomIndex] = temporaryValue;
  }
}

function generateCards() {
  for (let card of cards) {
    const cardElement = document.createElement("div");
    cardElement.classList.add("card");
    cardElement.setAttribute("data-name", card.name);
    cardElement.innerHTML = `
      <div class="front">
        <img class="front-image" src=${card.image} />
      </div>
      <div class="back"></div>
    `;
    gridContainer.appendChild(cardElement);
    cardElement.addEventListener("click", flipCard);
  }
}

function flipCard() {
  if (lockBoard) return;
  if (!gameStarted) {
    gameStarted = true;
    timer = setInterval(() => {
      seconds--;
      if (seconds === 6) {
        const warningSound = document.getElementById("6-second-warning");
        warningSound.play();
      }
      if (seconds < 0) {
        gameStarted = false;
        clearInterval(timer);
        alert("Time's up! Game over.");
        seconds = 25;
        resetBoard();
        shuffleCards();
        score = 0;
        document.querySelector(".score").textContent = score;
        gridContainer.innerHTML = "";
        generateCards();
      }
      document.getElementById("time").textContent = `Time: ${seconds}`;
    }, 1000);
  }
  if (this === firstCard) return;

  this.classList.add("flipped");

  if (!firstCard) {
    firstCard = this;
    return;
  }

  secondCard = this;
  lockBoard = true;

  checkForMatch();
}

function checkForMatch() {
  let isMatch = firstCard.dataset.name === secondCard.dataset.name;

  isMatch ? disableCards() : unflipCards();
}

function disableCards() {
  firstCard.removeEventListener("click", flipCard);
  secondCard.removeEventListener("click", flipCard);
  score++;
  document.querySelector(".score").textContent = score;
  disabledCards += 2;
  if (disabledCards === cards.length) {
    clearInterval(timer);
    alert("Congratulations! You've matched all the cards!");
  }

  resetBoard();
}

function unflipCards() {
  setTimeout(() => {
    firstCard.classList.remove("flipped");
    secondCard.classList.remove("flipped");
    resetBoard();
  }, 1000);
}

function resetBoard() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function restart() {
  resetBoard();
  shuffleCards();
  score = 0;
  document.querySelector(".score").textContent = score;
  gridContainer.innerHTML = "";
  generateCards();

  clearInterval(timer);
  seconds = 25;

  timer = setInterval(() => {
    seconds--;
    if (seconds < 0) {
      gameStarted = false;
      clearInterval(timer);
      seconds = 25;
    }
    document.getElementById("time").textContent = `Time: ${seconds}`;
    }, 1000);
}