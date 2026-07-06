/* filepath: /Users/eren/Documents/JavaScript/Kanban-Board/script.js */
const form = document.getElementById('card-form');
const titleInput = document.getElementById('card-title');
const columnSelect = document.getElementById('card-column');
const columns = document.querySelectorAll('.column');

let cards = [];

function saveCards() {
  localStorage.setItem('kanbanCards', JSON.stringify(cards));
}

function loadCards() {
  const saved = localStorage.getItem('kanbanCards');
  if (saved) {
    cards = JSON.parse(saved);
  } else {
    cards = [];
  }
}

function createCardElement(card) {
  const cardEl = document.createElement('div');
  cardEl.className = 'card';
  cardEl.draggable = true;
  cardEl.dataset.id = card.id;
  cardEl.textContent = card.title;

  cardEl.addEventListener('dragstart', (event) => {
    event.dataTransfer.setData('text/plain', card.id);
  });

  return cardEl;
}

function renderBoard() {
  columns.forEach((column) => {
    const list = column.querySelector('.card-list');
    list.innerHTML = '';
    const columnName = column.dataset.column;

    cards
      .filter((card) => card.column === columnName)
      .forEach((card) => {
        list.appendChild(createCardElement(card));
      });
  });
}

function addCard(title, columnName) {
  const newCard = {
    id: Date.now().toString(),
    title,
    column: columnName,
  };

  cards.push(newCard);
  saveCards();
  renderBoard();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const columnName = columnSelect.value;

  if (!title) return;
  addCard(title, columnName);
  titleInput.value = '';
});

columns.forEach((column) => {
  column.addEventListener('dragover', (event) => {
    event.preventDefault();
    column.classList.add('drag-over');
  });

  column.addEventListener('dragleave', () => {
    column.classList.remove('drag-over');
  });

  column.addEventListener('drop', (event) => {
    event.preventDefault();
    column.classList.remove('drag-over');

    const cardId = event.dataTransfer.getData('text/plain');
    const card = cards.find((item) => item.id === cardId);

    if (card) {
      card.column = column.dataset.column;
      saveCards();
      renderBoard();
    }
  });
});

loadCards();
renderBoard();