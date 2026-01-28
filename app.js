import { h, render, createStore, createRouter } from './src/framework.js'

// 1. STATE MANAGEMENT ============================================================================

const initialState = {
  todos: [],
  status: 'all', // 'all' | 'active' | 'completed'
  editingId: null // id of the todo that is being edited (or null)
}

const store = createStore(initialState)

store.subscribe(renderApp)

// 2. RENDER AND THEIR HELPER FUNCTIONS ===========================================================

// each todo is an object created like:
// { id: unique number created with Date.now(), title: user input as value, completed: false }

function renderApp() {
  const state = store.getState()
  const vdom = [
    h('h1', { class: 'main-title' }, ['todos']),
    h('section', { class: 'todoapp' }, [
      renderHeader(state),
      renderTodoList(state),
      state.todos.length > 0 ? renderFooter(state) : null
    ])
  ]
  render(vdom, document.getElementById('app'))
}

function renderHeader() {
  return h('header', { class: 'header' }, [
    h('input', {
      class: 'new-todo',
      placeholder: 'What needs to be done?',
      autofocus: true,
      onkeydown: handleNewTodoInput
    })
  ])
}

function renderTodoList(state) {
  const filteredTodos = state.todos.filter(todo => {
    if (state.status === 'active') return !todo.completed
    if (state.status === 'completed') return todo.completed
    return true
  })

  const allCompleted = state.todos.length > 0 && state.todos.every(todo => todo.completed)

  const showToggleAll = state.todos.length > 0 && (state.status !== 'completed' || state.todos.some(todo => todo.completed))
  return h('section', { class: 'main' }, [
    ...(showToggleAll ? [
      h('input', {
        class: 'toggle-all',
        id: 'toggle-all',
        type: 'checkbox',
        checked: allCompleted,
        onchange: handleToggleAll
      }),
      h('label', { for: 'toggle-all' })
    ] : []),
    h('ul', { class: 'todo-list' },
      filteredTodos.map(todo => {
        const isEditing = state.editingId === todo.id // isEditing is true if the current todo id matches the editingId in state
        return h('li', {
          class: [
            todo.completed ? 'completed' : '',
            isEditing ? 'editing' : ''
          ].filter(Boolean).join(' '),
          'data-testid': 'todo-item'
        }, [
          h('div', { class: 'view' }, [
            h('input', Object.assign({
              class: 'toggle',
              type: 'checkbox',
              onchange: () => handleToggle(todo.id)
            }, todo.completed ? { checked: true } : {})),
            h('label', {
              ondblclick: () => handleEditStart(todo.id)
            }, [todo.title]),
            h('button', {
              class: 'destroy',
              onclick: () => handleDeleteTodo(todo.id)
            })
          ]),
          isEditing ? h('input', {
            class: 'edit',
            value: todo.title,
            autofocus: true,
            onkeydown: (e) => handleEditKeyDown(e, todo.id),
            onblur: (e) => store.setState({ editingId: null })
            // onblur functionality: when vDom loses focus, meaning user clicks outside the input form
            // we cancel editing by setting editingId to null
          }) : null
        ])
      })
    )
  ])
}

function renderFooter(state) {
  // count active/completed todos
  const activeCount = state.todos.filter(todo => !todo.completed).length
  const completedCount = state.todos.filter(todo => todo.completed).length

  return h('footer', { class: 'footer' }, [
    h('span', { class: 'todo-count' }, [
      `${activeCount} item${activeCount !== 1 ? 's' : ''} left`
    ]),
    h('ul', { class: 'filters' }, [
      h('li', {}, [
        h('a', {
          href: '/',
          class: addFilterClass(state, 'all'),
          onclick: (e) => { e.preventDefault(), router.navigate('/') }
        }, ['All'])
      ]),
      h('li', {}, [
        h('a', {
          href: '/active',
          class: addFilterClass(state, 'active'),
          onclick: (e) => { e.preventDefault(), router.navigate('/active') }
        }, ['Active'])
      ]),
      h('li', {}, [
        h('a', {
          href: '/completed',
          class: addFilterClass(state, 'completed'),
          onclick: (e) => { e.preventDefault(), router.navigate('/completed') }
        }, ['Completed'])
      ])
    ]),
    state.todos.length > 0 ? h('button', {
      class: 'clear-completed',
      onclick: handleClearCompleted
    }, ['Clear completed']) : null
  ])
}

// HELPER FUNCTIONS FOR RENDERING ---------------------------------------------

// i) handling every new todo input (in renderHeader())
function handleNewTodoInput(e) {
  if (e.key === 'Enter') {
    const value = e.target.value.trim()
    if (value.length > 1) {
      const state = store.getState() // we get current state, instead of given state as argument, to have the latest state
      store.setState({
        todos: [
          ...state.todos,
          { id: Date.now(), title: value, completed: false }
        ]
      })
      e.target.value = ''
    }
    // else: do nothing, keep the input as is
  }
}

// ii) handling delete todo functionality (in renderTodoList())
function handleDeleteTodo(id) {
  const state = store.getState()
  const todos = state.todos.filter(todo => todo.id !== id)
  store.setState({ todos })
}

// iii) edit todo handler - start (in renderTodoList())
function handleEditStart(id) {
  store.setState({ editingId: id })
  setTimeout(() => {
    const input = document.querySelector('input.edit');
    if (input) {
      input.focus()
      const len = input.value.length
      input.setSelectionRange(len, len)
    }
  }, 0)
}

// iv) edit todo handler - key down (in renderTodoList())
function handleEditKeyDown(e, id) {
  if (e.key === 'Enter') {
    handleEditSave(e, id)
  } else if (e.key === 'Escape') {
    store.setState({ editingId: null })
  }
}

// v) edit todo handler - save (in renderTodoList())
function handleEditSave(e, id) {
  const value = e.target.value.trim()
  const state = store.getState()
  if (value) {
    const todos = state.todos.map(todo =>
      todo.id === id ? { ...todo, title: value } : todo
    )
    store.setState({ todos, editingId: null })
  } else {
    // if input is empty, delete the todo
    handleDeleteTodo(id)
    store.setState({ editingId: null })
  }
}

// vi) handling single toggle functionality (in renderTodoList())
function handleToggle(id) {
  const state = store.getState() 
  const todos = state.todos.map(todo =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  ) // todo is retured with completed property changed from true to false or false to true or unchanged
  store.setState({ todos })
}

// vii) handling toggle all functionality (in renderTodoList())
function handleToggleAll() {
  const state = store.getState()
  const hasActive = state.todos.some(todo => !todo.completed)
  const todos = state.todos.map(todo => ({ ...todo, completed: hasActive }))
  store.setState({ todos })
}

// viii) handling "clear completed" functionality (in renderFooter())
function handleClearCompleted() {
  const state = store.getState()
  const todos = state.todos.filter(todo => !todo.completed) // we keep only those that are not completed
  store.setState({ todos })
}

// ix) helper to set 'selected' class on filter links for css unique style for the selected filter (in renderFooter())
function addFilterClass(state, type) {
  return state.status === type ? 'selected' : ''
}

// 3. ROUTING SYSTEM ==============================================================================

const router = createRouter({
  '/': () => {
    store.setState({ status: 'all' })
  },
  '/active': () => {
    store.setState({ status: 'active' })
  },
  '/completed': () => {
    store.setState({ status: 'completed' })
  }
})

// INITIAL RENDER =================================================================================

renderApp()


// NOTES ==========================================================================================

/*
2. RENDER AND THEIR HELPER FUNCTIONS
  - handling every new todo input (in renderHeader()):
    called when the user presses a key in the new todo input field
    if the Enter key is pressed and the input is not empty, it creates a new todo object
    and adds it to the todos list in the state, then clears the input field

  - handling every new todo input (in renderTodoList()):
    called when the user clicks the checkbox of a todo item
    finds the todo with the given id and toggles its completed status (true/false)
    updates the todos list in the state, triggering a UI re-render


  - syntax explanation for: { ...todo, completed: !todo.completed }
      const user = { name: 'Anna', age: 25 }
      const updated = { ...user, age: 26 } -> { name: 'Anna', age: 26 }
      const withAdmin = { ...user, isAdmin: true } // { name: 'Anna', age: 25, isAdmin: true }

      const a = { x: 1 }
      const b = { y: 2 }
      const merged = { ...a, ...b } // { x: 1, y: 2 }

  - explanation for const filteredTodos:
      while iterating and filtering through all todos, we add to filteredToDos only those that match the filter
      the user has selected (active, completed or all)
      to add a todo we need to return True, so if the user has selected "active" filter, we return only those
      todos that are not completed (their todo.completed is false so "!todo.completed" becomes true and we add/return it)

  - explanation of what rendertodoList(state) returns/creates:
      we start by creating the root vDom based on function h(tag, attrs = {}, children = []) declared in framework's dom.js
      where tag = 'section', attrs = { class: 'main' }, children = [the ul with li todos])
        so the root vDom has 1 child, the to-do list:
        with tag = 'ul', attrs = { class: 'todo-list' } , children = [all todos (li) that passed the filtering]
          so the ul has multiple children, the todos:
          with tag = 'li', attrs = { class: 'completed' or '', 'data-testid': 'todo-item' }, children = [the div with view]
            so each li has 1 child, the view div:
            with tag = 'div', attrs = { class: 'view' }, children = [the checkbox input and the label]
              so the div has 2 children:
              i) with tag = 'input', attrs = { class: 'toggle', type: 'checkbox', checked: true/false, onclick: function }, children = []
              ii) with tag = 'label', attrs = {}, children = [todo.title as text] 
              iii) with tag = 'button', attrs = { class: 'destroy', onclick: function }, children = []

*/