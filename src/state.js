/* State Management (simple reactive store)
    state Management allows you to store and manage application data centrally
    when state changes, you can automatically update the UI
    check notes at the bottom of the page to see how it works with a simple example
*/

// STATE MANAGEMENT ===================================================================================================

// createStore() creates a reactive state store ---------------------------------------------------
// JSDoc for createStore():
/**
 * @param {Object} initialState - the initial state object
 * @returns {Object} store object with getState, setState, and subscribe methods
 * @example
 * const store = createStore({ count: 0, todos: [] });
 * store.subscribe(() => console.log('State changed!'));
 * store.setState({ count: 1 });
 */

function createStore(initialState = {}) {
  let state = { ...initialState }  // copy initial state
  let listeners = []  // array of subscriber functions (only functions in this array!)
  
  return {
    // JSDoc for getState():
    /**
     * @returns {Object} current state
     */

    getState() {
      return { ...state } // return a copy to prevent direct mutation
    },
    
    // JSDoc for setState():
    /**
     * @param {Object} newState - New state object (will be merged with current state)
     */

    setState(newState) {
      state = { ...state, ...newState } // merge new state with current state
      
      // notify AND CALL all subscriber functions that state changed
      listeners.forEach(listener => listener(state))
    },
    
    // JSDoc for subscribe():
    /**
     * @param {Function} listener - function to call when state changes
     * @returns {Function} unsubscribe function
     */

    subscribe(listener) {
      listeners.push(listener)
      
      return () => {
        listeners = listeners.filter(l => l !== listener) // unsubscribe function
      }
    }
  }
}

export { createStore }


/* NOTES ==============================================================================================================

  1: Creating a store with initial state
    const store = createStore({
      count: 0,
      history: [] // we keep a history of changes
    })

  2. Creating an event handler that update state (+1 to count and log history as simple example)
    function increment() {
      const state = store.getState()
      store.setState({
        count: state.count + 1,
        history: [...state.history, `+1 (now ${state.count + 1})`]
      })
    }

    function reset() {
      store.setState({
        count: 0,
        history: ['Reset to 0']
      })
    }

  3. Rendering state to the DOM (we create the UI here)
  function renderApp() {
    const state = store.getState()
    
    const app = h('div', {}, [
      h('h1', {}, ['Counter App']),
      
      word count display:
      h('div', { className: 'count' }, [state.count.toString()]),
      
      keys:
      h('div', {}, [
        + key:
        h('button', {
          className: 'btn-increment',
          onclick: increment
        }, ['+']),
        
        reset key:
        h('button', {
          className: 'btn-reset',
          onclick: reset
        }, ['Reset'])
      ]),
          
      click info:
      h('div', { className: 'info' }, [
        `Total clicks: ${state.history.length}`
      ]),
      
      history log:
      h('div', { className: 'info' }, [
        'Last actions: ' + state.history.slice(-5).join(', ')
      ])
    ])
    
    // render to actual DOM
    render(app, document.getElementById('app'))
    (we mount virtual DOM "app" we created (const app = ...) to actual DOM in html (<div id="app"></div>))
  }

  4. Subscribing to state changes to re-render the app automatically
    store.subscribe((newState) => {
      console.log('State changed:', newState);
      renderApp()
    })
    
  5. Initial render (first manual render to show initial state)
    renderApp()
    

  ***
  newState that is given as argument to setState() is an object that contains the new state values to merge with the current state
  VS
  what is given as argument to store.subscribe() is an anonymous function that:
      1. receives the newState object as argument-parameter,
      2. logs the new state to console
      3. calls renderApp() to update the UI with the new state automatically

    This function is stored in the listeners array and is called automatically 
    every time setState() runs with this line: listeners.forEach(listener => listener(state)) in setState()

 */