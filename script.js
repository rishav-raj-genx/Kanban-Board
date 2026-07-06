/* filepath: /Users/eren/Documents/JavaScript/Kanban-Board/script.js */
const form = document.getElementById('card-form');
const titleInput = document.getElementById('card-title');
const columnSelect = document.getElementById('card-column');
const columns = document.querySelectorAll('.column');

let cards = [];
let draggedCardId = null;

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
  cardEl.className = `card card-${card.column}`;
  cardEl.draggable = true;
  cardEl.dataset.id = card.id;
  cardEl.textContent = card.title;

  cardEl.addEventListener('dragstart', (event) => {
    draggedCardId = card.id;
    event.dataTransfer.setData('text/plain', card.id);
  });

  cardEl.addEventListener('dragend', () => {
    draggedCardId = null;
    document.querySelectorAll('.card').forEach((el) => {
      el.classList.remove('drop-target-todo', 'drop-target-in-progress', 'drop-target-done');
    });
    columns.forEach((column) => {
      column.classList.remove('drag-over');
    });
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

    if (draggedCardId) {
      const draggedCard = document.querySelector(`.card[data-id="${draggedCardId}"]`);
      if (draggedCard) {
        draggedCard.classList.remove('drop-target-todo', 'drop-target-in-progress', 'drop-target-done');
        draggedCard.classList.add(`drop-target-${column.dataset.column}`);
      }
    }
  });

  column.addEventListener('dragleave', () => {
    column.classList.remove('drag-over');
    if (draggedCardId) {
      const draggedCard = document.querySelector(`.card[data-id="${draggedCardId}"]`);
      if (draggedCard) {
        draggedCard.classList.remove('drop-target-todo', 'drop-target-in-progress', 'drop-target-done');
      }
    }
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