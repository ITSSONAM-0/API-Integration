const baseUrl = '/api/items';

const $ = selector => document.querySelector(selector);
const state = {
  editId: null
};

function setMessage(text, type = 'success') {
  const msg = $('#message');
  msg.textContent = text;
  msg.className = `message ${type}`;
  setTimeout(() => { msg.textContent = ''; msg.className = 'message'; }, 4000);
}

async function fetchItems() {
  try {
    const res = await fetch(baseUrl);
    const data = await res.json();
    const tbody = $('#items-table tbody');
    tbody.innerHTML = '';

    data.forEach(item => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${item.id}</td>
        <td>${item.title}</td>
        <td>${item.description}</td>
        <td>
          <button class="action-btn edit" data-id="${item.id}">Edit</button>
          <button class="action-btn delete" data-id="${item.id}">Delete</button>
        </td>`;
      tbody.appendChild(row);
    });
  } catch (err) {
    setMessage('Failed to load items. Server may be down.', 'error');
  }
}

function clearForm() {
  $('#item-id').value = '';
  $('#title').value = '';
  $('#description').value = '';
  state.editId = null;
  $('#save-btn').textContent = 'Save';
}

async function saveItem() {
  const title = $('#title').value.trim();
  const description = $('#description').value.trim();

  if (!title || !description) {
    setMessage('Title and description are required.', 'error');
    return;
  }

  const payload = { title, description };

  if (state.editId) {
    // update
    try {
      const res = await fetch(`${baseUrl}/${state.editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update');
      setMessage('Item updated.');
      clearForm();
      fetchItems();
    } catch (err) {
      setMessage('Update failed.', 'error');
    }
  } else {
    try {
      const res = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to create');
      setMessage('Item created.');
      clearForm();
      fetchItems();
    } catch (err) {
      setMessage('Create failed.', 'error');
    }
  }
}

async function deleteItem(id) {
  if (!confirm('Delete this item?')) return;
  try {
    const res = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    setMessage('Item deleted.');
    fetchItems();
  } catch (err) {
    setMessage('Delete failed.', 'error');
  }
}

async function editItem(id) {
  try {
    const res = await fetch(`${baseUrl}/${id}`);
    if (!res.ok) throw new Error('Not found');
    const item = await res.json();
    state.editId = id;
    $('#item-id').value = id;
    $('#title').value = item.title;
    $('#description').value = item.description;
    $('#save-btn').textContent = 'Update';
  } catch (err) {
    setMessage('Unable to load item for editing.', 'error');
  }
}

function wireEvents() {
  $('#save-btn').addEventListener('click', saveItem);
  $('#clear-btn').addEventListener('click', clearForm);

  $('#items-table').addEventListener('click', (event) => {
    const id = Number(event.target.dataset.id);
    if (event.target.matches('.edit')) {
      editItem(id);
    }
    if (event.target.matches('.delete')) {
      deleteItem(id);
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  fetchItems();
});
